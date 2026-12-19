# File Prep

File Prep is an experimental Google Apps Script Editor add-on for Sheets and Docs. It makes a separate copy with selected identifiers replaced by readable aliases, such as `Sarah Johnson` → `S. Jasper`. A mapping spreadsheet stores the original values and aliases so you can reverse known replacements.

## Try it with synthetic data

1. Set up an Editor add-on test deployment using the [installation guide](INSTALL.md) and a [synthetic sample](test-data/README.md).
2. Open **Extensions → File Prep → Open sidebar** and choose a mapping category.
3. In **Sheets**, review the suggested ranges and types on the active tab. In **Docs**, scan the first tab for known names or add terms to the selected category.
4. Choose **Protect** and inspect the `- Prepped` copy. To reverse replacements, open that copy, choose the same category, and select **Restore**. Restore edits the open copy in place. It saves a backup before writing changes.

## What the copy can still contain

File Prep provides **reversible pseudonymization**. Treat the copy as sensitive. Initials, repeatable aliases, dates, amounts, and surrounding details can still identify someone. Keep **File Prep Mapping (Resource)** private. It contains the original identifiers in plain text and is required for restoration.

- **Sheets.** Protect copies the entire workbook and changes selected cells on the active tab. Other tabs, unselected cells, and formulas carry through. Formula results, pivot tables, charts, and hidden content can still expose original values.
- **Docs.** Protect copies the entire document and replaces known terms in the first tab’s body, header, and footer. Other tabs, unmatched wording, text split across blocks, and content such as links or embedded images can still reveal identifiers.
- **Restore.** Keep the same mapping category. Replacement is based on matching text, so ordinary words that match aliases can also change. Edits to the mapping, casing differences and ambiguous older aliases can prevent exact recovery.

Inspect the entire copy before sharing and follow your organization’s data-handling rules. Use synthetic files for testing.

See the [technical specification](SPEC.md) for implementation details and the [backlog](BACKLOG.md) for planned improvements.
