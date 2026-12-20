SRK PAYROLL PWA PACKAGE

Files:
- index.html: existing payroll application, with PWA metadata in the HEAD.
- manifest.webmanifest: install identity, start URL, scope and icons.
- sw.js: app-shell/offline cache; does not cache Supabase/API payroll records.
- icons/: 192px and 512px SRK app icons.

GitHub upload: upload/replace these files at the repository ROOT. Keep icons/ as a folder containing both PNG files. Do not put the package ZIP itself in place of index.html. Keep the repository's existing index.html backup before replacing it.

After GitHub Pages deploys, open the site in Chrome, clear the old site data/service worker if a previous version is stuck, then reload and use Chrome menu > Install app.
