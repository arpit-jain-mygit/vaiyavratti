// Small building blocks shared by the screens
import { useId, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps } from 'react-native';
import { colors, fonts } from '@/theme';

export function AppText({ weight = 'regular', style, ...rest }: TextProps & { weight?: keyof typeof fonts }) {
  return <Text {...rest} style={[styles.text, { fontFamily: fonts[weight] }, style]} />;
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  busy?: boolean;
  kind?: 'primary' | 'outline' | 'danger';
}

export function Button({ label, onPress, busy = false, kind = 'primary' }: ButtonProps) {
  const color = kind === 'primary' ? colors.white : kind === 'danger' ? colors.errorText : colors.green;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy, disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        kind === 'primary' ? styles.primary : { borderWidth: 1, borderColor: color },
        (pressed || busy) && styles.dim,
      ]}
    >
      {busy ? <ActivityIndicator color={color} /> : <AppText weight="bold" style={{ color, fontSize: 16 }}>{label}</AppText>}
    </Pressable>
  );
}

export function Field({ label, error, style, ...rest }: TextInputProps & { label: string; error?: string }) {
  const id = useId();
  return (
    <View style={styles.field}>
      <AppText weight="semibold" nativeID={id} style={styles.label}>{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityLabelledBy={id}
        placeholderTextColor={colors.muted}
        {...rest}
        style={[styles.input, error ? styles.inputError : null, style]}
      />
      {error ? <AppText accessibilityRole="alert" style={styles.error}>{error}</AppText> : null}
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
  button: { minHeight: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  primary: { backgroundColor: colors.green },
  dim: { opacity: 0.65 },
  field: { gap: 4 },
  label: { fontSize: 14, color: colors.muted },
  input: {
    borderWidth: 1, borderColor: colors.fieldLine, borderRadius: 12, minHeight: 50, paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 16, fontFamily: fonts.regular, color: colors.text, backgroundColor: colors.white,
  },
  inputError: { borderColor: colors.errorText },
  error: { color: colors.errorText, fontSize: 13 },
  notice: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
});
