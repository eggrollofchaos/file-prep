/**
 * DocAnonymizer.gs
 * Handles anonymization and de-anonymization of Google Docs.
 *
 * Uses find-and-replace approach against the mapping table.
 * Scans document body, headers, and footers.
 */

/**
 * Build a de-duplicated list of mapping entries from a mappings object.
 * Since loadMappings/loadAllMappings stores both original-case and lowercase keys,
 * this extracts unique entries using the original-case version.
 *
 * @param {Object} mappings - Result from loadMappings() or loadAllMappings()
 * @return {Object[]} Array of { original, pseudonym, type }
 * @private
 */
function getUniqueMappingEntries_(mappings) {
  var seen = {};
  var entries = [];

  for (var key in mappings.byOriginal) {
    var entry = mappings.byOriginal[key];
    if (!entry || !entry.pseudonym) continue;

    var lowerKey = key.toLowerCase();
    if (seen[lowerKey]) continue;
    seen[lowerKey] = true;

    entries.push({
      original: entry.original || key,
      pseudonym: entry.pseudonym,
      type: entry.type
    });
  }

  return entries;
}

/**
 * Scan a Google Doc for known identifiers from the mapping table.
 * Returns a list of found identifiers and their locations.
 *
 * This is used for the sidebar preview before anonymizing.
 *
 * @param {string} domain - Mapping category selected for Protect
 * @return {Object[]} Array of { original, pseudonym, type, count }
 */
function scanDocForIdentifiers(domain) {
  if (!domain) throw new Error("Select a mapping category before scanning.");
  var doc = DocumentApp.getActiveDocument();
  var sections = docTextSections_(doc);
  return getUniqueMappingEntries_(loadMappings(domain)).map(function(entry) {
    var pattern = docTermPattern_(entry.original);
    var count = 0;
    sections.forEach(function(section) {
      for (var hit = section.findText(pattern); hit; hit = section.findText(pattern, hit)) {
        count++;
      }
    });
    return { original: entry.original, pseudonym: entry.pseudonym, type: entry.type, count: count };
  }).filter(function(entry) {
    return entry.count > 0;
  }).sort(function(a, b) { return b.count - a.count; });
}

/**
 * Anonymize the active Google Doc by creating a copy and replacing
 * all known identifiers with pseudonyms.
 *
 * @param {Object} config - {
 *   domain: "Funders",           // mapping category
 *   additionalTerms: [           // optional: new terms to add
 *     { original: "Jane Doe", type: "name" }
 *   ]
 * }
 * @return {Object} { success, copyUrl, copyId, stats }
 */
function anonymizeDoc(config) {
  config = config || {};
  var doc = DocumentApp.getActiveDocument();

  var domain = config.domain || "Funders";
  var mappings = loadMappings(domain);

  // Process any additional terms first (add to mappings)
  var additionalTerms = config.additionalTerms || [];
  var phoneCounter = countPhoneMappings_(mappings) + 1;
  for (var i = 0; i < additionalTerms.length; i++) {
    var term = additionalTerms[i];
    getOrCreatePseudonym(domain, term.original, term.type, mappings, phoneCounter);
    if (term.type === "phone") phoneCounter++;
  }

  var terms = getUniqueMappingEntries_(mappings).map(function(entry) {
    return { source: entry.original, replacement: entry.pseudonym };
  });
  var sections = docTextSections_(doc);
  if (!terms.some(function(term) {
    var pattern = docTermPattern_(term.source);
    return sections.some(function(section) { return section.findText(pattern); });
  })) {
    throw new Error("No mapped terms matched. Scan the first tab or add terms before protecting.");
  }

  var file = DriveApp.getFileById(doc.getId());
  var copy = file.makeCopy("File Prep incomplete copy");
  var copyDoc = DocumentApp.openById(copy.getId());
  var stats = replaceDocTerms_(docTextSections_(copyDoc), terms);
  if (!stats.termsFound) {
    throw new Error("No mapped terms matched. Scan the first tab or add terms before protecting.");
  }

  copyDoc.saveAndClose();
  markPreppedFile_(copy, domain);
  copy.setName(doc.getName() + " - Prepped");

  saveLastConfig_("docs", { domain: config.domain });
  return {
    success: true,
    copyUrl: "https://docs.google.com/document/d/" + copy.getId(),
    copyId: copy.getId(),
    stats: stats
  };
}

/**
 * De-anonymize (restore) the active Google Doc in-place by replacing
 * pseudonyms with original values.
 *
 * @param {Object} config - { domain: "Funders" } (optional)
 * @return {Object} { success, stats }
 */
function restoreDoc(config) {
  config = config || {};
  var doc = DocumentApp.getActiveDocument();

  // Safety: require a completed copy marker.
  var file = DriveApp.getFileById(doc.getId());
  var desc = file.getDescription() || "";
  if (desc.indexOf("[FILE_PREP_RESTORE_STARTED]") !== -1) {
    return { success: false, error: "Restore already started on this document. Use the pre-restore backup to recover the content." };
  }
  if (!isPreppedFile_(doc.getName(), desc)) {
    return {
      success: false,
      error: "This document was not created by File Prep. Restore only works on prepped copies."
    };
  }

  var mappings = loadRestoreMappings_(desc, config.domain);
  var seen = Object.create(null);
  var terms = [];
  for (var key in mappings.byPseudonym) {
    var alias = key.toLowerCase();
    if (seen[alias]) continue;
    seen[alias] = true;
    var entry = mappings.byPseudonym[key];
    terms.push({ source: entry.pseudonym || key, replacement: entry.original });
  }

  // Create the backup only after the restore metadata and mappings are validated.
  file.makeCopy(doc.getName() + " - Pre-Restore Backup");
  file.setDescription(desc + "\n[FILE_PREP_RESTORE_STARTED]");
  var stats = replaceDocTerms_(docTextSections_(doc), terms);

  doc.saveAndClose();

  return {
    success: true,
    stats: stats
  };
}

/**
 * Escape special regex characters in a string.
 * @param {string} str
 * @return {string}
 * @private
 */
function escapeRegex_(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Add word boundaries to a regex pattern when the original term
 * starts/ends with alphanumeric characters. Prevents common English
 * words (e.g., "Amber", "Dawn", "Reed") in the pseudonym banks from
 * matching inside unrelated text.
 * @param {string} original - The original unescaped term
 * @param {string} escaped - The regex-escaped term
 * @return {string} Pattern with word boundaries where appropriate
 * @private
 */
function addWordBoundaries_(original, escaped) {
  var pattern = escaped;
  if (/[a-zA-Z0-9]/.test(original.charAt(0))) {
    pattern = "\\b" + pattern;
  }
  if (/[a-zA-Z0-9]/.test(original.charAt(original.length - 1))) {
    pattern = pattern + "\\b";
  }
  return pattern;
}

function docTermPattern_(term) {
  return "(?i)" + addWordBoundaries_(term, escapeRegex_(term));
}

function docTextSections_(doc) {
  var tab = doc.getTabs()[0].asDocumentTab();
  return [tab.getBody(), tab.getHeader(), tab.getFooter()].filter(Boolean);
}

function replaceDocTerms_(sections, terms) {
  // Replace matches with operation-specific markers first. Inserted aliases or
  // originals must never participate in another replacement in the same run.
  var prefix = "FILEPREP" + Utilities.getUuid().replace(/-/g, "") + "TERM";
  var found = Object.create(null);
  var replacements = 0;
  terms.sort(function(a, b) { return b.source.length - a.source.length; });
  sections.forEach(function(section) {
    var pending = [];
    terms.forEach(function(term, i) {
      var pattern = docTermPattern_(term.source);
      if (!section.findText(pattern)) return;
      var token = prefix + i + "END";
      section.replaceText(pattern, token);
      pending.push({ token: token, replacement: term.replacement });
      found[i] = true;
    });
    pending.forEach(function(entry) {
      section.replaceText(entry.token, entry.replacement);
      replacements++;
    });
  });
  return { termsFound: Object.keys(found).length, replacements: replacements };
}
