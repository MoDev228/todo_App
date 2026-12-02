# Simple Todo

A clean, offline-first todo app for Android built with Expo. Organize tasks by category and priority, set due dates with local reminders, and track progress from a weekly calendar and a stats dashboard.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home.png" width="170" alt="Home screen" /><br /><sub>Home</sub></td>
    <td align="center"><img src="docs/screenshots/home-dark.png" width="170" alt="Home screen in dark mode" /><br /><sub>Dark mode</sub></td>
    <td align="center"><img src="docs/screenshots/calendar.png" width="170" alt="Calendar screen" /><br /><sub>Calendar</sub></td>
    <td align="center"><img src="docs/screenshots/stats.png" width="170" alt="Statistics screen" /><br /><sub>Stats</sub></td>
    <td align="center"><img src="docs/screenshots/settings.png" width="170" alt="Settings screen" /><br /><sub>Settings</sub></td>
  </tr>
</table>

## Features

- **Tasks** — quick add, edit, complete, delete, and undo.
- **Categories & priorities** — Work, Personal, Studies, Health, Other; Low, Medium, High.
- **Due dates & reminders** — pick a date and time, then get a local notification before it is due.
- **Search & filters** — instant search, category filters, active/done tabs, and favorites.
- **Calendar** — browse tasks by day in a weekly view.
- **Stats** — completion rate, overdue and due-today counts, 7-day history, category and priority breakdowns.
- **Settings** — reminder toggle, clear completed tasks, delete all tasks, light/dark/system theme.
- **Private by design** — everything is stored on the device with AsyncStorage. No account, no backend.

## Tech stack

- [Expo](https://expo.dev) SDK 58 / React Native 0.88 / React 19
- JavaScript (no TypeScript)
- AsyncStorage, Expo Notifications, Expo Haptics
- `@react-native-community/datetimepicker`

## Getting started

Requirements: Node.js, npm, and the Expo Go app (or an Android emulator).

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` to open the app in an Android emulator.

Useful checks:

```bash
npx expo lint
npx expo-doctor
```

Build an installable Android APK with EAS:

```bash
npx eas-cli@latest build --platform android --profile preview
```

The `preview` profile in `eas.json` produces an APK; `production` produces an app bundle.

## Updates

The app is configured for EAS Update:

- `.eas/workflows/publish-update.yml` publishes an over-the-air update to the `preview` channel on every push to `main`.
- The app downloads the update in the background and applies it the next time it is opened (close and reopen it twice after an update is published).

One-time setup:

1. Connect this GitHub repository to the Expo project.
2. Install a build that includes the update runtime — the old APK cannot receive updates:
   ```bash
   npx eas-cli@latest build --platform android --profile preview
   ```

JavaScript, style, and asset changes can then ship over the air. Native changes (new native modules, permissions, config plugins, or SDK upgrades) still require a new build — bump `expo.version` when they happen so old builds are not offered the new update.

## Project structure

```
App.js                    App shell, tabs, task editor state
.eas/workflows/           EAS Workflow that publishes OTA updates
src/
  components/             Reusable UI (task item, badges, editor, tabs)
  constants/tasks.js      Categories, priorities, reminders, filters
  hooks/                  Task state/persistence and theme
  screens/                Home, Calendar, Stats, Settings
  services/               Local notification scheduling
  storage/                Versioned AsyncStorage persistence
  theme/                  Colors and design tokens
  utils/                  Date, stats, and haptics helpers
```

## Notes

- Reminders are scheduled locally; notification permission and Android exact-alarm access are requested when reminders are enabled.
- On Android, exact alarms may be unavailable in Expo Go, so reminders fall back to best-effort delivery. Use a development or production build for reliable alarms.
- Data lives only on the device. Uninstalling the app removes all tasks.

## License

MIT
