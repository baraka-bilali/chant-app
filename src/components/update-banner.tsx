import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { useAvailableUpdate } from '@/lib/update-check';

const DISMISSED_KEY = 'update_dismissed_version';

/** Tells Android users that a newer version exists, with a button that downloads it. */
export function UpdateBanner() {
  const theme = useTheme();
  const { t } = useI18n();
  const update = useAvailableUpdate();
  const [dismissed, setDismissed] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(DISMISSED_KEY)
      .then(setDismissed)
      .catch(() => {});
  }, []);

  if (!update || dismissed === update.version) return null;

  const later = () => {
    setDismissed(update.version);
    AsyncStorage.setItem(DISMISSED_KEY, update.version).catch(() => {});
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.chorusBackground, borderColor: theme.accent }]}>
      <Ionicons name="cloud-download-outline" size={26} color={theme.accent} />
      <View style={styles.texts}>
        <Text style={[styles.title, { color: theme.text }]}>{t('update.title')}</Text>
        <Text style={[styles.body, { color: theme.muted }]}>{t('update.text', { version: update.version })}</Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => Linking.openURL(update.apkUrl).catch(() => {})}
            style={({ pressed }) => [styles.primary, { backgroundColor: theme.accent }, pressed && { opacity: 0.8 }]}>
            <Text style={styles.primaryText}>{t('update.action')}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={later}>
            <Text style={[styles.later, { color: theme.muted }]}>{t('update.later')}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
    alignSelf: 'stretch',
    marginBottom: Spacing.three,
    padding: Spacing.three,
    borderRadius: 14,
    borderWidth: 1,
  },
  texts: { flex: 1, gap: 2 },
  title: { fontSize: 15, fontWeight: '800' },
  body: { fontSize: 13, lineHeight: 19 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, marginTop: Spacing.two },
  primary: { borderRadius: 10, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  later: { fontSize: 14, fontWeight: '600' },
});
