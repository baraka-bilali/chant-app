import { Feather, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname, useRouter } from 'expo-router';
import { useCallback, useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';

import { LanguageSheet } from '@/components/language-sheet';
import { Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { collections } from '@/data/collections';
import { useIsWide, useSidebarFull } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { LANGUAGES, useI18n } from '@/i18n';

type IconName = ComponentProps<typeof Ionicons>['name'];
type Section = 'collections' | 'playlists' | 'favorites';

const ICON = require('../../assets/images/icon.png');

const SIDEBAR_KEY = 'sidebar.open';
const SIDEBAR_FULL = 248;
const SIDEBAR_RAIL = 88;
/** Space kept at the left of the page while the sidebar is closed, for the reopen button. */
const REOPEN_GUTTER = 56;
const REOPEN_TOP = 30;

function sectionOf(path: string): Section | null {
  if (path.startsWith('/playlist')) return 'playlists';
  if (path.startsWith('/favorites')) return 'favorites';
  if (path.startsWith('/info') || path.startsWith('/onboarding') || path.startsWith('/project')) return null;
  return 'collections';
}

/** Wraps the app: on wide screens a sidebar is shown at the left of every screen. */
export function WideShell({ children }: { children: ReactNode }) {
  const wide = useIsWide();
  const { onboardingDone } = useApp();
  const pathname = usePathname();
  const hidden = pathname.startsWith('/onboarding') || pathname.startsWith('/project');
  const showSidebar = wide && onboardingDone && !hidden;
  const full = useSidebarFull();
  const theme = useTheme();
  const { t } = useI18n();

  // `open` is the user's choice; `progress` (1 = open, 0 = closed) drives the slide so it is smooth.
  const [open, setOpen] = useState(true);
  const [mounted, setMounted] = useState(true);
  const [progress] = useState(() => new Animated.Value(1));

  useEffect(() => {
    AsyncStorage.getItem(SIDEBAR_KEY)
      .then((stored) => {
        if (stored !== '0') return;
        progress.setValue(0);
        setOpen(false);
        setMounted(false);
      })
      .catch(() => {});
  }, [progress]);

  const toggle = useCallback(() => {
    const next = !open;
    setOpen(next);
    AsyncStorage.setItem(SIDEBAR_KEY, next ? '1' : '0').catch(() => {});
    if (next) setMounted(true);
    Animated.timing(progress, {
      toValue: next ? 1 : 0,
      duration: 260,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
      useNativeDriver: false,
    }).start(({ finished }) => {
      // Once closed, unmount the sidebar so its links can no longer be reached with Tab.
      if (finished && !next) setMounted(false);
    });
  }, [open, progress]);

  const width = progress.interpolate({ inputRange: [0, 1], outputRange: [0, full ? SIDEBAR_FULL : SIDEBAR_RAIL] });
  // While closed, the page makes room for the reopen button so it never covers a title.
  const gutter = progress.interpolate({ inputRange: [0, 1], outputRange: [REOPEN_GUTTER, 0] });
  const reopenOpacity = progress.interpolate({ inputRange: [0, 0.5], outputRange: [1, 0], extrapolate: 'clamp' });

  // The same element tree in both cases, so the navigator is not remounted when the window is resized.
  return (
    <View style={styles.root}>
      {showSidebar ? (
        <Animated.View style={[styles.slider, { width }]}>
          {mounted ? <Sidebar pathname={pathname} onToggle={toggle} /> : null}
        </Animated.View>
      ) : null}
      <Animated.View style={[styles.content, showSidebar && { paddingLeft: gutter }]}>{children}</Animated.View>
      {showSidebar ? (
        <Animated.View pointerEvents={open ? 'none' : 'auto'} style={[styles.reopen, { opacity: reopenOpacity }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('nav.showSidebar')}
            onPress={toggle}
            disabled={open}
            style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
              styles.toggle,
              (pressed || hovered) && { backgroundColor: theme.surface },
            ]}>
            <Feather name="sidebar" size={20} color={theme.muted} />
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}

function Sidebar({ pathname, onToggle }: { pathname: string; onToggle: () => void }) {
  const theme = useTheme();
  const router = useRouter();
  const { t, language } = useI18n();
  const { toggleTheme, replayOnboarding } = useApp();
  const full = useSidebarFull();
  const isLight = useColorScheme() === 'light';
  const [languageOpen, setLanguageOpen] = useState(false);
  const active = sectionOf(pathname);

  const nav: { key: Section; icon: IconName; label: string; href: '/' | '/playlists' | '/favorites' }[] = [
    { key: 'collections', icon: 'library', label: t('tabs.collections'), href: '/' },
    { key: 'playlists', icon: 'list', label: t('tabs.playlists'), href: '/playlists' },
    { key: 'favorites', icon: 'bookmark', label: t('header.favorites'), href: '/favorites' },
  ];

  const tools: { key: string; icon: IconName; label: string; value?: string; onPress: () => void }[] = [
    {
      key: 'language',
      icon: 'language',
      label: t('menu.language'),
      value: LANGUAGES.find((l) => l.code === language)?.label,
      onPress: () => setLanguageOpen(true),
    },
    {
      key: 'theme',
      icon: isLight ? 'moon-outline' : 'sunny-outline',
      label: isLight ? t('menu.themeLight') : t('menu.themeDark'),
      onPress: toggleTheme,
    },
    { key: 'help', icon: 'help-circle-outline', label: t('menu.help'), onPress: replayOnboarding },
    { key: 'about', icon: 'information-circle-outline', label: t('menu.about'), onPress: () => router.push('/info') },
  ];

  return (
    <View
      accessibilityRole="navigation"
      style={[styles.sidebar, { width: full ? SIDEBAR_FULL : SIDEBAR_RAIL, backgroundColor: theme.surface, borderRightColor: theme.border }]}>
      <ScrollView contentContainerStyle={[styles.sidebarInner, !full && styles.sidebarInnerRail]} showsVerticalScrollIndicator={false}>
        <View style={[styles.head, !full && styles.headRail]}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Recueil CMP"
            onPress={() => router.navigate('/')}
            style={[styles.brand, full && { flex: 1 }, !full && styles.brandRail]}>
            <Image source={ICON} style={styles.logo} />
            {full ? <Text style={[styles.brandText, { color: theme.text }]} numberOfLines={1}>Recueil CMP</Text> : null}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('nav.hideSidebar')}
            onPress={onToggle}
            style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
              styles.toggle,
              (pressed || hovered) && { backgroundColor: theme.background },
            ]}>
            <Feather name="sidebar" size={20} color={theme.muted} />
          </Pressable>
        </View>

        <View style={styles.nav}>
          {nav.map((item) => {
            const on = active === item.key;
            const tint = on ? theme.accent : theme.muted;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="link"
                accessibilityState={{ selected: on }}
                accessibilityLabel={item.label}
                onPress={() => router.navigate(item.href)}
                style={({ pressed }) => [
                  full ? styles.navItem : styles.navItemRail,
                  on && { backgroundColor: theme.chorusBackground },
                  pressed && { opacity: 0.7 },
                ]}>
                {on && full ? <View style={[styles.indicator, { backgroundColor: theme.accent }]} /> : null}
                <Ionicons name={item.icon} size={full ? 22 : 24} color={tint} />
                <Text style={[full ? styles.navLabel : styles.navLabelRail, { color: on ? theme.text : theme.muted }]} numberOfLines={1}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {full ? (
          <View style={styles.shortcuts}>
            <Text style={[styles.section, { color: theme.muted }]}>{t('nav.shortcuts')}</Text>
            {collections.map((c) => (
              <Pressable
                key={c.id}
                accessibilityRole="link"
                onPress={() => router.navigate({ pathname: '/collection/[id]', params: { id: c.id } })}
                style={({ pressed }) => [styles.shortcut, pressed && { opacity: 0.7 }]}>
                <Text style={[styles.shortcutText, { color: c.comingSoon ? theme.muted : theme.text }]} numberOfLines={1}>
                  {c.title}
                </Text>
                {c.comingSoon ? (
                  <View style={styles.soon}>
                    <Text style={styles.soonText}>{t('collections.soonRibbon')}</Text>
                  </View>
                ) : (
                  <Text style={[styles.count, { color: theme.muted }]}>{c.songs.length}</Text>
                )}
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={[styles.tools, { borderTopColor: theme.border }]}>
          {tools.map((tool) => (
            <Pressable
              key={tool.key}
              accessibilityRole="button"
              accessibilityLabel={tool.label}
              onPress={tool.onPress}
              style={({ pressed }) => [full ? styles.tool : styles.toolRail, pressed && { opacity: 0.7 }]}>
              <Ionicons name={tool.icon} size={20} color={theme.muted} />
              {full ? (
                <Text style={[styles.toolText, { color: theme.muted }]} numberOfLines={1}>
                  {tool.label}
                </Text>
              ) : null}
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <LanguageSheet visible={languageOpen} onClose={() => setLanguageOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  content: { flex: 1, minWidth: 0 },
  // Clips the sidebar while it slides; the sidebar itself keeps its full width so its content does not reflow.
  slider: { overflow: 'hidden' },
  sidebar: { flex: 1, borderRightWidth: StyleSheet.hairlineWidth },
  head: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  headRail: { flexDirection: 'column', gap: Spacing.two },
  toggle: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  reopen: { position: 'absolute', top: REOPEN_TOP, left: 12, zIndex: 10 },
  sidebarInner: { flexGrow: 1, padding: Spacing.three, gap: Spacing.four },
  sidebarInnerRail: { alignItems: 'center', paddingHorizontal: Spacing.two },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: Spacing.one, minWidth: 0 },
  brandRail: { paddingHorizontal: 0 },
  logo: { width: 40, height: 40, borderRadius: 12 },
  brandText: { fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  nav: { gap: 4, alignSelf: 'stretch' },
  navItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, overflow: 'hidden' },
  navItemRail: { alignItems: 'center', gap: 4, paddingVertical: 10, borderRadius: 16 },
  indicator: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  navLabel: { fontSize: 15, fontWeight: '600', flex: 1 },
  navLabelRail: { fontSize: 11.5, fontWeight: '700' },
  shortcuts: { gap: 4 },
  section: { paddingHorizontal: 14, marginBottom: 2, fontSize: 11, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  shortcut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12 },
  shortcutText: { flex: 1, fontSize: 14, fontWeight: '500' },
  count: { fontSize: 13 },
  soon: { backgroundColor: '#fbbf24', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 },
  soonText: { color: '#1f1300', fontSize: 11, fontWeight: '700' },
  tools: { marginTop: 'auto', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.three, gap: 2, alignSelf: 'stretch' },
  tool: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12 },
  toolRail: { alignItems: 'center', paddingVertical: 12, borderRadius: 12 },
  toolText: { flex: 1, fontSize: 14, fontWeight: '600' },
});
