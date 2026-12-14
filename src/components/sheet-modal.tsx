import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useIsWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';

type Props = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

/**
 * Window used for pickers: a bottom sheet on phones, a dialog centered on the screen on wide screens (PC,
 * tablet in landscape). The dimmed backdrop always covers the whole screen and closes the window when tapped.
 */
export function SheetModal({ visible, onClose, children }: Props) {
  const theme = useTheme();
  const { t } = useI18n();
  const wide = useIsWide();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={wide ? 'fade' : 'slide'}
      statusBarTranslucent
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.root, wide ? styles.rootCenter : styles.rootBottom]}>
        <Pressable
          accessibilityLabel={t('common.close')}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, styles.backdrop]}
        />
        <View
          style={[
            styles.panel,
            wide ? styles.panelWide : [styles.panelPhone, { paddingBottom: Spacing.three + insets.bottom }],
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  rootCenter: { alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
  rootBottom: { justifyContent: 'flex-end' },
  backdrop: { backgroundColor: 'rgba(0,0,0,0.6)' },
  panel: {
    width: '100%',
    maxHeight: '85%',
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.three,
  },
  panelPhone: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: Spacing.three,
  },
  panelWide: {
    maxWidth: 520,
    borderRadius: 24,
    padding: Spacing.four,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.45,
    shadowRadius: 48,
    elevation: 24,
  },
});
