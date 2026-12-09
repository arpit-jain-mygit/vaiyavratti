// Copies a text and shows a tick for a moment. "small" is the plain icon used inside a line of text.
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { colors } from '@/theme';
import { Icon } from './icon';

export function CopyButton({ text, label, small = false }: { text: string; label: string; small?: boolean }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await Clipboard.setStringAsync(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={copied ? 'कॉपी हुआ' : label} hitSlop={10}
      onPress={() => void copy()} style={small ? styles.small : styles.button}
    >
      <Icon name={copied ? 'check' : small ? 'copySmall' : 'copy'} color={small && !copied ? colors.muted : colors.green} size={small ? 13 : 16} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  small: { padding: 2 },
  button: { borderWidth: 1, borderColor: colors.green, backgroundColor: colors.white, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10 },
});
