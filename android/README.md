# Azan EG Android app

Thin WebView app around https://azan-eg.github.io/ with a native adhan alarm.

- The page is the source of truth. It sends the city and the exact prayer times it shows to the app
  (`AndroidApp.setTimes`). The native alarms fire at exactly those times. No built-in city, no built-in calculation.
  If the phone has been offline for days the app fetches missing days from Aladhan (method 5, same coordinates).
- Auto Backup: `res/xml/backup_rules.xml` and `data_extraction_rules.xml` include the WebView storage and app settings.
  The page also keeps a copy of its saved data in app storage (`snapshot`) and restores it on a fresh install.
- Errors: native crashes and page JS errors go anonymously to `https://adhan-push.ahmedmohamedgamal1o1.workers.dev/err`
  (message + stack, app version, Android version, phone maker). Read them at `/errs`.

## Build
Needs JDK 17 and Android SDK build-tools 34.0.0 + platform android-34 (`$ANDROID_SDK`, default `~/android`).

    ./sync_www.sh                 # copies the live site into assets/www (offline fallback) and the adhan audio
    KEYSTORE=azan-release.jks KEYPASS_FILE=pass.txt ./build.sh azan.apk

Raise `versionCode`/`versionName` in `AndroidManifest.xml` AND `build.sh` for every release.

## Signing key
Not in this repo. It lives in the private repo `azan-eg/azan-keys` (`azan-release.jks`, alias `azan`, password in `pass.txt`).
Every future release MUST be signed with this same key, otherwise users cannot update over the installed app.
Key SHA-256: B0:8B:63:52:2A:7B:DE:21:6A:CC:35:3B:C2:F1:EB:2A:E8:F7:90:44:EF:18:B9:66:85:8C:CE:3C:E2:E7:EF:3C
