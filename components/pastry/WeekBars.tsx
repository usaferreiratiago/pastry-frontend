import { Text, View } from "react-native";

import type { DaySales } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import { useThemeColors } from "@/lib/theme";

const HEIGHT = 132;

/** Seven days of takings as bars, today in full colour. */
export function WeekBars({ days }: { days: DaySales[] }) {
  const { date, money, tn } = useI18n();
  const colors = useThemeColors();
  const peak = Math.max(1, ...days.map((day) => day.totalCents));
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
      {days.map((day, index) => {
        const today = index === days.length - 1;
        const weekday = date(day.dayStart, { weekday: "short" }).replace(".", "");
        return (
          <View
            key={day.dayStart}
            accessible
            accessibilityLabel={`${date(day.dayStart, { weekday: "long" })}: ${money(day.totalCents)}, ${tn("sales.orders", day.orders)}`}
            style={{ flex: 1, alignItems: "center", gap: 8 }}
          >
            <View style={{ height: HEIGHT, width: "100%", justifyContent: "flex-end" }}>
              <View
                style={{
                  height: Math.max(4, Math.round((day.totalCents / peak) * HEIGHT)),
                  borderRadius: 7,
                  backgroundColor: colors.primary,
                  opacity: today ? 1 : 0.28,
                }}
              />
            </View>
            <Text style={{ fontSize: 13, fontWeight: today ? "700" : "400", color: today ? colors.foreground : colors.mutedForeground }}>
              {weekday}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
