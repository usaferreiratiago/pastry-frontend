import { Text, type TextProps } from "react-native";

import { fonts } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface DisplayProps extends TextProps {
  /** Points; the line box is set from it so tall numerals never clip. */
  size?: number;
  medium?: boolean;
}

/** Figures and titles in the stall's sign-painter face, with fixed-width digits. */
export function Display({ size = 28, medium, className, style, ...props }: DisplayProps) {
  return (
    <Text
      className={cn("text-foreground", className)}
      style={[
        {
          fontFamily: medium ? fonts.displayMedium : fonts.display,
          fontSize: size,
          lineHeight: Math.round(size * 1.18),
          letterSpacing: size >= 34 ? -0.5 : 0,
          fontVariant: ["tabular-nums"],
        },
        style,
      ]}
      {...props}
    />
  );
}
