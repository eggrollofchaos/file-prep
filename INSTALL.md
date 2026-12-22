# File Prep — Installation Guide

## What You'll Need
- A Google Workspace account (your @work email)
- About 10 minutes

## Step 1: Create the Apps Script Project

Start with a [standalone Apps Script project](https://developers.google.com/apps-script/guides/standalone) to test both Sheets and Docs with the same project.

1. Open [Apps Script](https://script.google.com/) and choose **New project**.
2. Rename the project **File Prep**.

## Step 2: Add the Code Files

The project starts with a single file called `Code.gs`. You'll add 5 total `.gs` files and 1 `.html` file.

### Replace Code.gs
1. Click on `Code.gs` in the left sidebar
2. Select all the existing code and delete it
3. Copy the entire contents of `Code.gs` from this folder and paste it in

### Add the other .gs files
For each of these files, repeat this process:
1. Click the **"+"** button next to "Files" in the left sidebar
2. Choose **"Script"**
3. Rename the new file (click on its name) — type the name *without* `.gs` (e.g., type `PseudonymGenerator`, not `PseudonymGenerator.gs`). Apps Script adds the extension automatically:
   - `PseudonymGenerator`
   - `MappingManager`
   - `SheetAnonymizer`
   - `DocAnonymizer`
4. Copy-paste the contents from the matching file in this folder

### Add the HTML file
1. Click the **"+"** button next to "Files"
2. Choose **"HTML"**
3. Name it `Sidebar` (it will become `Sidebar.html`)
4. Replace all the default HTML with the contents of `Sidebar.html` from this folder

When you're done, your project should have these files in the sidebar:
- `Code.gs`
- `PseudonymGenerator.gs`
- `MappingManager.gs`
- `SheetAnonymizer.gs`
- `DocAnonymizer.gs`
- `Sidebar.html`

## Step 3: Set Up the Manifest

1. In the Apps Script editor, click the gear icon (⚙️) labeled **"Project Settings"** in the left sidebar
2. Check the box **"Show 'appsscript.json' manifest file in editor"**
3. Go back to the Editor (< > icon) and click on `appsscript.json`
4. Replace its contents with the repository’s [appsscript.json](appsscript.json), which selects the V8 runtime and lists the requested scopes.

## Step 4: Deploy as a Test Add-on

1. Save all files (Ctrl+S / Cmd+S)
2. In the Apps Script editor, click **"Deploy"** → **"Test deployments"**
3. Next to "Select type," click the gear icon and make sure **"Editor Add-on"** is checked
4. Click **"Create new test"**
5. Set **Version** to "Latest Code"
6. Set **Config** to "Installed and Enabled"
7. For **Test document**, click the upload icon and select a synthetic Google Sheet or Doc
8. Click **"Save test"**, then **"Done"**

Test deployments are tied to a specific file. If you want to open the prepped copy with the sidebar, create another test for that copy using the same Apps Script project.

To use File Prep on the test document: go to the Test deployments screen, select your test, and click **"Execute."** The document will open with File Prep available under Extensions.

**Note:** To make File Prep available in ALL Sheets and Docs automatically (without per-document setup), you'd need to publish it privately to the Google Workspace Marketplace. See BACKLOG.md for details.

## Step 5: First Run Authorization

1. Once the test document opens, go to **Extensions → File Prep → Open sidebar**
2. The first time, Google will ask you to authorize:
   - "Review Permissions"
   - Choose your account
   - If you see "Google hasn't verified this app," click "Advanced" → "Go to File Prep (unsafe)" — this is normal for personal scripts
   - Click "Allow"
3. The sidebar should appear on the right side of the sheet

## How to Use

### Protecting a Sheet
1. Open your synthetic test spreadsheet
2. Go to **Extensions → File Prep → Open sidebar**
3. Select a **Category** (Funders, Participants, etc.)
4. The sidebar auto-scans for headers like "Name," "Email," "Phone," "Organization"
5. Check/uncheck the detected fields, or add custom ranges
6. Click **"Protect"**
7. File Prep creates a copy of the workbook and replaces selected non-formula cells on the active tab
8. Inspect the entire copy against the [coverage and privacy limits](README.md#what-the-copy-can-still-contain)

### Protecting a Doc
1. Open your synthetic test document
2. Open the File Prep sidebar
3. Choose the mapping category. Click **"Scan this document"** for known matches in the first tab’s body, header and footer in the selected category.
4. Add any terms you want to protect that are missing from the selected category
5. Click **"Protect"** — a prepped copy is created

### Restoring (De-anonymizing)
1. Open the prepped copy you want to restore
2. Open the File Prep sidebar
3. Select the same category you used for Protect and click **"Restore"**. The copy must carry File Prep’s completion marker.
4. Review the in-place changes. For Sheets, custom ranges restrict Restore. With no custom ranges, Restore scans the active tab’s used range.

### The Mapping Sheet
- File Prep automatically creates a private Google Sheet called **"File Prep Mapping (Resource)"** in your Google Drive
- This is where all your pseudonym mappings are stored
- You can view and edit it anytime via the "View mapping sheet" link in the sidebar
- Each tab represents a category (Funders, Participants, etc.)
- **Keep this file private** — it stores original identifiers in plain text

## Troubleshooting

**"File Prep" doesn't appear in the Extensions menu:**
- Make sure you ran the script at least once and authorized it
- Try refreshing the Google Sheet/Doc page

**Authorization error:**
- Reopen the synthetic test deployment and use **Open sidebar** to trigger authorization. Confirm you are using the intended account and project.

**"Mapping sheet not found" error:**
- Recover the original mapping sheet from Drive or restore your access. A new mapping sheet cannot reverse existing copies.

**Workspace permissions:**
- Apps Script execution depends on your Google Workspace administrator's script and add-on policy. Verify with your Workspace administrator if custom scripts are restricted in your domain.
