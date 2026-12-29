import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/**
 * Top and bottom padding for a tab screen's scroll content. iPhone's tab bar insets the scroll view itself, Android's
 * wraps the screen in a bottom safe area, and Quick view's floating bar needs clearing by hand.
 */
export function useTabScreenPadding(options: { fullBleed?: boolean } = {}) {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (options.fullBleed) {
    // The screen draws under the status bar, so its automatic insets are off and it clears the tab bar itself.
    const bottom = Platform.OS === "ios" ? insets.bottom + 84 : Platform.OS === "android" ? 96 : clearance;
    return { top: 0, bottom };
  }
  return { top: Platform.OS === "ios" ? 0 : insets.top, bottom: Platform.OS === "web" ? clearance : Platform.OS === "android" ? 96 : 0 };
}
