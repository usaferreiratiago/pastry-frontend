import { SymbolView } from "expo-symbols";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { Display } from "@/components/pastry/Display";
import { RowSeparator } from "@/components/pastry/OrderParts";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { tick } from "@/lib/haptics";
import { currencies, locales, useI18n } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { actions, getState, hasSample, useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function SettingsScreen() {
  const state = useStore();
  const { t, locale, currency } = useI18n();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const sample = hasSample(state);

  const title = (text: string) => (
    <Text accessibilityRole="header" style={{ fontSize: 17, fontWeight: "700", color: colors.foreground, marginBottom: space.stack }}>
      {text}
    </Text>
  );

  const clearSample = () => {
    const before = getState();
    actions.clearSample();
    toast.show({ message: t("toast.sampleCleared"), action: { label: t("common.undo"), onPress: () => actions.replace(before) } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: Math.max(insets.bottom, space.inset) + space.inset, gap: space.group }}
      >
        <View>
          {title(t("settings.store"))}
          <Input value={state.storeName} onChangeText={actions.setStoreName} autoCapitalize="words" returnKeyType="done" />
        </View>

        <View>
          {title(t("settings.language"))}
          <View accessibilityRole="radiogroup">
            {locales.map((option, index) => {
              const selected = option.code === locale;
              return (
                <View key={option.code}>
                  {index > 0 ? <RowSeparator inset={0} /> : null}
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      tick();
                      actions.setLocale(option.code);
                    }}
                    className="flex-row items-center justify-between active:opacity-60"
                    style={{ minHeight: 52 }}
                  >
                    <Text style={{ fontSize: 17, fontWeight: selected ? "700" : "400", color: colors.foreground }}>{option.label}</Text>
                    {selected ? <SymbolView {...symbolProps("checkmark")} size={20} tintColor={colors.primary} /> : null}
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>

        <View>
          {title(t("settings.currency"))}
          <SegmentedControl options={currencies.map((c) => ({ label: c, value: c }))} value={currency} onChange={actions.setCurrency} />
        </View>

        <View>
          {title(t("settings.sample"))}
          <Text style={{ fontSize: 15, lineHeight: 20, color: colors.mutedForeground }}>{sample ? t("settings.sampleBody") : t("settings.sampleCleared")}</Text>
          {sample ? (
            <Button variant="tinted" className="mt-item" onPress={clearSample}>
              {t("settings.clearSample")}
            </Button>
          ) : null}
        </View>

        <View className="items-center" style={{ paddingTop: space.inset }}>
          <Display size={34} className="text-primary" style={{ letterSpacing: 1.5, textTransform: "uppercase" }}>
            {t("app.name")}
          </Display>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
