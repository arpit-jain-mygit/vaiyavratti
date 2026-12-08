// Copies a text and shows a tick for a moment
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { colors } from '@/theme';
import { Icon } from './icon';

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await Clipboard.setStringAsync(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={copied ? 'कॉपी हुआ' : label} onPress={() => void copy()} style={styles.button}>
      <Icon name={copied ? 'check' : 'copy'} color={colors.green} size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44, height: 44, borderRadius: 10, borderWidth: 1, borderColor: colors.green, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center',
  },
});
