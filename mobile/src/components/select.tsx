// A dropdown: shows the chosen option and opens the list on tap. select.web.tsx is the browser version.
import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { Icon } from './icon';
import { AppText } from './ui';

export interface SelectProps<T extends string> {
  label: string;
  options: readonly { key: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  // Full width and the size of a form field, instead of a small filter
  large?: boolean;
}

export function Select<T extends string>({ label, options, value, onChange, large = false }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const chosen = options.find((o) => o.key === value)?.label ?? '';
  return (
    <>
      <Pressable accessibilityRole="combobox" accessibilityLabel={label} accessibilityValue={{ text: chosen }} onPress={() => setOpen(true)} style={[styles.box, large && styles.large]}>
        <AppText numberOfLines={1} style={[styles.value, large && styles.largeValue]}>{chosen}</AppText>
        <Icon name="down" color={colors.text} size={14} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.page}>
          <Pressable accessibilityRole="button" accessibilityLabel="बंद करें" onPress={() => setOpen(false)} style={styles.shade} />
          <FlatList
            data={options} keyExtractor={(o) => o.key} style={styles.list} initialNumToRender={20}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button" accessibilityLabel={item.label} accessibilityState={{ selected: item.key === value }}
                onPress={() => { onChange(item.key); setOpen(false); }} style={[styles.option, item.key === value && styles.on]}
              >
                <AppText>{item.label}</AppText>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 44, paddingHorizontal: 6,
    borderWidth: 1, borderColor: colors.fieldLine, borderRadius: 10, backgroundColor: colors.white,
  },
  value: { flex: 1, fontSize: 13 },
  large: { flex: 0, minHeight: 48, paddingHorizontal: 12 },
  largeValue: { fontSize: 15 },
  page: { flex: 1, justifyContent: 'center', padding: 40 },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.35)' },
  list: { flexGrow: 0, maxHeight: '70%', backgroundColor: colors.white, borderRadius: 12 },
  option: { minHeight: 48, paddingHorizontal: 16, justifyContent: 'center' },
  on: { backgroundColor: colors.greenSoft },
});
