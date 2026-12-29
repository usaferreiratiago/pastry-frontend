import { Image } from "expo-image";
import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useMemo } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

import { useNow } from "@/components/native";
import { Awning } from "@/components/pastry/Awning";
import { Display } from "@/components/pastry/Display";
import { KitchenRow, ReadyTicket, RowSeparator, TICKET_WIDTH } from "@/components/pastry/OrderParts";
import { TabActionFab } from "@/components/tab-action";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { countsAsSale, orderTotal, startOfDay } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { stallImage } from "@/lib/menu-images";
import { useOrderActions } from "@/lib/order-actions";
import { useTabScreenPadding } from "@/lib/screen";
import { actions, getState, hasSample, useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { newOrderAction } from "@/lib/tabs";
import { space, useThemeColors } from "@/lib/theme";

export default function CounterScreen() {
  const state = useStore();
  const i18n = useI18n();
  const { t, money, date } = i18n;
  const colors = useThemeColors();
  const padding = useTabScreenPadding({ fullBleed: true });
  const now = useNow("minute").getTime();
  const focused = useIsFocused();
  const toast = useToast();
  const { advance } = useOrderActions();

  const { ready, kitchen, soldToday } = useMemo(() => {
    const today = startOfDay(Date.now());
    const byAge = [...state.orders].sort((a, b) => a.createdAt - b.createdAt);
    return {
      ready: byAge.filter((o) => o.status === "ready"),
      kitchen: byAge.filter((o) => o.status === "new" || o.status === "frying"),
      soldToday: byAge
        .filter((o) => countsAsSale(o) && startOfDay(o.createdAt) === today)
        .reduce((sum, o) => sum + orderTotal(o), 0),
    };
  }, [state.orders]);

  const today = date(now, { weekday: "long", day: "numeric", month: "long" });

  const clearSample = () => {
    const before = getState();
    actions.clearSample();
    toast.show({ message: t("toast.sampleCleared"), action: { label: t("common.undo"), onPress: () => actions.replace(before) } });
  };

  const header = (
    <View>
      <Awning />
      <View style={readable}>
        <View className="flex-row items-center gap-item px-margin" style={{ paddingTop: space.inset }}>
          <Image
            source={stallImage}
            contentFit="cover"
            accessibilityIgnoresInvertColors
            style={{ width: 48, height: 48, borderRadius: 24 }}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
              {today.charAt(0).toUpperCase() + today.slice(1)}
            </Text>
            <Display size={28} numberOfLines={1} accessibilityRole="header">
              {state.storeName}
            </Display>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("counter.settings")}
            onPress={() => router.push("/settings")}
            className="items-center justify-center rounded-full bg-muted active:opacity-60"
            style={{ width: 44, height: 44 }}
          >
            <SymbolView {...symbolProps("gearshape")} size={22} tintColor={colors.foreground} />
          </Pressable>
        </View>

        <View className="flex-row items-baseline justify-between px-margin" style={{ marginTop: space.inset }}>
          <Text style={{ fontSize: 15, color: colors.mutedForeground }}>{t("counter.soldToday")}</Text>
          <Display size={34} className="text-primary">
            {money(soldToday)}
          </Display>
        </View>

        {ready.length > 0 ? (
          <View style={{ marginTop: space.group }}>
            <Text className="px-margin" accessibilityRole="header" style={{ fontSize: 17, fontWeight: "700", color: colors.foreground }}>
              {t("counter.ready")}
            </Text>
            <FlatList
              horizontal
              data={ready}
              keyExtractor={(order) => order.id}
              renderItem={({ item }) => <ReadyTicket order={item} now={now} onHandOver={advance} />}
              showsHorizontalScrollIndicator={false}
              snapToInterval={TICKET_WIDTH + space.item}
              decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: space.inset, gap: space.item }}
            />
          </View>
        ) : null}

        {kitchen.length > 0 ? (
          <Text
            className="px-margin"
            accessibilityRole="header"
            style={{ fontSize: 17, fontWeight: "700", color: colors.foreground, marginTop: ready.length > 0 ? space.inset : space.group, marginBottom: space.inline }}
          >
            {t("counter.kitchen")}
          </Text>
        ) : null}
      </View>
    </View>
  );

  const empty =
    ready.length === 0 ? (
      <View className="items-center px-margin" style={[readable, { paddingTop: space.pause, gap: space.stack }]}>
        <Text style={{ fontSize: 22, fontWeight: "700", color: colors.foreground, textAlign: "center" }}>{t("counter.emptyTitle")}</Text>
        <Text style={{ fontSize: 15, color: colors.mutedForeground, textAlign: "center" }}>{t("counter.emptyBody")}</Text>
        <Button className="mt-item" onPress={() => router.push("/order/new")}>
          {t("counter.newOrder")}
        </Button>
      </View>
    ) : undefined;

  const footer = hasSample(state) ? (
    <View className="flex-row items-center justify-between px-margin" style={[readable, { marginTop: space.group }]}>
      <Text style={{ flex: 1, fontSize: 13, color: colors.mutedForeground }}>{t("counter.sample")}</Text>
      <Button variant="ghost" onPress={clearSample}>
        {t("counter.clearSample")}
      </Button>
    </View>
  ) : undefined;

  return (
    <View className="flex-1 bg-background">
      {focused ? <StatusBar style="light" /> : null}
      <FlatList
        data={kitchen}
        keyExtractor={(order) => order.id}
        renderItem={({ item }) => (
          <View style={readable}>
            <KitchenRow order={item} now={now} onAdvance={advance} />
          </View>
        )}
        ItemSeparatorComponent={() => (
          <View style={readable}>
            <RowSeparator inset={space.margin + 48 + space.item} />
          </View>
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingBottom: padding.bottom }}
      />
      <TabActionFab action={newOrderAction(t("counter.newOrder"))} />
    </View>
  );
}
