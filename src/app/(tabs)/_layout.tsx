import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { HeaderActions } from '@/components/header-actions';
import { useIsWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

export default function TabLayout() {
  const theme = useTheme();
  const { t } = useI18n();
  const wide = useIsWide();

  return (
    <Tabs
      screenOptions={{
        // Wide screens: the sidebar replaces the tab bar, and each page draws its own title.
        headerShown: !wide,
        tabBarStyle: wide ? { display: 'none' } : undefined,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.muted,
        headerRight: () => <HeaderActions />,
        sceneStyle: { backgroundColor: theme.background },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.collections'),
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="library" size={size} color={focused ? theme.accent : theme.muted} />
          ),
        }}
      />
      <Tabs.Screen
        name="playlists"
        options={{
          title: t('tabs.playlists'),
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="list" size={size} color={focused ? theme.accent : theme.muted} />
          ),
        }}
      />
    </Tabs>
  );
}
