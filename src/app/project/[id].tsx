import { Ionicons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, useColorScheme, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { collections, songsById } from '@/data/collections';
import { useI18n } from '@/i18n';
import { buildSlides } from '@/lib/slides';

const PALETTES = {
  dark: { bg: '#0b0b0b', text: '#f2f2f2', muted: '#8a8a8a', accent: '#d9a93a', bar: '#1b1b1b', border: '#2a2a2a' },
  light: { bg: '#f7f7f5', text: '#222222', muted: '#6b6b6b', accent: '#8a6414', bar: '#ffffff', border: '#e4e4e0' },
} as const;

const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' });
const SCALE_MIN = 0.6;
const SCALE_MAX = 1.5;
const SCALE_STEP = 0.1;
const BAR_HEIGHT = 56;

/** Largest font size (in px) at which `text` should fit in the given box, estimated from its length. */
function fitFontSize(text: string, width: number, height: number, max: number): number {
  const lines = text.split('\n');
  for (let size = max; size > 16; size -= 2) {
    const charWidth = size * 0.55;
    const perLine = Math.max(1, Math.floor(width / charWidth));
    const count = lines.reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / perLine)), 0);
    if (count * size * 1.3 <= height) return size;
  }
  return 16;
}

export default function ProjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const systemScheme = useColorScheme();
  const [dark, setDark] = useState(systemScheme !== 'light');
  const [scale, setScale] = useState(1);
  const [index, setIndex] = useState(0);
  const palette = dark ? PALETTES.dark : PALETTES.light;

  const song = songsById.get(id);
  const slides = useMemo(() => (song ? buildSlides(song.lyrics) : []), [song]);
  const collectionTitle = useMemo(
    () => collections.find((c) => song && c.songs.includes(song))?.title ?? '',
    [song],
  );

  useKeepAwake();

  // Landscape (and fullscreen on the web) while projecting; back to portrait on exit.
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    return () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
      if (Platform.OS === 'web' && typeof document !== 'undefined' && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, []);

  const close = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [router]);

  const last = slides.length - 1;
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const next = useCallback(() => setIndex((i) => Math.min(last, i + 1)), [last]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        prev();
      } else if (e.key === 'Escape') {
        close();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, close]);

  if (!song) {
    return (
      <View style={[styles.root, { backgroundColor: palette.bg }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <Pressable onPress={close} style={styles.center}>
          <Text style={{ color: palette.muted }}>{t('song.notFound')}</Text>
        </Pressable>
      </View>
    );
  }

  const slide = slides[Math.min(index, last)];
  const padX = Math.max(24, insets.left + 24, insets.right + 24);
  const areaWidth = width - padX * 2;
  const areaHeight = height - BAR_HEIGHT - insets.bottom - Math.max(insets.top, 12) - 24;
  const isPortrait = height > width;

  const fontFor = (text: string, cap: number) =>
    Math.round(fitFontSize(text, areaWidth, areaHeight, Math.min(cap, areaHeight / 3)) * scale);

  let content;
  if (slide.kind === 'title') {
    const titleSize = Math.round(fitFontSize(song.name, areaWidth, areaHeight * 0.35, 84) * scale);
    content = (
      <View style={styles.titleBox}>
        <Text style={[styles.number, { color: palette.accent, fontSize: Math.round(titleSize * 1.5) }]}>{song.number}</Text>
        <Text style={[styles.title, { color: palette.text, fontSize: titleSize, lineHeight: Math.round(titleSize * 1.15) }]}>
          {song.name}
        </Text>
        {collectionTitle ? (
          <Text style={[styles.subtitle, { color: palette.muted, fontSize: Math.max(16, Math.round(titleSize * 0.4)) }]}>
            {collectionTitle}
          </Text>
        ) : null}
        {isPortrait ? <Text style={[styles.hint, { color: palette.muted }]}>{t('project.rotate')}</Text> : null}
      </View>
    );
  } else {
    const size = fontFor(slide.text, 72);
    content = (
      <ScrollView
        style={styles.fill}
        contentContainerStyle={styles.lyricsScroll}
        showsVerticalScrollIndicator={false}>
        <Text
          style={[
            styles.lyrics,
            { color: palette.text, fontSize: size, lineHeight: Math.round(size * 1.3) },
            slide.kind === 'chorus' && styles.chorusText,
          ]}>
          {slide.text}
        </Text>
      </ScrollView>
    );
  }

  const label =
    slide.kind === 'verse' ? String(slide.number) : slide.kind === 'chorus' ? t('song.chorus') : null;

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <Stack.Screen options={{ headerShown: false, animation: 'fade', gestureEnabled: false }} />
      <StatusBar hidden />

      <View style={[styles.stage, { paddingHorizontal: padX, paddingTop: Math.max(insets.top, 12) }]}>{content}</View>

      {label ? (
        <Text
          pointerEvents="none"
          style={[styles.label, { color: slide.kind === 'chorus' ? palette.accent : palette.muted, top: Math.max(insets.top, 12) + 4, left: padX }]}>
          {label}
        </Text>
      ) : null}

      {/* Tap zones: left third = previous, the rest = next. */}
      <View style={[styles.tapZones, { bottom: BAR_HEIGHT + insets.bottom + 12 }]}>
        <Pressable accessibilityLabel={t('project.prev')} style={styles.tapPrev} onPress={prev} />
        <Pressable accessibilityLabel={t('project.next')} style={styles.tapNext} onPress={next} />
      </View>

      <View
        style={[
          styles.bar,
          { backgroundColor: palette.bar, borderColor: palette.border, marginBottom: insets.bottom + 12, marginHorizontal: Math.max(12, insets.left, insets.right) },
        ]}>
        <Text numberOfLines={1} style={[styles.barInfo, { color: palette.muted }]}>
          {song.number} · {song.name}
        </Text>

        <View style={styles.barCenter}>
          <BarButton label={t('project.prev')} onPress={prev} disabled={index === 0}>
            <Ionicons name="chevron-back" size={22} color={palette.text} />
          </BarButton>
          <Text style={[styles.counter, { color: palette.muted }]}>
            {Math.min(index, last) + 1} / {slides.length}
          </Text>
          <BarButton label={t('project.next')} onPress={next} disabled={index >= last}>
            <Ionicons name="chevron-forward" size={22} color={palette.text} />
          </BarButton>
        </View>

        <View style={styles.barRight}>
          <BarButton
            label={t('font.decrease')}
            onPress={() => setScale((s) => Math.max(SCALE_MIN, Math.round((s - SCALE_STEP) * 10) / 10))}
            disabled={scale <= SCALE_MIN}
           >
            <Text style={[styles.fontBtn, { color: palette.text }]}>A−</Text>
          </BarButton>
          <BarButton
            label={t('font.increase')}
            onPress={() => setScale((s) => Math.min(SCALE_MAX, Math.round((s + SCALE_STEP) * 10) / 10))}
            disabled={scale >= SCALE_MAX}
           >
            <Text style={[styles.fontBtn, { color: palette.text }]}>A+</Text>
          </BarButton>
          <BarButton label={t('project.theme')} onPress={() => setDark((d) => !d)}>
            <Ionicons name={dark ? 'sunny-outline' : 'moon-outline'} size={20} color={palette.text} />
          </BarButton>
          <BarButton label={t('project.close')} onPress={close}>
            <Ionicons name="close" size={22} color={palette.text} />
          </BarButton>
        </View>
      </View>
    </View>
  );
}

function BarButton({
  label,
  onPress,
  disabled,
  children,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={6}
      onPress={onPress}
      style={[styles.barButton, disabled && styles.disabled]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stage: { flex: 1, paddingBottom: BAR_HEIGHT + 24 },
  titleBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  number: { fontFamily: SERIF, fontWeight: '800', textAlign: 'center' },
  title: { fontFamily: SERIF, fontWeight: '800', textAlign: 'center' },
  subtitle: { textAlign: 'center', marginTop: 8 },
  hint: { marginTop: 24, fontSize: 14, textAlign: 'center' },
  lyricsScroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  lyrics: { fontFamily: SERIF, fontWeight: '700', textAlign: 'center' },
  chorusText: { fontStyle: 'italic' },
  label: { position: 'absolute', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  tapZones: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row' },
  tapPrev: { flex: 1 },
  tapNext: { flex: 2 },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: BAR_HEIGHT,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  barInfo: { flex: 1, fontSize: 13 },
  barCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barRight: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  barButton: { minWidth: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  fontBtn: { fontSize: 16, fontWeight: '800' },
  counter: { fontSize: 14, minWidth: 56, textAlign: 'center' },
  disabled: { opacity: 0.35 },
});
