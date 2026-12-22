# INSIDER ALERT – The Trusted Employee

The game remains a vanilla HTML/CSS/JavaScript Canvas application. The root
`index.html` is the desktop-browser entry point; Capacitor packages a generated
copy in `www/`.

## Web and desktop

```powershell
npm.cmd ci
npm.cmd run serve
```

Open the Vite URL printed in the terminal for local development. To prepare and
inspect the exact static files used by web hosting and Capacitor:

```powershell
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4173
```

The production build command is `npm.cmd run build`. It writes the finished
static site to `www/`, including `index.html`, game scripts, stylesheet,
images, and the bundled Capacitor browser runtime. All game file references are
relative, so the site works from a hosting domain and does not require
localhost. Keep `www/` as Capacitor's `webDir`; it is generated and ignored by
Git.

On touch devices, the game is designed for landscape play. A full-screen rotate
prompt appears in portrait mode and clears automatically when the device is
horizontal. Use the bottom-left joystick to move and the bottom-right buttons
to interact, open inventory, or pause.

The title screen and in-game HUD adapt to short desktop windows and mobile
screens. Desktop gameplay includes direct Inventory and Pause controls alongside
the Security Store. Settings provide a synthesized ambient melody and sound
effects volume control, mute, and a reduced-motion option. These preferences
are saved separately in the current browser's local storage and do not change
game progress. Audio is generated with the browser Web Audio API; no external
music or image assets are required.

## Public web hosting (Netlify or Vercel)

The hosting configurations in `netlify.toml` and `vercel.json` build this
existing static site; neither builds an Android APK. The application is inside
the repository's `insider-alert/` folder, so set the hosting project's **Root
Directory** (or Netlify **Base directory**) to `insider-alert`. Use:

- Build command: `npm run build`
- Output/publish directory: `www`
- Node.js: 22.x

To publish with Netlify:

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. In Netlify, choose **Add new site → Import an existing project** and select
   the repository.
3. Set **Base directory** to `insider-alert`. The committed `netlify.toml`
   configures `npm run build` and publishes `www`.
4. Deploy. Netlify provisions HTTPS for the site domain; share the resulting
   `https://…netlify.app` link.

To publish with Vercel:

1. Import the repository in Vercel and select the `insider-alert/` folder as
   the project's **Root Directory**.
2. Set the project Node.js version to 22.x if it is not already selected.
   `vercel.json` runs `npm ci`, builds with `npm run build`, and serves `www`.
3. Deploy and share the resulting `https://…vercel.app` link.

For manual static deployment (for example Netlify Drop), first run
`npm.cmd run build`, then upload the contents of `insider-alert/www/` (not the
project folder and not `node_modules/`). Rebuild and redeploy that folder after
each update.

Browser saves use `localStorage` for the deployed site's origin. Friends each
have their own saves in their own browser; progress does not synchronize between
devices or browsers. Use the same HTTPS domain and browser to continue a save.

## Five-chapter story mode

Choose **New Game** to see the story briefing and begin Chapter 1; **Continue
Game** resumes the saved chapter, objective, evidence, and choices. The connected
chapters follow the new IT Security Officer at SecureTech Solutions as the team
investigates Daniel Ortiz's unapproved personal-USB transfer:

1. **A Suspicious Beginning** — meet the response team and verify the first
   workstation alert without treating it as proof of intent.
2. **The Investigation** — hear from Daniel, HR, IT, and colleagues; inspect
   the USB authorization record and compare access with assigned duties.
3. **The Security Breach** — respond to a second archive alert, preserve records,
   and sequence authorized incident-response actions.
4. **The Truth Behind Trust** — interview Daniel, discover the stale
   service-account mapping, and make a fair, confidential finding.
5. **Security Never Sleeps** — present the final findings only to authorized
   people and receive an evaluation and the Trusted Investigator badge.

Dialogue decisions about reporting, evidence handling, and interview approach
are saved with the existing game state. They change later dialogue and the final
investigation evaluation, but do not add a separate point system. The case
establishes that Daniel transferred project drafts without authorization; it
does not establish malicious intent. The ending also identifies the delayed
remote-work request and stale service-account ownership as control gaps.
Challenge answers continue to use the existing validation and Security Points
systems; incorrect answers explain the issue and can be retried. The mission
journal retains completed chapter objectives for review. Existing saves are
migrated when loaded.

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
