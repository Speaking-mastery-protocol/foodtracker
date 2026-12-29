# Finance Tracker for Windows

This folder packs the tracker page (`../index.html`) into a Windows app. The app opens its own copy of the page, so it never loads the hosted site. It only goes online for Google Sheets sync, if that is set up.

    npm install
    npm start            # try the app
    npm run build:win    # makes dist/Finance-Tracker-Setup.exe

Run the build again after changing `index.html`, because installed copies don't pick up changes on their own. Raise `version` in `package.json` each time.

Building on Linux needs Wine with 32-bit support.
