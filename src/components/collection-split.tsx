import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FontSizeControls } from '@/components/font-size-controls';
import { LyricsView } from '@/components/lyrics-view';
import { PlaylistPicker } from '@/components/playlist-picker';
import { SongList } from '@/components/song-list';
import { Gold, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { songsById, type Collection } from '@/data/collections';
import type { Song } from '@/data/songs';
import { useSidebarFull } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' });

type Props = {
  collection: Collection;
  initialSongId?: string;
  initialQuery?: string;
};

/** Wide screens: the song list at the left, the lyrics of the selected song at the right. */
export function CollectionSplit({ collection, initialSongId, initialQuery }: Props) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useI18n();
  const full = useSidebarFull();
  const [selectedId, setSelectedId] = useState<string | undefined>(initialSongId ?? collection.songs[0]?.id);

  const openNumbers = useCallback(
    () => router.push({ pathname: '/numbers/[id]', params: { id: collection.id } }),
    [router, collection.id],
  );

  const song = selectedId ? songsById.get(selectedId) : undefined;

  return (
    <View style={styles.row}>
      <View style={[styles.list, { width: full ? 384 : 340, borderRightColor: theme.border, backgroundColor: theme.background }]}>
        <SongList
          collection={collection}
          initialQuery={initialQuery}
          onOpenSong={setSelectedId}
          onOpenNumbers={openNumbers}
          selectedId={selectedId}
          showTitle
        />
      </View>
      <View style={styles.reader}>
        {song ? (
          <SongReader song={song} />
        ) : (
          <View style={styles.empty}>
            <Text style={{ color: theme.muted }}>{t('wide.pickSong')}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function SongReader({ song }: { song: Song }) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useI18n();
  const { isFavorite, toggleFavorite, playlists } = useApp();
  const [pickerOpen, setPickerOpen] = useState(false);
  const favorite = isFavorite(song.id);
  const inPlaylist = playlists.some((p) => p.songIds.includes(song.id));

  return (
    <View style={styles.readerInner}>
      <View style={[styles.toolbar, { borderBottomColor: theme.border }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('project.button')}
          onPress={() => router.push({ pathname: '/project/[id]', params: { id: song.id } })}
          style={({ pressed }) => [styles.project, { backgroundColor: Gold.background }, pressed && { opacity: 0.8 }]}>
          <Ionicons name="tv-outline" size={20} color={Gold.text} />
          <Text style={[styles.projectText, { color: Gold.text }]}>{t('project.button')}</Text>
        </Pressable>

        <View style={styles.toolbarRight}>
          <FontSizeControls />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('song.addToPlaylist')}
            accessibilityState={{ selected: inPlaylist }}
            onPress={() => setPickerOpen(true)}
            style={[styles.iconButton, { borderColor: theme.border, backgroundColor: theme.surface }]}>
            <MaterialCommunityIcons
              name={inPlaylist ? 'playlist-check' : 'playlist-plus'}
              size={26}
              color={inPlaylist ? theme.accent : theme.text}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={favorite ? t('song.favoriteRemove') : t('song.favoriteAdd')}
            accessibilityState={{ selected: favorite }}
            onPress={() => toggleFavorite(song.id)}
            style={[
              styles.iconButton,
              { borderColor: favorite ? theme.accent : theme.border, backgroundColor: favorite ? theme.chorusBackground : theme.surface },
            ]}>
            <Ionicons name={favorite ? 'bookmark' : 'bookmark-outline'} size={23} color={favorite ? theme.accent : theme.text} />
          </Pressable>
        </View>
      </View>

      <ScrollView key={song.id} contentContainerStyle={styles.body}>
        <View style={styles.column}>
          <View style={styles.titleRow}>
            <Text style={[styles.number, { color: theme.accent }]}>{song.number}</Text>
            <Text style={[styles.title, { color: theme.text }]}>{song.name}</Text>
          </View>
          <LyricsView lyrics={song.lyrics} scale={1.3} serif />
        </View>
      </ScrollView>

      <PlaylistPicker visible={pickerOpen} songId={song.id} onClose={() => setPickerOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row' },
  list: { borderRightWidth: StyleSheet.hairlineWidth },
  reader: { flex: 1, minWidth: 0 },
  readerInner: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four + 8,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  toolbarRight: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  project: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    height: 46,
    paddingHorizontal: Spacing.four - 2,
    borderRadius: 14,
  },
  projectText: { fontSize: 16, fontWeight: '800' },
  iconButton: { width: 46, height: 40, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: Spacing.four + 8, paddingVertical: Spacing.four + 8, paddingBottom: 96 },
  column: { width: '100%', maxWidth: 720, gap: Spacing.four },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: Spacing.three + 4, rowGap: 4 },
  number: { fontFamily: SERIF, fontSize: 56, fontWeight: '700', lineHeight: 62 },
  title: { flexShrink: 1, fontFamily: SERIF, fontSize: 38, fontWeight: '700', lineHeight: 44 },
});
