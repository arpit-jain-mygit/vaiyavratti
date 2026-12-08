// A row of small buttons where one is chosen
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { AppText } from './ui';

interface Props<T extends string> {
  label: string;
  options: readonly { key: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

export function Chips<T extends string>({ label, options, value, onChange, disabled = false }: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.row}>
      {options.map((option) => {
        const on = option.key === value;
        return (
          <Pressable
            key={option.key} accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{ checked: on, disabled }} disabled={disabled}
            onPress={() => onChange(option.key)} style={[styles.chip, on && styles.on, disabled && styles.dim]}
          >
            <AppText weight="semibold" style={{ fontSize: 13, color: on ? colors.white : colors.text }}>{option.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: colors.fieldLine, borderRadius: 12, minHeight: 44, paddingHorizontal: 13, justifyContent: 'center', backgroundColor: colors.white },
  on: { borderColor: colors.green, backgroundColor: colors.green },
  dim: { opacity: 0.6 },
});
