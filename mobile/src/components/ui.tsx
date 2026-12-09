// Small building blocks shared by the screens
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { colors, fonts } from '@/theme';

export function AppText({ weight = 'regular', style, ...rest }: TextProps & { weight?: keyof typeof fonts }) {
  return <Text {...rest} style={[styles.text, { fontFamily: fonts[weight] }, style]} />;
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  busy?: boolean;
  // small: a narrow button in the middle, for example "load more"
  kind?: 'primary' | 'outline' | 'danger' | 'small';
  style?: ViewStyle;
}

export function Button({ label, onPress, busy = false, kind = 'primary', style }: ButtonProps) {
  const color = kind === 'primary' ? colors.white : kind === 'danger' ? colors.errorText : colors.green;
  const small = kind === 'small';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy, disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        small ? styles.small : styles.button,
        kind === 'primary' ? styles.primary : { borderWidth: small ? 1 : 2, borderColor: color },
        (pressed || busy) && styles.dim,
        style,
      ]}
    >
      {busy ? <ActivityIndicator color={color} /> : <AppText weight={small ? 'bold' : 'semibold'} style={{ color, fontSize: small ? 14 : 17 }}>{label}</AppText>}
    </Pressable>
  );
}

// hideLabel: the label is only read aloud, and the placeholder tells what to type
export function Field({ label, hideLabel = false, error, style, ...rest }: TextInputProps & { label: string; hideLabel?: boolean; error?: string }) {
  return (
    <View style={styles.field}>
      {hideLabel ? null : <AppText weight="semibold" style={styles.label}>{label}</AppText>}
      <View>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor="#757575"
          {...rest}
          style={[styles.input, error ? styles.inputError : null, style]}
        />
        {error ? <AppText accessibilityRole="alert" style={styles.error}>{error}</AppText> : null}
      </View>
    </View>
  );
}

export function Notice({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'error' }) {
  const isError = tone === 'error';
  return (
    <View accessibilityRole="alert" style={[styles.notice, { backgroundColor: isError ? colors.errorSoft : colors.greenSoft }]}>
      <AppText style={{ color: isError ? colors.errorText : colors.green, fontSize: 14 }}>{children}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  // Devanagari has marks above and below the line, so text needs more line space than Latin
  text: { color: colors.text, fontSize: 15 },
  button: { minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  small: { alignSelf: 'center', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 18, backgroundColor: colors.white },
  primary: { backgroundColor: colors.green },
  dim: { opacity: 0.65 },
  field: { gap: 12 },
  label: { fontSize: 14 },
  input: {
    borderWidth: 1, borderColor: colors.fieldLine, borderRadius: 12, minHeight: 48, paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 15, fontFamily: fonts.regular, color: colors.text, backgroundColor: colors.white,
  },
  inputError: { borderColor: colors.errorText },
  error: { color: colors.errorText, fontSize: 13, marginTop: 4 },
  notice: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
});
