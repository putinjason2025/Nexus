# 📱 Building the Android APK for Nexus Reels

We have integrated **Capacitor by Ionic** into the Nexus project and fully generated the native Android Gradle codebase. When you download your codebase as a `.ZIP` file or push it to GitHub (via the **Settings** menu), the native Android project is ready to compile!

This document guides you through building the physical `.apk` installer file for your Android phone.

---

## 🏗️ What We Already Configured for You
1. **Installed Capacitor Libraries**: Core components (`@capacitor/core`, `@capacitor/cli`, and `@capacitor/android`) are specified in your dependencies.
2. **Initialized Capacitor Environment**: Created a `capacitor.config.ts` configured for the `Nexus` application package `com.nexus.app`.
3. **Generated the Native Android Project**: Fully generated the Gradle-based native compiler scaffold inside the `/android` folder of your project root.
4. **Synced Web Bundles**: Compiled the modern React Vite app and successfully synced it directly into the native Android public assets directory (`/android/app/src/main/assets/public`).
5. **Configured NPM Scripts**: Added easy shortcuts to your `package.json` configurations.

---

## 🛠️ Step 1: Export/Prerequisites
To compile the binary locally on your computer, you need:
1. **Node.js** (v18 or higher) installed on your system.
2. **Java Development Kit (JDK)** (version 17 is recommended for modern Android Gradle).
3. **Android Studio** (which automatically installs the Android SDK tools).

**Export Steps**:
- Go to the **Google AI Studio Build** settings upper-right menu.
- Click **Export** and select **Export to ZIP** or **Export to GitHub**.
- Extract the ZIP folder on your local machine if downloaded as a zip.

---

## 🚀 Step 2: Local Setup & Compiling

Open your terminal or command prompt in the project's root folder and perform the following sequence:

### 1. Install local node dependencies:
```bash
npm install
```

### 2. Compile the updated web code and sync it to the Android shell:
This builds the TypeScript React frontend and moves it to the appropriate native Android bundle assets:
```bash
npm run build
npm run cap:sync
```

### 3. Generate the actual `.apk` file:
To build the debug APK directly from your terminal:
```bash
npm run cap:build
```
Alternatively, you can open and run the app in **Android Studio** to test on a physical phone or an emulator:
```bash
npm run cap:open
```

---

## 📲 Installing the APK on your Phone
1. Once `npm run cap:build` completes, navigating to:
   ```path
   android/app/build/outputs/apk/debug/app-debug.apk
   ```
2. Copy the `app-debug.apk` file to your phone (via USB, email, Google Drive, or messaging apps).
3. Tap the file on your device to install it. If prompted with safety restrictions, enable **"Install from unknown sources"** for your file manager.
4. Open **Nexus** and start vertical swiping! 🚀
