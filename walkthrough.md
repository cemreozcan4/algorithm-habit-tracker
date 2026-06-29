# ACT - Algorithmic Habit Tracker - Walkthrough

The application has been fully implemented under its new name **ACT** (Algorithmic Habit Tracker). It features complete Turkish and English bilingual support, custom habit adjustments, and is fully optimized as a Progressive Web App (PWA) for Android phones, tablets, and desktops.

---

## Features Built

1. **Flexible Duration Setup Wizard**:
   - Create goals with durations of 3 months (1 phase), 6 months (2 phases), 1 year (4 phases), or custom month counts (auto-grouped into 3-month phases).
   - Six interactive template categories: Coding, Fitness, Language, Writing, Finance, and Custom.
2. **Algorithmic Breakdown Engine**:
   - Automatically breaks down the long-term goal into phases (3-month increments), monthly milestones, weekly targets, and daily habits.
   - Intelligent scaling logic that takes intermediate/final achievement points from template matrices depending on the chosen duration.
3. **Bilingual Localization System (EN/TR)**:
   - Dynamic translation switcher in the header (`🌐 TR / EN`).
   - Translates all static interface labels (charts, stats, buttons, modals, descriptors).
   - Automatically generates template-based roadmaps in the selected language.
   - Saves language preferences to browser LocalStorage.
4. **Dynamic Custom Habit Creator & Deleter**:
   - Add new custom habits dynamically via the "+ Alışkanlık Ekle" (Add Habit) button.
   - Offers an option to apply a new habit to the current day only or sync it across all 7 days of the active week.
   - Ability to rename or delete existing habits (with option to delete from all days this week or this day only).
5. **PWA Mobile & Tablet Support (Android/iOS/PC)**:
   - **Service Worker (`sw.js`)**: Caches critical assets so the application works 100% offline.
   - **Web App Manifest (`manifest.json`)**: Configures the app to be standalone (no browser URL bars, custom theme styling, and launch animations).
   - **Scalable Launch Icon (`icon.svg`)**: Beautiful, high-resolution vector icon for home screens.
   - **Responsive Modal Styles**: Touch targets and layouts wrap dynamically on compact phone screens.
6. **Hierarchical Progress Sync**:
   - Checking a daily habit automatically updates day progress (conic gradient indicators).
   - Completing days updates week progress.
   - Week progress rolls up to month completion rate.
   - Month completion rate updates phase progress.
   - Phase progress updates overall roadmap completion.
7. **Calendar-Based Streak Tracking**:
   - Scans checked days chronologically to calculate the current active streak and historical longest streak.
8. **Interactive Milestone Customization**:
   - Ability to rename/modify monthly milestones, weekly targets, and daily habits dynamically.
9. **Analytics and Charts**:
   - Weekly completion trends rendered using lightweight CSS/SVG chart components.
   - Summary cards displaying total days completed, average rates, and streak records.
10. **Local Storage Synchronization**:
    - Auto-saves all states to browser local storage so progress is never lost on refresh.
11. **Multiple Active Goals Support**:
    - Manage and track multiple goals simultaneously.
    - **Welcome Split Panel**: If there are active goals, the welcome screen displays a split screen showing a "Create New" prompt on the left and a beautiful overview of active journeys on the right (with progress bars and streaks).
    - **My Goals Modal Panel**: Switch between different active roadmaps at any time from the dashboard via the "My Goals / Hedeflerim" menu button in the header.
    - **Self-Healing Migration**: Automatically moves older single-goal state structure into the multiple-goals array list seamlessly upon page load so no user progress is lost.

## Recent Bug Fixes

- **Resolved allDays / allWeeks ReferenceError**: Fixed a crash in the rendering engine where clicking "Yol Haritası Oluştur" (Generate Roadmap) threw a `ReferenceError` due to missing array initializations for `allDays` and `allWeeks` inside the `renderAll()` dashboard rendering routine. Both arrays are now populated correctly.

---

## Codebase Architecture

- **index.html**: Main HTML structure, Setup wizard modals, and Analytics layout.
- **style.css**: Modern styling rules, Custom dark themes, Glassmorphism backdrop-filters, custom checkbox styling, progress loaders, and mobile-friendly grids.
- **algorithms.js**: Holds roadmap templates for Coding, Fitness, Language, Writing, and Finance in both English and Turkish. Scales milestones dynamically.
- **app.js**: State management, Bilingual translations dictionary, Custom habit additions/deletions, LocalStorage synchronization, and hierarchical calculations.
- **manifest.json**: Application metadata, icons, and themes for device installation.
- **sw.js**: Caches assets for offline performance.
- **icon.svg**: High-resolution SVG launcher app icon.

---

## How to Test on Mobile (Android / Tablet)

1. **Local Access via Wi-Fi**:
   - Host the project folder locally on your computer (using VS Code's "Live Server" extension, or run a local server e.g., `npx http-server`).
   - Open your Android phone/tablet browser (Google Chrome) and navigate to your computer's local IP address (e.g. `http://192.168.1.100:5500`).
2. **Install Standalone App**:
   - When opened in Google Chrome on your phone, click the three-dot browser menu and select **"Add to Home Screen"** or **"Install App"**.
   - The ACT icon will appear in your device's app drawer, opening in full-screen (without browser bars) just like a native app.
3. **Offline Mode**:
   - Once loaded, turn off Wi-Fi/data on your device and reload the app. It will continue to load and function perfectly due to the active Service Worker.
