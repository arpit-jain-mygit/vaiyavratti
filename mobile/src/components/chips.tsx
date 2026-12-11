// Small rounded choices used on the admin pages: a row to filter a list, and a row to pick one value
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { AppText } from './ui';

interface Option<K extends string> {
  key: K;
  label: string;
  count?: number;
}

// Filters a list. The chosen one is filled green; each shows how many it holds.
export function FilterChips<K extends string>({ label, options, value, onChange }: { label: string; options: Option<K>[]; value: K; onChange: (key: K) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.row}>
      {options.map(({ key, label: text, count }) => {
        const on = key === value;
        const color = { fontSize: 13, color: on ? colors.white : colors.muted };
        return (
          <Pressable
            key={key} accessibilityRole="radio" accessibilityLabel={count === undefined ? text : `${text} ${count}`} accessibilityState={{ checked: on }}
            hitSlop={3} onPress={() => onChange(key)} style={[styles.filter, on && styles.filterOn]}
          >
            <AppText weight="semibold" style={color}>{text}</AppText>
            {count === undefined ? null : <AppText weight="bold" style={color}>{count}</AppText>}
          </Pressable>
        );
      })}
    </View>
  );
}

// Picks one value, for example the stage of an item. busy dims the row while a change is saved.
export function ChoiceRow<K extends string>({ label, options, value, onChange, busy = false }: { label: string; options: Option<K>[]; value: K | null; onChange: (key: K) => void; busy?: boolean }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.row}>
      {options.map(({ key, label: text }) => {
        const on = key === value;
        return (
          <Pressable
            key={key} accessibilityRole="radio" accessibilityLabel={text} accessibilityState={{ checked: on, disabled: busy }}
            disabled={busy} hitSlop={3} onPress={() => onChange(key)} style={[styles.choice, on && styles.choiceOn, busy && styles.dim]}
          >
            <AppText weight="bold" style={{ fontSize: 12, color: on ? colors.white : colors.green }}>{text}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  filter: {
    flexDirection: 'row', gap: 6, borderWidth: 1, borderColor: colors.cardLine, borderRadius: 99, paddingVertical: 6, paddingHorizontal: 12,
    backgroundColor: colors.white, boxShadow: '0 2px 6px rgba(122,106,79,0.06)',
  },
  filterOn: { backgroundColor: colors.green, borderColor: colors.green },
  choice: { borderWidth: 1, borderColor: colors.green, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10, backgroundColor: colors.white },
  choiceOn: { backgroundColor: colors.green },
  dim: { opacity: 0.6 },
});
