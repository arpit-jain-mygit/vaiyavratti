// Line icons, drawn on a 24x24 grid
import Svg, { Circle, Path, Rect } from 'react-native-svg';

const SHAPES = {
  home: <><Path d="M3 11l9-8 9 8" /><Path d="M5 10v10h14V10" /></>,
  heart: <Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  person: <><Circle cx="12" cy="8" r="4" /><Path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6" /></>,
  route: <><Circle cx="5" cy="18" r="2" /><Circle cx="19" cy="6" r="2" /><Path d="M7 18h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6" /></>,
  leaf: <><Path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z" /><Path d="M5 19l8-8" /></>,
  book: <><Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" /><Path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></>,
  copy: <><Rect x="9" y="9" width="13" height="13" rx="2" /><Path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  copySmall: <><Rect x="9" y="9" width="11" height="11" rx="2" /><Path d="M5 15V5a2 2 0 0 1 2-2h10" /></>,
  people: <><Circle cx="9" cy="8" r="3.5" /><Path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5" /><Circle cx="17" cy="9" r="2.5" /><Path d="M16 14.5c2.6.1 4.5 1.9 5 4.5" /></>,
  join: <><Circle cx="10" cy="8" r="4" /><Path d="M2.5 20c.6-3.6 3.6-6 7.5-6s6.9 2.4 7.5 6" /><Path d="M19 8v6M16 11h6" /></>,
  phone: <Path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
  map: <><Path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z" /><Circle cx="12" cy="9.5" r="2.5" /></>,
  next: <Path d="M9 6l6 6-6 6" />,
  down: <Path d="M6 9l6 6 6-6" />,
  up: <Path d="M6 15l6-6 6 6" />,
  clear: <Path d="M6 6l12 12M18 6L6 18" />,
  check: <Path d="M5 12l5 5L20 7" />,
  alert: <><Path d="M12 3l10 18H2z" /><Path d="M12 10v5M12 18h.01" /></>,
  message: <><Path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z" /><Path d="M8.5 10.5h7M8.5 13.5h4.5" /></>,
  mail: <><Rect x="3" y="5" width="18" height="14" rx="2" /><Path d="M3 7l9 6 9-6" /></>,
  search: <><Circle cx="11" cy="11" r="7" /><Path d="M20 20l-4-4" /></>,
  clock: <><Circle cx="12" cy="12" r="9" /><Path d="M12 7v5l3 2" /></>,
  list: <><Path d="M9 6h11M9 12h11M9 18h11" /><Path d="M4 6h.01M4 12h.01M4 18h.01" /></>,
};

export type IconName = keyof typeof SHAPES;

export function Icon({ name, color, size = 22, strokeWidth = 2 }: { name: IconName; color: string; size?: number; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {SHAPES[name]}
    </Svg>
  );
}
