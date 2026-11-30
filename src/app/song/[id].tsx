import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontSizeControls } from '@/components/font-size-controls';
import { LyricsView } from '@/components/lyrics-view';
import { PlaylistPicker } from '@/components/playlist-picker';
import { CollectionSplit } from '@/components/collection-split';
import { Gold, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { collections, songsById } from '@/data/collections';
import { useIsWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

export default function SongScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const { isFavorite, toggleFavorite, playlists } = useApp();
  const [pickerOpen, setPickerOpen] = useState(false);
  const wide = useIsWide();
  const song = songsById.get(id);

  if (!song) {
    return (
      <View style={styles.center}>
        <Text style={{ color: theme.muted }}>{t('song.notFound')}</Text>
      </View>
    );
  }

  // Wide screens: the song opens in the two-pane layout of its collection.
  const collection = collections.find((c) => c.songs.includes(song));
  if (wide && collection) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <CollectionSplit key={song.id} collection={collection} initialSongId={song.id} />
      </>
    );
  }

  const favorite = isFavorite(song.id);
  const inPlaylist = playlists.some((p) => p.songIds.includes(song.id));

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: String(song.number),
          headerRight: () => (
            <View style={styles.headerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('song.addToPlaylist')}
                accessibilityState={{ selected: inPlaylist }}
                hitSlop={10}
                onPress={() => setPickerOpen(true)}
                style={styles.headerButton}>
                <MaterialCommunityIcons
                  name={inPlaylist ? 'playlist-check' : 'playlist-plus'}
                  size={28}
                  color={inPlaylist ? theme.accent : theme.text}
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={favorite ? t('song.favoriteRemove') : t('song.favoriteAdd')}
                accessibilityState={{ selected: favorite }}
                hitSlop={10}
                onPress={() => toggleFavorite(song.id)}
                style={styles.headerButton}>
                <Ionicons name={favorite ? 'bookmark' : 'bookmark-outline'} size={24} color={favorite ? theme.accent : theme.text} />
              </Pressable>
            </View>
          ),
        }}
      />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <Text style={[styles.title, { color: theme.text }]}>{song.name}</Text>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('project.button')}
            onPress={() => router.push({ pathname: '/project/[id]', params: { id: song.id } })}
            style={[styles.projectButton, { backgroundColor: Gold.background }]}>
            <Ionicons name="tv-outline" size={20} color={Gold.text} />
            <Text style={[styles.projectLabel, { color: Gold.text }]}>{t('project.button')}</Text>
          </Pressable>
          <FontSizeControls />
        </View>

        <LyricsView lyrics={song.lyrics} />
      </ScrollView>
      <PlaylistPicker visible={pickerOpen} songId={song.id} onClose={() => setPickerOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.three, gap: Spacing.three },
  title: { fontSize: 24, fontWeight: '800', lineHeight: 30 },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  projectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    height: 40,
    paddingHorizontal: Spacing.three,
    borderRadius: 10,
  },
  projectLabel: { fontSize: 15, fontWeight: '700' },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  headerButton: { paddingHorizontal: 8, paddingVertical: 4 },
});
