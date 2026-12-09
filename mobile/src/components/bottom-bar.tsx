// The bar at the bottom of the app. "प्रोफ़ाइल" opens a small menu instead of a page.
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isRequestAdmin, type Role } from '@/api/auth';
import { useSession } from '@/session/session';
import { colors } from '@/theme';
import { Icon, type IconName } from './icon';
import { AppText } from './ui';

// "pages" are the screens that light up the tab
const TABS: { label: string; icon: IconName; to: Href; pages: string[] }[] = [
  { label: 'होम', icon: 'home', to: '/', pages: ['index'] },
  { label: 'साधु', icon: 'people', to: '/directory', pages: ['directory', 'sadhu/[id]'] },
  { label: 'अनुरोध', icon: 'heart', to: '/request', pages: ['request', 'request-medicine', 'my-requests', 'requests/[id]'] },
];
const INNER_PAGES = ['sadhu/[id]', 'request-medicine', 'my-requests', 'requests/[id]', 'my-details'];

const ROLE_NAMES: Record<Role, string> = {
  platform_admin: 'प्लेटफ़ॉर्म एडमिन',
  sadhu_pratinidhi: 'साधु प्रतिनिधि',
  aushadhi_admin: 'औषधि एडमिन',
};

export function BottomBar({ page }: { page: string }) {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { info, refresh } = useSession();
  // The page the menu was opened on, so moving to another page closes it
  const [menuPage, setMenuPage] = useState<string | null>(null);
  const open = menuPage === page;
  const iconSize = INNER_PAGES.includes(page) ? 18 : 22;

  function toggleMenu() {
    setMenuPage(open ? null : page);
    // The role is missing when the app was opened without internet
    if (!open && !info) void refresh();
  }

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(8, bottom) }]}>
      {open ? <Menu close={() => setMenuPage(null)} /> : null}
      {TABS.map((tab) => {
        const on = tab.pages.includes(page);
        const color = on ? colors.green : colors.muted;
        return (
          <Pressable
            key={tab.label} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected: on }}
            onPress={() => { setMenuPage(null); router.navigate(tab.to); }} style={styles.tab}
          >
            <Icon name={tab.icon} color={color} size={iconSize} />
            <AppText weight="semibold" style={[styles.label, { color }]}>{tab.label}</AppText>
          </Pressable>
        );
      })}
      <Pressable accessibilityRole="button" accessibilityLabel="प्रोफ़ाइल मेनू" accessibilityState={{ expanded: open }} onPress={toggleMenu} style={styles.tab}>
        <Icon name="person" color={colors.muted} size={iconSize} />
        <AppText weight="semibold" style={[styles.label, { color: colors.muted }]}>प्रोफ़ाइल</AppText>
      </Pressable>
    </View>
  );
}

// The same menu on every page
function Menu({ close }: { close: () => void }) {
  const router = useRouter();
  const { info, signOut } = useSession();
  const role = info?.role ?? null;
  const go = (to: Href) => () => {
    close();
    router.navigate(to);
  };
  return (
    <View style={styles.menu}>
      {role ? <AppText style={styles.role}>{ROLE_NAMES[role]}</AppText> : null}
      <MenuItem label="मेरे अनुरोध" color={colors.text} onPress={go('/my-requests')} />
      <MenuItem label="मेरी जानकारी" color={colors.text} onPress={go('/my-details')} />
      {isRequestAdmin(role) ? <MenuItem label="औषधि अनुरोध (एडमिन)" color={colors.green} onPress={go('/aushadhi')} /> : null}
      {role === 'platform_admin' ? <MenuItem label="जुड़े हुए लोग (एडमिन)" color={colors.green} onPress={go('/volunteers')} /> : null}
      <View style={styles.line}>
        <MenuItem label="लॉग आउट" color={colors.errorText} onPress={() => { close(); void signOut(); }} />
        <MenuItem label="खाता हटाएँ" color={colors.errorText} onPress={go('/delete-account')} />
      </View>
    </View>
  );
}

function MenuItem({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.item}>
      <AppText weight="semibold" style={{ color }}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line, zIndex: 5 },
  tab: { flex: 1, alignItems: 'center', paddingTop: 12, paddingBottom: 4, gap: 2 },
  label: { fontSize: 13 },
  menu: {
    position: 'absolute', bottom: '100%', right: 8, marginBottom: 8, minWidth: 170, backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.line, borderRadius: 12, boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
  },
  role: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, fontSize: 12, color: colors.muted, borderBottomWidth: 1, borderBottomColor: colors.line },
  item: { paddingHorizontal: 16, paddingVertical: 12 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
});
