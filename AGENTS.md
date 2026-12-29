# Project rules

- The app is an Expo (React Native) app under `expo/`, with Expo Router and NativeWind. Why: the owner asked for a native mobile app.
- Visible text never sits in a screen: add a key to `expo/lib/i18n/en.ts` and translate it in every other dictionary, then read it with `useI18n()`. Why: the app is internationalized, and the dictionary type fails the build when a language misses a key.
- Money is integer cents, formatted only through `useI18n().money`. Why: sums must not drift and the currency is a setting.
- Business rules (totals, order steps, price parsing, sales) are pure functions in `expo/lib/domain.ts`, covered by `expo/lib/domain.test.ts` (`bun test` from `expo/`). Why: they are testable without a device.
- App data lives in `expo/lib/store.ts` and changes only through its `actions`; screens never write storage. Why: one place to swap device storage for a shared backend later.
- Tabs are declared once in `expo/lib/tabs.ts`; both tab layouts map over it. Why: Quick view and the phones cannot drift.
