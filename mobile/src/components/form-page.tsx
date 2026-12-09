// A page with a form: it scrolls, stays above the keyboard, and lets the last button sit at the bottom
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BAR_HEIGHT = 52;

export function FormPage({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { top } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={top + BAR_HEIGHT}>
      <ScrollView contentContainerStyle={[styles.body, style]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { flexGrow: 1, padding: 16, gap: 12 },
});
