import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { CollectionCover } from '@/components/collection-cover';
import { UpdateBanner } from '@/components/update-banner';
import { WideHome } from '@/components/wide-home';
import { Spacing } from '@/constants/theme';
import { collections } from '@/data/collections';
import { useIsWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

const GAP = Spacing.four;
const PADDING = Spacing.three + 4;

/** Home screen: the songbooks, shown as book covers. */
export default function CollectionsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t, plural } = useI18n();
  const { width } = useWindowDimensions();
  const wide = useIsWide();

  const columns = width >= 900 ? 4 : width >= 640 ? 3 : 2;
  const available = Math.min(width, 1100) - PADDING * 2;
  const coverWidth = Math.floor((available - GAP * (columns - 1)) / columns);

  const open = useCallback(
    (id: string) => router.push({ pathname: '/collection/[id]', params: { id } }),
    [router],
  );

  if (wide) return <WideHome />;

  return (
    <ScrollView contentContainerStyle={[styles.content, { padding: PADDING }]}>
      <UpdateBanner />
      <Text style={[styles.intro, { color: theme.muted }]}>{t('collections.choose')}</Text>
      <View style={[styles.grid, { gap: GAP, maxWidth: 1100 }]}>
        {collections.map((c) => (
          <View key={c.id} style={{ width: coverWidth }}>
            <CollectionCover collection={c} width={coverWidth} onPress={open} />
            <Text style={[styles.count, { color: c.comingSoon ? theme.muted : theme.text }]}>
              {c.comingSoon ? t('collections.soon') : plural('collections.songs', c.songs.length)}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', paddingBottom: Spacing.five },
  intro: { alignSelf: 'flex-start', fontSize: 14, marginBottom: Spacing.three, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: '100%' },
  count: { marginTop: Spacing.three, fontSize: 14, fontWeight: '600', textAlign: 'center' },
});
