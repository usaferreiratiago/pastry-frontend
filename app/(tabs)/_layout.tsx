import { NativeTabs } from "expo-router/native-tabs";

import { usePlatformTabsOptions } from "@/components/native";
import { tabActionTrigger } from "@/components/tab-action-trigger";
import { useI18n } from "@/lib/i18n";
import { newOrderAction, tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const platform = usePlatformTabsOptions();
  const colors = useThemeColors();
  const { t } = useI18n();
  return (
    <NativeTabs {...platform} tintColor={colors.primary} indicatorColor={`${colors.primary}26`} labelVisibilityMode="labeled">
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name} disableAutomaticContentInsets={tab.fullBleed}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{t(tab.title)}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
      {tabActionTrigger(newOrderAction(t("counter.newOrder")))}
    </NativeTabs>
  );
}
