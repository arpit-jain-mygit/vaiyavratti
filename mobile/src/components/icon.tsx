// Line icons, drawn on a 24x24 grid
import Svg, { Circle, Path, Rect } from 'react-native-svg';

const SHAPES = {
  home: <><Path d="M3 11l9-8 9 8" /><Path d="M5 10v10h14V10" /></>,
  heart: <Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  person: <><Circle cx="12" cy="8" r="4" /><Path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6" /></>,
  route: <><Circle cx="5" cy="18" r="2" /><Circle cx="19" cy="6" r="2" /><Path d="M7 18h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6" /></>,
  leaf: <><Path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" /><Path d="M5 19l8-8" /></>,
  book: <><Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" /><Path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></>,
  copy: <><Rect x="9" y="9" width="11" height="11" rx="2" /><Path d="M5 15V5a2 2 0 0 1 2-2h10" /></>,
  check: <Path d="M4 12l5 5L20 6" />,
};

export type IconName = keyof typeof SHAPES;

export function Icon({ name, color, size = 22 }: { name: IconName; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {SHAPES[name]}
    </Svg>
  );
}
