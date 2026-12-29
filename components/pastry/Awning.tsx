import { useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBrandColors } from "@/lib/theme";

const STRIPE = 30;
const DROP = 26;

/** The stall's striped awning: a red band under the status bar that ends in a scalloped edge. */
export function Awning() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const brand = useBrandColors();
  const count = Math.max(6, Math.round(width / STRIPE));
  const stripeWidth = width / count;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ height: insets.top + 10, backgroundColor: brand.awning }} />
      <View style={{ flexDirection: "row", height: DROP }}>
        {Array.from({ length: count }, (_, i) => (
          <View
            key={i}
            style={{
              width: stripeWidth,
              height: DROP,
              backgroundColor: i % 2 === 0 ? brand.awning : brand.stripe,
              borderBottomLeftRadius: stripeWidth / 2,
              borderBottomRightRadius: stripeWidth / 2,
              // The white scallops need an edge on a white ground.
              boxShadow: i % 2 === 0 ? undefined : "0 2px 3px rgba(28, 20, 18, 0.14)",
            }}
          />
        ))}
      </View>
    </View>
  );
}
