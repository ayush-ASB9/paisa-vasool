# The Android app

`paisa-vasool.apk` is a 17 KB shell around the same web page. It loads
https://paisa-vasool-omega.vercel.app/, with no browser bars, as a launcher icon,
and with the photo picker wired up so "scan the pack" works inside it.

- min Android 7.0 (API 24), target 34, permission: internet only
- signed with the test key in this folder (`paisa.keystore`, alias `paisa`, password `paisa123`).
  Keep this keystore to ship an update: Android only installs an update signed with the same key.
- built without Gradle: JDK 17, Android SDK build-tools 34.0.0 + platform android-34, then
  `aapt2 compile`, `aapt2 link`, `javac`, `d8`, `zipalign`, `apksigner`.

Source: `MainActivity.java`, `AndroidManifest.xml`, `res/`. It has to be rebuilt if the start URL changes.

You usually do not need the APK at all: once the site is deployed, Chrome on Android offers
"Install app" / "Add to Home screen" for the PWA (manifest + service worker in the web folder),
which gives the same icon and offline behaviour without sideloading.
