import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Gold, Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { songsById } from '@/data/collections';
import type { Song } from '@/data/songs';
import { useSidebarFull } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { confirmAction } from '@/lib/confirm';

/** Playlists on wide screens: the playlists at the left, the songs of the selected one at the right. */
export function WidePlaylists() {
  const theme = useTheme();
  const router = useRouter();
  const { t, plural } = useI18n();
  const full = useSidebarFull();
  const { playlists, createPlaylist, deletePlaylist, removeSong } = useApp();
  const [name, setName] = useState('');
  const [picked, setPicked] = useState<string | null>(null);

  const selected = playlists.find((p) => p.id === picked) ?? playlists[0];

  const create = () => {
    const id = createPlaylist(name);
    if (id) {
      setName('');
      setPicked(id);
    }
  };

  const confirmDelete = (id: string, playlistName: string) =>
    confirmAction(
      t('playlists.deleteTitle'),
      t('playlists.deleteText', { name: playlistName }),
      t('common.delete'),
      t('common.cancel'),
      () => deletePlaylist(id),
    );

  const songs: Song[] = selected
    ? selected.songIds.flatMap((id): Song[] => {
        const song = songsById.get(id);
        return song ? [song] : [];
      })
    : [];

  return (
    <View style={styles.row}>
      <View style={[styles.list, { width: full ? 384 : 340, borderRightColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.text }]}>{t('tabs.playlists')}</Text>
        <View style={styles.createRow}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('playlists.name')}
            placeholderTextColor={theme.muted}
            onSubmitEditing={create}
            returnKeyType="done"
            style={[styles.input, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
          />
          <Pressable
            accessibilityRole="button"
            onPress={create}
            disabled={!name.trim()}
            style={[styles.createButton, { backgroundColor: theme.accent, opacity: name.trim() ? 1 : 0.4 }]}>
            <Text style={[styles.createText, { color: theme.onAccent }]}>{t('common.create')}</Text>
          </Pressable>
        </View>

        <FlatList
          data={playlists}
          keyExtractor={(p) => p.id}
          extraData={selected?.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.cards}
          ListEmptyComponent={<Text style={[styles.empty, { color: theme.muted }]}>{t('playlists.none')}</Text>}
          renderItem={({ item }) => {
            const on = item.id === selected?.id;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setPicked(item.id)}
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: on ? theme.chorusBackground : theme.surface, borderColor: on ? theme.accent : theme.border },
                  pressed && { opacity: 0.8 },
                ]}>
                <View style={[styles.cardIcon, { backgroundColor: theme.chorusBackground }]}>
                  <Ionicons name="list" size={22} color={theme.accent} />
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={[styles.cardSub, { color: theme.muted }]}>{plural('playlists.songs', item.songIds.length)}</Text>
                </View>
              </Pressable>
            );
          }}
        />
      </View>

      <View style={styles.detail}>
        {selected ? (
          <>
            <View style={[styles.detailHeader, { borderBottomColor: theme.border }]}>
              <View style={styles.flex}>
                <Text style={[styles.detailTitle, { color: theme.text }]} numberOfLines={1}>
                  {selected.name}
                </Text>
                <Text style={[styles.cardSub, { color: theme.muted }]}>{plural('playlists.songs', songs.length)}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('playlists.deleteA11y', { name: selected.name })}
                onPress={() => confirmDelete(selected.id, selected.name)}
                style={[styles.deleteButton, { borderColor: theme.border, backgroundColor: theme.surface }]}>
                <Ionicons name="trash-outline" size={20} color={theme.danger} />
                <Text style={[styles.deleteText, { color: theme.danger }]}>{t('common.delete')}</Text>
              </Pressable>
            </View>

            <FlatList
              key={selected.id}
              data={songs}
              keyExtractor={(song) => song.id}
              contentContainerStyle={styles.songs}
              ListEmptyComponent={<Text style={[styles.empty, { color: theme.muted }]}>{t('playlists.empty')}</Text>}
              renderItem={({ item }) => (
                <View style={[styles.songRow, { borderBottomColor: theme.border }]}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: '/song/[id]', params: { id: item.id } })}
                    style={({ pressed }) => [styles.songMain, pressed && { opacity: 0.7 }]}>
                    <Text style={[styles.songNumber, { color: theme.accent }]}>{item.number}</Text>
                    <Text style={[styles.songTitle, { color: theme.text }]} numberOfLines={1}>
                      {item.name}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${t('project.button')} ${item.name}`}
                    onPress={() => router.push({ pathname: '/project/[id]', params: { id: item.id } })}
                    style={({ pressed }) => [styles.projectButton, pressed && { opacity: 0.8 }]}>
                    <Ionicons name="tv-outline" size={16} color={Gold.background} />
                    <Text style={styles.projectText}>{t('project.button')}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('playlists.removeSong', { name: item.name })}
                    hitSlop={6}
                    onPress={() => removeSong(selected.id, item.id)}
                    style={styles.removeButton}>
                    <Ionicons name="close" size={20} color={theme.muted} />
                  </Pressable>
                </View>
              )}
            />
          </>
        ) : (
          <View style={styles.center}>
            <Text style={{ color: theme.muted }}>{t('wide.pickPlaylist')}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row' },
  flex: { flex: 1, minWidth: 0 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { borderRightWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.four },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4, paddingHorizontal: Spacing.four },
  createRow: { flexDirection: 'row', gap: Spacing.two, padding: Spacing.four, paddingBottom: Spacing.three },
  input: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two + 4, fontSize: 15 },
  createButton: { borderRadius: 12, paddingHorizontal: Spacing.three + 4, justifyContent: 'center' },
  createText: { fontWeight: '700', fontSize: 15 },
  cards: { paddingHorizontal: Spacing.three, paddingBottom: Spacing.four, gap: Spacing.two },
  card: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderWidth: 1, borderRadius: 16 },
  cardIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSub: { fontSize: 13.5, marginTop: 1 },
  empty: { textAlign: 'center', padding: Spacing.five },
  detail: { flex: 1, minWidth: 0 },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 104,
    paddingHorizontal: Spacing.five + 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  detailTitle: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  deleteButton: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, height: 46, paddingHorizontal: Spacing.three + 4, borderRadius: 12, borderWidth: 1 },
  deleteText: { fontSize: 14.5, fontWeight: '600' },
  songs: { paddingHorizontal: Spacing.five + 8, paddingVertical: Spacing.four, maxWidth: 940 },
  songRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, borderBottomWidth: StyleSheet.hairlineWidth },
  songMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.three },
  songNumber: { width: 54, fontSize: 18, fontWeight: '800' },
  songTitle: { flex: 1, fontSize: 16, fontWeight: '600' },
  projectButton: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 38, paddingHorizontal: Spacing.three, borderRadius: 10, backgroundColor: 'rgba(217,169,58,0.14)' },
  projectText: { color: Gold.background, fontSize: 13.5, fontWeight: '700' },
  removeButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
});
