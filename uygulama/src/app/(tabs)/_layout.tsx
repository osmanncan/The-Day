import React from 'react';
import { Tabs } from 'expo-router';
import { CalendarDays, Compass, LayoutGrid, Settings2 } from 'lucide-react-native';
import { type } from '@/shared/theme';
import { useAppColors } from '@/state/AppContext';
export default function TabLayout() {
  const colors = useAppColors();
  const backgroundColor = colors.background;
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.muted, tabBarStyle: { backgroundColor, borderTopColor: colors.line, paddingTop: 10, height: 83, paddingBottom: 22, elevation: 0 }, tabBarLabelStyle: { fontFamily: type.medium, fontSize: 10, marginTop: 4 }, tabBarHideOnKeyboard: true }}>
    <Tabs.Screen name="index" options={{ title: 'Takvim', tabBarIcon: ({ color }) => <CalendarDays color={color} size={22} strokeWidth={1.6} /> }} />
    <Tabs.Screen name="explore" options={{ title: 'Keşfet', tabBarIcon: ({ color }) => <Compass color={color} size={22} strokeWidth={1.6} /> }} />
    <Tabs.Screen name="widgets" options={{ title: 'Widget’larım', tabBarIcon: ({ color }) => <LayoutGrid color={color} size={22} strokeWidth={1.6} /> }} />
    <Tabs.Screen name="settings" options={{ title: 'Ayarlar', tabBarIcon: ({ color }) => <Settings2 color={color} size={22} strokeWidth={1.6} /> }} />
  </Tabs>;
}
