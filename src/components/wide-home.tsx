import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { CollectionCover } from '@/components/collection-cover';
import { Spacing } from '@/constants/theme';
import { useApp } from '@/context/app-context';
import { collections, songsById } from '@/data/collections';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

const COVER_WIDTH = 240;

/** Home screen on wide screens: the songbooks, a search field and a quick "go to number" panel. */
export function WideHome() {
  const theme = useTheme();
  const router = useRouter();
  const { t, plural } = useI18n();
  const { playlists, favorites } = useApp();
  const [search, setSearch] = useState('');
  const [number, setNumber] = useState('');
  const [missing, setMissing] = useState(false);

  const firstBook = collections.find((c) => !c.comingSoon);

  const openCollection = (id: string) => router.push({ pathname: '/collection/[id]', params: { id } });

  const submitSearch = () => {
    const q = search.trim();
    if (firstBook && q) router.push({ pathname: '/collection/[id]', params: { id: firstBook.id, q } });
  };

  const goToNumber = () => {
    const n = Number(number.trim());
    if (!Number.isInteger(n) || n <= 0) {
      setMissing(true);
      return;
    }
    for (const c of collections) {
      const matches = c.songs.filter((s) => s.number === n);
      if (matches.length === 1) {
        setMissing(false);
        setNumber('');
        router.push({ pathname: '/song/[id]', params: { id: matches[0].id } });
        return;
      }
      if (matches.length > 1) {
        // Several songs share this number: list them.
        setMissing(false);
        setNumber('');
        router.push({ pathname: '/collection/[id]', params: { id: c.id, q: String(n) } });
        return;
      }
    }
    setMissing(true);
  };

  const recentFavorites = [...favorites]
    .reverse()
    .flatMap((id) => {
      const song = songsById.get(id);
      return song ? [song] : [];
    })
    .slice(0, 3);

  return (
    <View style={styles.page}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.pageTitle, { color: theme.text }]}>{t('tabs.collections')}</Text>
        <View style={[styles.search, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Ionicons name="search" size={20} color={theme.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={submitSearch}
            placeholder={t('home.search')}
            placeholderTextColor={theme.muted}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            style={[styles.searchInput, { color: theme.text }]}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.books}>
          <Text style={[styles.label, { color: theme.muted }]}>{t('collections.choose')}</Text>
          <View style={styles.covers}>
            {collections.map((c) => (
              <View key={c.id} style={{ width: COVER_WIDTH }}>
                <CollectionCover collection={c} width={COVER_WIDTH} onPress={openCollection} />
                <Text style={[styles.count, { color: c.comingSoon ? theme.muted : theme.text }]}>
                  {c.comingSoon ? t('collections.soon') : plural('collections.songs', c.songs.length)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.side}>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{t('goto.title')}</Text>
            <Text style={[styles.cardText, { color: theme.muted }]}>{t('goto.hint')}</Text>
            <View style={styles.gotoRow}>
              <View style={[styles.gotoInput, { backgroundColor: theme.background, borderColor: missing ? theme.danger : theme.accent }]}>
                <Ionicons name="keypad-outline" size={20} color={theme.accent} />
                <TextInput
                  value={number}
                  onChangeText={(v) => {
                    setNumber(v.replace(/[^0-9]/g, ''));
                    setMissing(false);
                  }}
                  onSubmitEditing={goToNumber}
                  placeholder={t('goto.placeholder')}
                  placeholderTextColor={theme.muted}
                  keyboardType="number-pad"
                  inputMode="numeric"
                  returnKeyType="go"
                  style={[styles.gotoText, { color: theme.text }]}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={goToNumber}
                style={({ pressed }) => [styles.gotoButton, { backgroundColor: theme.accent }, pressed && { opacity: 0.8 }]}>
                <Text style={[styles.gotoButtonText, { color: theme.onAccent }]}>{t('goto.open')}</Text>
              </Pressable>
            </View>
            {missing ? <Text style={[styles.error, { color: theme.danger }]}>{t('goto.notFound')}</Text> : null}
          </View>

          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.cardHead}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>{t('tabs.playlists')}</Text>
              <Pressable accessibilityRole="link" onPress={() => router.navigate('/playlists')}>
                <Text style={[styles.link, { color: theme.accent }]}>{t('home.seeAll')}</Text>
              </Pressable>
            </View>
            {playlists.length === 0 ? (
              <Text style={[styles.cardText, { color: theme.muted }]}>{t('playlists.none')}</Text>
            ) : (
              playlists.slice(0, 3).map((p) => (
                <Pressable
                  key={p.id}
                  accessibilityRole="button"
                  onPress={() => router.navigate('/playlists')}
                  style={({ pressed }) => [styles.line, pressed && { opacity: 0.7 }]}>
                  <Text style={[styles.lineTitle, { color: theme.text }]} numberOfLines={1}>
                    {p.name}
                  </Text>
                  <Text style={[styles.lineSub, { color: theme.muted }]}>{plural('playlists.songs', p.songIds.length)}</Text>
                </Pressable>
              ))
            )}
          </View>

          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.cardHead}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>{t('header.favorites')}</Text>
              <Ionicons name="bookmark" size={20} color={theme.accent} />
            </View>
            {recentFavorites.length === 0 ? (
              <Text style={[styles.cardText, { color: theme.muted }]}>{t('home.noFavorites')}</Text>
            ) : (
              recentFavorites.map((song) => (
                <Pressable
                  key={song.id}
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/song/[id]', params: { id: song.id } })}
                  style={({ pressed }) => [styles.line, { gap: Spacing.three }, pressed && { opacity: 0.7 }]}>
                  <Text style={[styles.favNumber, { color: theme.accent }]}>{song.number}</Text>
                  <Text style={[styles.lineTitle, { color: theme.text }]} numberOfLines={1}>
                    {song.name}
                  </Text>
                </Pressable>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    height: 84,
    paddingHorizontal: Spacing.five + 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pageTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  search: {
    marginLeft: 'auto',
    flex: 1,
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 4,
    height: 46,
    paddingHorizontal: Spacing.three,
    borderRadius: 14,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 15, height: '100%' },
  body: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.five + 16, padding: Spacing.five + 8, alignItems: 'flex-start' },
  books: { flexGrow: 999, flexBasis: 540, minWidth: 0 },
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: Spacing.three + 4 },
  covers: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.four + 8 },
  count: { marginTop: Spacing.three, fontSize: 15, fontWeight: '600', textAlign: 'center' },
  side: { flexGrow: 1, flexBasis: 320, maxWidth: 420, minWidth: 300, gap: Spacing.three + 4 },
  card: { borderWidth: 1, borderRadius: 20, padding: Spacing.four, gap: Spacing.two + 4 },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  cardText: { fontSize: 14, lineHeight: 21 },
  link: { fontSize: 13, fontWeight: '700' },
  gotoRow: { flexDirection: 'row', gap: Spacing.two + 2, marginTop: Spacing.one },
  gotoInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
    height: 56,
    paddingHorizontal: Spacing.three,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  gotoText: { flex: 1, fontSize: 26, fontWeight: '700', letterSpacing: 1, height: '100%' },
  gotoButton: { paddingHorizontal: Spacing.four - 2, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  gotoButtonText: { fontSize: 15, fontWeight: '700' },
  error: { fontSize: 13, fontWeight: '600' },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two, paddingVertical: 10 },
  lineTitle: { flex: 1, fontSize: 15, fontWeight: '600' },
  lineSub: { fontSize: 13 },
  favNumber: { width: 34, fontSize: 15, fontWeight: '800' },
});
