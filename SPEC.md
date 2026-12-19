# File Prep — Requirements Specification

## Overview
"File Prep" is an experimental Google Workspace Editor Add-on that replaces selected identifiers with reversible pseudonyms in Sheets and Docs. A persistent mapping table allows consistent, reversible pseudonym replacement across documents.

## Core Workflow
1. User opens a Google Sheet or Doc containing sensitive data
2. User opens the File Prep sidebar
3. **For Sheets:** User selects (or confirms auto-suggested) ranges containing sensitive identifiers
4. **For Docs:** Add-on scans for known identifiers from the mapping table
5. User clicks **"Protect"** → Add-on creates an anonymized *copy* of the document
6. User reviews the whole copy and handles it under their organization’s data rules
7. User opens the prepped copy, selects the original category, and clicks **"Restore"** to replace matching aliases in place

## Anonymization Strategy

### What Gets Anonymized
- **Person names** (donors, participants, contacts)
- **Organization names** (funders, foundations, companies)
- **Email addresses**
- **Phone numbers**

### What Stays Real
- Donation amounts
- Dates
- Regions / geography
- Pell Grant recipient status
- All other non-identifier data fields

### Pseudonym Style
- **Mnemonic / initial-preserving** pseudonyms for easy recognition
- **Person names:** Codename style preserving both initials → "Sarah Johnson" → "S. Jasper"
- **Organizations:** First-letter-matching word → "Microsoft" → "Magnolia"
- **Emails:** Pseudonymized name + generic domain → "s.jasper@example.com"
- **Phones:** Replaced with fake number preserving format → "(555) 000-XXXX"
- Auto-generated, but editable in the mapping sheet
- Collisions auto-resolved (if "Magnolia" is taken, next M-org gets "Meridian")

## Mapping Sheet
- Dedicated Google Sheet containing originals and aliases. Keep its sharing restricted.
- **One tab per domain:** Funders, Participants, Organizations, etc.
- **Columns:** Original Value | Pseudonym | Type (name/email/phone/org) | Date Added
- Persistent within an Apps Script project and user account. A category reuses mappings for matching text.
- User can manually edit pseudonyms at any time

## Google Sheets Behavior
- Operates on **one tab (sheet) at a time**
- Supports **multiple non-contiguous ranges** per tab (e.g., A1:A101, B103:B141)
- **Auto-suggest:** Scans header rows for known field names (Name, Email, Phone, Organization, etc.), suggests matching ranges; user confirms, edits, removes, or adds custom ranges
- **Preserves formula cells:** Protect and Restore skip cells containing formulas. Other generated content, including pivot output, has no blanket exclusion.
- Creates an anonymized **copy** of the entire spreadsheet (with selected tab anonymized)

## Google Docs Behavior
- Uses **find-and-replace** approach against the mapping table
- The preview scans the first tab’s body for known terms across categories. Protect and Restore process the first tab’s body, header and footer using the selected category.
- Creates an anonymized **copy** of the document
- Also supports "Restore" on a doc that contains pseudonyms

## Sidebar UI
- Clean, minimal sidebar focused on Protect and Restore workflows
- **Neutral language:** "Protect" / "Restore" / "File Prep"
- **Sheets mode:**
  - Auto-detected field suggestions with checkboxes
  - Manual range input (supports multiple comma-separated ranges)
  - Domain selector (which mapping tab to use: Funders, Participants, etc.)
  - "Protect" button → creates anonymized copy
  - "Restore" button → de-anonymizes pasted content in current sheet
- **Docs mode:**
  - Shows list of recognized identifiers found in the document
  - "Protect" button → creates anonymized copy
  - "Restore" button → de-anonymizes current document
- **Settings section:**
  - Link to open/create the mapping sheet
  - Manage known field names for auto-detection
  - Manage domain tabs

## Technical Architecture
- **Platform:** Google Apps Script (Editor Add-on)
- **Deployment:** Container-bound Apps Script or private Workspace deployment
- **Scope:** Operates within the installing user's Google Drive permissions
- **Files:**
  - `Code.gs` — Entry point, menu registration, sidebar launch
  - `PseudonymGenerator.gs` — Mnemonic name generation logic
  - `MappingManager.gs` — Mapping sheet CRUD operations
  - `SheetAnonymizer.gs` — Sheets-specific anonymization engine
  - `DocAnonymizer.gs` — Docs-specific anonymization engine
  - `Sidebar.html` — Sidebar UI (HTML + inline CSS + JS)

## V1 Scope
- ✅ Google Sheets anonymization
- ✅ Google Docs anonymization
- ✅ Persistent mapping sheet with domain tabs
- ✅ Mnemonic pseudonyms (initial-preserving)
- ✅ Auto-suggest header detection for Sheets
- ✅ Multiple range selection
- ✅ Formula cell preservation during range processing
- ✅ Sidebar UI with Protect/Restore
- ❌ Google Slides (v2)
- ❌ Email anonymization (v2)
- ❌ Microsoft Office integration (v2)
- ❌ Direct Salesforce integration (v2)

## Target Users & Privacy Posture
- Designed for non-technical Google Sheets and Google Docs users who need reversible replacement of selected identifiers.
- Protect operates on separate copies. Restore edits a prepped copy in place. See the [privacy and coverage limits](README.md#what-the-copy-can-still-contain) before sharing.
- All sample files in `test-data/` are 100% synthetic fixtures generated programmatically for testing.
