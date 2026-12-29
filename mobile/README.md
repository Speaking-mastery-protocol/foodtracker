# Finance Tracker for Android

This folder packs the tracker page (`../index.html`) into an Android app. The app opens its own copy of the page, so it never loads the hosted site. It only goes online for Google Sheets sync, if that is set up.

    npm install
    npm run build:android    # makes android/app/build/outputs/apk/release/

Needs Java 21 and the Android SDK. Run the build again after changing `index.html`, and raise `versionCode` in `android/app/build.gradle` each time.

Updates only install over an existing copy when signed with the same key. Put `keystore.properties` (`storeFile`, `storePassword`, `keyAlias`) in `android/`. Never commit it or the key, because this repository is public.

iPhones use the hosted page, added to the Home Screen from Safari.
