import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CollectionSplit } from '@/components/collection-split';
import { ContactButtons } from '@/components/contact-buttons';
import { HeaderActions } from '@/components/header-actions';
import { InstallHint } from '@/components/install-hint';
import { SongList } from '@/components/song-list';
import { Spacing } from '@/constants/theme';
import { getCollection } from '@/data/collections';
import { useIsWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

export default function CollectionScreen() {
  const { id, q } = useLocalSearchParams<{ id: string; q?: string }>();
  const collection = getCollection(id);
  const theme = useTheme();
  const router = useRouter();
  const { t } = useI18n();
  const wide = useIsWide();

  const openSong = useCallback(
    (songId: string) => router.push({ pathname: '/song/[id]', params: { id: songId } }),
    [router],
  );
  const openNumbers = useCallback(
    () => router.push({ pathname: '/numbers/[id]', params: { id } }),
    [router, id],
  );

  if (!collection) {
    return (
      <View style={styles.center}>
        <Text style={{ color: theme.muted }}>{t('collections.notFound')}</Text>
      </View>
    );
  }

  if (collection.comingSoon) {
    return (
      <>
        <Stack.Screen options={{ title: collection.title, headerRight: () => <HeaderActions /> }} />
        <View style={styles.soon}>
          <View style={[styles.soonIcon, { backgroundColor: theme.chorusBackground }]}>
            <Ionicons name="musical-notes" size={44} color={theme.accent} />
          </View>
          <Text style={[styles.soonTitle, { color: theme.text }]}>{t('collections.soon')}</Text>
          <Text style={[styles.soonText, { color: theme.muted }]}>
            {t('collections.soonText', { title: collection.title })}
          </Text>
          <ContactButtons />
        </View>
      </>
    );
  }

  // Wide screens: list and lyrics side by side (the sidebar replaces the header buttons).
  if (wide) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <CollectionSplit collection={collection} initialQuery={q} />
      </>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: collection.title, headerShown: true, headerRight: () => <HeaderActions /> }} />
      <InstallHint />
      <SongList collection={collection} initialQuery={q} onOpenSong={openSong} onOpenNumbers={openNumbers} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  soon: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, padding: Spacing.four },
  soonIcon: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  soonTitle: { fontSize: 26, fontWeight: '800' },
  soonText: { fontSize: 16, lineHeight: 24, textAlign: 'center', maxWidth: 420 },
});
