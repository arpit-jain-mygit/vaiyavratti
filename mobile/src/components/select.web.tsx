// A dropdown. In the browser this is the browser's own one; select.tsx is the phone version.
import { colors, fonts } from '@/theme';
import type { SelectProps } from './select';

export function Select<T extends string>({ label, options, value, onChange, large = false }: SelectProps<T>) {
  return (
    <select
      aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}
      style={{
        flex: large ? 'none' : 1, minWidth: 0, minHeight: large ? 48 : 44, padding: large ? '0 8px' : undefined, border: `1px solid ${colors.fieldLine}`, borderRadius: 10, backgroundColor: colors.white,
        color: colors.text, fontFamily: fonts.regular, fontSize: large ? 15 : 13,
      }}
    >
      {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
    </select>
  );
}
