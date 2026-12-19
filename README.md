# File Prep

> **Status:** Personal utility / proof of concept (Google Apps Script). All fixtures under `test-data/` are **100% synthetic**.

File Prep is a Google Apps Script Editor Add-on for **Google Sheets** and **Google Docs** that performs reversible, initial-preserving pseudonymization of sensitive identifier columns (names, organizations, emails, phone numbers) into anonymized document copies, backed by a user-owned persistent mapping spreadsheet.

## Features

- **Google Sheets anonymization (`SheetAnonymizer.gs`):** Auto-detects identifier columns and key-value rows, supports multiple non-contiguous ranges, skips pivot tables/charts/formulas, and creates a separate `- Prepped` copy.
- **Google Docs anonymization (`DocAnonymizer.gs`):** Word-boundary find-and-replace across body, headers, and footers using the persistent mapping sheet.
- **Reversible restoration (`MappingManager.gs`, `PseudonymGenerator.gs`):** Consistent mnemonic pseudonyms (e.g., `Sarah Johnson` -> `S. Jasper`) with collision resolution and one-click restoration.
- **Sidebar UI (`Code.gs`, `Sidebar.html`):** Simple Protect / Restore workflow with domain tabs and custom field management.

## Setup & Documentation

- Installation & Apps Script setup: [`INSTALL.md`](INSTALL.md)
- Technical specification: [`SPEC.md`](SPEC.md)
- Planned improvements: [`BACKLOG.md`](BACKLOG.md)
- Synthetic sample fixtures: [`test-data/README.md`](test-data/README.md)

## Disclaimer

This repository is an experimental utility intended for educational and personal workflow use. Always verify anonymized outputs manually before sharing data with external systems and follow your organization's data-governance and Workspace administration policies.
