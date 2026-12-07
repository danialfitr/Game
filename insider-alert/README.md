# INSIDER ALERT – The Trusted Employee

The game remains a vanilla HTML/CSS/JavaScript Canvas application. The root
`index.html` is the desktop-browser entry point; Capacitor packages a generated
copy in `www/`.

## Web and desktop

```powershell
npm install
npm run serve
```

Open `http://localhost:5173/` to play the original desktop version. WebNative's
**Start Debugging** action detects the `serve` script and starts it with its
configured host and port (8100 by default). To run the same server options
manually:

```powershell
npm run serve -- --host --port=8100
```

The Vite server is only for browser development; the native bundle is still
generated into `www/` by `npm run build`, and the root browser game remains
independent of Capacitor.

## Security operations missions

The campaign includes five interactive exercises: suspicious-file log review,
USB authorization, least-privilege access decisions, incident-response ordering,
and an ethics/confidentiality conversation. Completing Mission 2 triggers a
one-time security alert; investigate the Security Operations Dashboard to
resolve it. Mission objectives, score, badges, evidence, and alert state are
saved with the existing game save. Older saves are migrated when loaded.
Challenge decisions are validated against the correct answer; incorrect choices
explain the security issue and can be retried without points or mission progress.
Only correct decisions complete challenges and grant their rewards.

Visit Riley at the Security Store in Reception, or use the STORE button in the
HUD. Purchases, owned cosmetics, the equipped outfit, and equipped accessories
are saved with the existing game progress. The Character Customization category
shows owned items and lets players equip outfits or remove accessories. Outfit
and accessory previews use the same pixel-art renderer as the in-world player.

The initial catalog includes a free default uniform, Cyber Guardian (150 SP),
Investigator (250 SP), Executive Security (350 SP), Cyber Headset (80 SP),
Security Visor (120 SP), Detective Glasses (100 SP), and Special Badge
(180 SP).

## Optional side quests and main-menu access

The title menu's **Security Store** opens the same catalog and save-backed
Security Points balance used by the in-game store. Purchases, inventory
ownership, and equipped appearance are shared; a purchase made from the title
menu is saved with the current game.

Open **Side Quests** from the title or pause menu to review discovery, active
and completed status, objectives, progress, and rewards. Discover activities by
interacting with the Clean Desk Checklist or Email Review Terminal in the Open
Office, the Lost Card employee in Reception, the Password Awareness coach or
Backup Verification Checklist in IT, and the Confidentiality employee in the
Meeting Room. Clean Desk Policy additionally sends the player to three marked
office locations to inspect the report desk, unattended workstation, and secure
disposal station. Side quests can be started, resumed, or abandoned from the
office. Incorrect answers explain the appropriate action and do not advance
objectives or award points. Rewards are one-time: Clean Desk Policy (30 SP),
Phishing Detective (40 SP), Lost Access Card (35 SP), Password Awareness
(30 SP), Backup Verification (45 SP), and Confidentiality Reminder (40 SP), for
a maximum of 220 SP.

Side quest progress and claimed rewards are saved separately from main mission
objectives. Run `npm.cmd test` to validate all six challenge paths, rewards,
retry behavior, and save restoration.

Run the quest-system regression tests with:

```powershell
npm.cmd test
```

## Android

Install Android Studio, a supported Android SDK, and JDK 21 or newer. From the
project root:

```powershell
npm install
npm run sync:android
npm run open:android
```

Android Studio can run the app on an emulator or connected device. The Gradle
wrapper can also produce build artifacts:

```powershell
Set-Location android
.\gradlew.bat assembleDebug
.\gradlew.bat assembleRelease
.\gradlew.bat bundleRelease
```

The debug APK is written to
`android/app/build/outputs/apk/debug/app-debug.apk`. Release APK/AAB
distribution requires a release signing configuration and a protected
keystore; configure signing in Android Studio or local Gradle properties and
never commit signing credentials.

## iOS (macOS and Xcode required)

The iOS project is generated and synchronized, but iOS builds cannot be run on
Windows. On a Mac with Xcode installed:

```sh
npm install
npm run sync:ios
npm run open:ios
```

In Xcode, select an iPhone/iPad simulator or device, set the Apple development
team and signing options, then run the app. For distribution, use **Product >
Archive** and follow Apple's signing and App Store workflow. An IPA is not
generated on Windows.

## Capacitor assets and offline behavior

The game uses local Canvas drawing and synthesized Web Audio; it has no remote
runtime assets or online gameplay dependencies. Build the web bundle before
syncing native projects. Existing `insider-alert-save-v1` browser saves are
migrated into Capacitor Preferences on first native launch; native saves are
mirrored back to localStorage when available.

Source icon and splash artwork is in `assets/`. Regenerate the Android/iOS
icons and splash screens after changing it:

```powershell
npm run assets:generate
npm run sync:android
npm run sync:ios
```

Android and iOS are configured for landscape gameplay. Android Back closes
open panels, pauses an active game, and asks before exiting from the pause/menu
state. The game saves and pauses when the app is backgrounded and resumes
automatically if it was active before backgrounding.
