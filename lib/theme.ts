import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#1c1412",
    card: "#f7f5f4",
    cardForeground: "#1c1412",
    primary: "#c21f1a",
    primaryForeground: "#ffffff",
    secondary: "#f0edec",
    secondaryForeground: "#1c1412",
    muted: "#f0edec",
    mutedForeground: "#695e5b",
    destructive: "#b01020",
    destructiveForeground: "#ffffff",
    border: "#e8e4e2",
    input: "#f0edec",
  },
  dark: {
    background: "#140d0c",
    foreground: "#faf4f2",
    card: "#221816",
    cardForeground: "#faf4f2",
    primary: "#f0564b",
    primaryForeground: "#1a0705",
    secondary: "#302421",
    secondaryForeground: "#faf4f2",
    muted: "#302421",
    mutedForeground: "#b0a09b",
    destructive: "#ff7a70",
    destructiveForeground: "#1a0705",
    border: "#3a2c29",
    input: "#302421",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// Pastry's idea: the stall's counter in your pocket — tickets under the awning.
/** Display face: tall condensed numerals, as painted on a stall's price board. */
export const fonts = { display: "BarlowCondensed_700Bold", displayMedium: "BarlowCondensed_600SemiBold" } as const;

/** The awning's two stripes and the order states, one lightness per scheme. */
export const brand = {
  light: { awning: "#c21f1a", stripe: "#ffffff", frying: "#a85c00", ready: "#1f7a4a" },
  dark: { awning: "#c21f1a", stripe: "#f6ece9", frying: "#f0a53a", ready: "#5fcf95" },
} as const;

export function useBrandColors() {
  return brand[useAppColorScheme()];
}
