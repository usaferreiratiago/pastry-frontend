import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import type { Category, ImageKey } from "@/lib/domain";
import { menuImages } from "@/lib/menu-images";
import { symbolProps } from "@/lib/symbols";
import { hairline, useAppColorScheme, useThemeColors } from "@/lib/theme";

interface ItemPhotoProps {
  image: ImageKey | null | undefined;
  category?: Category;
  /** Square side in points, or "fill" to take the parent's width. */
  size: number | "fill";
  radius: number;
  dimmed?: boolean;
}

/** A menu item's picture; items without one show their category's symbol. */
export function ItemPhoto({ image, category, size, radius, dimmed }: ItemPhotoProps) {
  const colors = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const box = size === "fill" ? ({ width: "100%", aspectRatio: 1 } as const) : { width: size, height: size };
  return (
    <View
      style={[
        box,
        {
          borderRadius: radius,
          overflow: "hidden",
          backgroundColor: colors.muted,
          borderWidth: hairline,
          borderColor: dark ? "rgba(255,255,255,0.10)" : "rgba(28,20,18,0.10)",
          alignItems: "center",
          justifyContent: "center",
          opacity: dimmed ? 0.45 : 1,
        },
      ]}
    >
      {image ? (
        <Image source={menuImages[image]} contentFit="cover" transition={200} style={{ width: "100%", height: "100%" }} />
      ) : (
        <SymbolView
          {...symbolProps(category === "drink" ? "cup.and.saucer" : "fork.knife")}
          size={size === "fill" ? 40 : Math.round(size * 0.45)}
          tintColor={colors.mutedForeground}
        />
      )}
    </View>
  );
}
