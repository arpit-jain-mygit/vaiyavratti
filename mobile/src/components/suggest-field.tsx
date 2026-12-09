// A text field that opens a list of matching names below it. Any other text is accepted too.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { pickName, textMatches } from '@/data/search';
import { colors } from '@/theme';
import { Avatar } from './avatar';
import { Icon } from './icon';
import { AppText, Field } from './ui';

interface Option {
  name: string;
  // With details the row also shows a photo (or letter) and a second line
  details?: { photo?: number; letter: string; note: string };
}

interface Props {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  listHeight: number;
  error?: string;
  maxLength: number;
  // When the typed text names one of the options, put the option's own spelling in its place
  pickTyped?: boolean;
}

export function SuggestField({ label, placeholder, value, onChange, options, listHeight, error, maxLength, pickTyped = false }: Props) {
  const [open, setOpen] = useState(false);
  const pick = () => {
    const name = pickTyped ? pickName(options.map((o) => o.name), value) : null;
    if (name && name !== value) onChange(name);
  };
  const matches = open ? options.filter((o) => textMatches(o.name, value)) : [];
  return (
    // Above the fields that follow, so the list covers them
    <View style={open && styles.front}>
      <Field
        label={label} hideLabel placeholder={placeholder} value={value} error={error} maxLength={maxLength} autoCorrect={false} autoComplete="off"
        style={styles.input}
        onFocus={() => setOpen(true)}
        // A browser moves focus before the tap on a suggestion arrives, so the list waits a moment before closing
        onBlur={() => { pick(); setTimeout(() => setOpen(false), 250); }}
        onSubmitEditing={() => { pick(); setOpen(false); }}
        onChangeText={(text) => { onChange(text); setOpen(true); }}
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="साफ़ करें" hitSlop={8} onPress={() => onChange('')} style={styles.clear}>
          <Icon name="clear" color={colors.green} size={14} strokeWidth={2.5} />
        </Pressable>
      ) : null}
      {matches.length > 0 ? (
        <ScrollView style={[styles.list, { maxHeight: listHeight }]} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
          {matches.map(({ name, details }) => (
            <Pressable
              key={name} accessibilityRole="button" accessibilityLabel={name}
              onPress={() => { onChange(name); setOpen(false); }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.greenSoft }]}
            >
              {details ? <Avatar letter={details.letter} photo={details.photo} size={40} /> : null}
              <View style={styles.text}>
                <AppText weight={details ? 'semibold' : 'regular'}>{name}</AppText>
                {details ? <AppText style={styles.note}>{details.note}</AppText> : null}
              </View>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  front: { zIndex: 6 },
  input: { paddingRight: 44 },
  clear: {
    position: 'absolute', right: 8, top: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.greenSoft,
    alignItems: 'center', justifyContent: 'center',
  },
  list: {
    position: 'absolute', top: 52, left: 0, right: 0, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.fieldLine,
    borderRadius: 12, boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line },
  text: { flex: 1, gap: 2 },
  note: { fontSize: 12, color: colors.muted },
});
