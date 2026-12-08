// A text field that offers matching names while the person types. Any other text is accepted too.
import { Image, type ImageSource } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { matching } from '@/data/search';
import { colors } from '@/theme';
import { AppText, Field } from './ui';

interface Props {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  options: { name: string; photo?: ImageSource | number }[];
  showPhotos?: boolean;
  error?: string;
  maxLength: number;
}

export function SuggestField({ label, placeholder, value, onChange, options, showPhotos = false, error, maxLength }: Props) {
  const [open, setOpen] = useState(false);
  const matches = open ? matching(options, value) : [];
  return (
    <View>
      <Field
        label={label} placeholder={placeholder} value={value} error={error} maxLength={maxLength} autoCorrect={false} autoComplete="off"
        onFocus={() => setOpen(true)}
        // A browser moves focus before the tap on a suggestion arrives, so the list waits a moment before closing
        onBlur={() => setTimeout(() => setOpen(false), 250)}
        onSubmitEditing={() => setOpen(false)}
        onChangeText={(text) => { onChange(text); setOpen(true); }}
      />
      {matches.length > 0 ? (
        <View style={styles.list}>
          {matches.map((option) => (
            <Pressable
              key={option.name} accessibilityRole="button" accessibilityLabel={option.name}
              onPress={() => { onChange(option.name); setOpen(false); }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.greenSoft }]}
            >
              {showPhotos ? (
                <View style={styles.photo}>
                  {option.photo ? (
                    <Image source={option.photo} style={styles.photoImage} />
                  ) : (
                    <AppText weight="bold" style={{ color: colors.green }}>{option.name.split(' श्री ')[1]?.[0] ?? ''}</AppText>
                  )}
                </View>
              ) : null}
              <AppText style={styles.name}>{option.name}</AppText>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: 4, borderWidth: 1, borderColor: colors.fieldLine, borderRadius: 12, overflow: 'hidden' },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 12, paddingVertical: 6,
    borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  photo: { width: 38, height: 38, borderRadius: 19, overflow: 'hidden', backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' },
  photoImage: { width: 38, height: 38 },
  name: { flex: 1 },
});
