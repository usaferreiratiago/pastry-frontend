import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { TAB_ACTION_ROUTE } from "@/components/tab-action";
import { useI18n } from "@/lib/i18n";
import { newOrderAction, tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const colors = useThemeColors();
  const { t } = useI18n();
  const action = newOrderAction(t("counter.newOrder"));
  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary, sceneStyle: { backgroundColor: colors.background } }}
      tabBar={(props) => <FloatingTabBar {...props} action={action} />}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.title),
            tabBarIcon: ({ color, size }) => <SymbolView name={{ web: tab.web } as never} tintColor={color} size={size} />,
          }}
        />
      ))}
      <Tabs.Screen name={TAB_ACTION_ROUTE} options={{ href: null }} />
    </Tabs>
  );
}
