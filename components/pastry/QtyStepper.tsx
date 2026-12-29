import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

interface QtyStepperProps {
  value: number;
  onChange: (value: number) => void;
  addLabel: string;
  removeLabel: string;
}

/** How many of an item go on the order: one plus button, growing into minus, count and plus. */
export function QtyStepper({ value, onChange, addLabel, removeLabel }: QtyStepperProps) {
  const colors = useThemeColors();
  const set = (next: number) => {
    tick();
    onChange(Math.max(0, Math.min(99, next)));
  };
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {value > 0 ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={removeLabel}
            onPress={() => set(value - 1)}
            className="items-center justify-center rounded-full bg-muted active:opacity-60"
            style={{ width: 44, height: 44 }}
          >
            <SymbolView {...symbolProps("minus")} size={20} tintColor={colors.foreground} />
          </Pressable>
          <Text
            accessibilityLiveRegion="polite"
            style={{ minWidth: 36, textAlign: "center", fontSize: 17, fontWeight: "700", color: colors.foreground, fontVariant: ["tabular-nums"] }}
          >
            {value}
          </Text>
        </>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={addLabel}
        onPress={() => set(value + 1)}
        className={value > 0 ? "items-center justify-center rounded-full bg-primary active:opacity-80" : "items-center justify-center rounded-full bg-primary/15 active:opacity-60"}
        style={{ width: 44, height: 44 }}
      >
        <SymbolView {...symbolProps("plus")} size={20} tintColor={value > 0 ? colors.primaryForeground : colors.primary} />
      </Pressable>
    </View>
  );
}
