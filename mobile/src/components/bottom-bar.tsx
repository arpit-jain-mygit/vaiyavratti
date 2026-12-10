// The bar at the bottom of the app. "अनुरोध" and "प्रोफ़ाइल" open small menus instead of a page.
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { isRequestAdmin, type Role } from '@/api/auth';
import { CATEGORIES, requestPathFor } from '@/data/categories';
import { useSession } from '@/session/session';
import { colors } from '@/theme';
import { Icon, type IconName } from './icon';
import { AppText } from './ui';

// "pages" are the screens that light up the tab
const TABS: { label: string; icon: IconName; to: Href; pages: string[] }[] = [
  { label: 'होम', icon: 'home', to: '/', pages: ['index'] },
  { label: 'साधु', icon: 'people', to: '/directory', pages: ['directory', 'sadhu/[id]'] },
];
const REQUEST_PAGES = ['request', 'request-medicine', 'my-requests', 'requests/[id]'];
const INNER_PAGES = ['sadhu/[id]', 'request-medicine', 'my-requests', 'requests/[id]', 'my-details'];

const ROLE_NAMES: Record<Role, string> = {
  platform_admin: 'प्लेटफ़ॉर्म एडमिन',
  sadhu_pratinidhi: 'साधु प्रतिनिधि',
  aushadhi_admin: 'औषधि एडमिन',
};

type MenuName = 'request' | 'profile';

export function BottomBar({ page }: { page: string }) {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const { status, info, refresh } = useSession();
  // Which menu is open, and the page it was opened on, so moving to another page closes it
  const [menu, setMenu] = useState<{ name: MenuName; page: string } | null>(null);
  const openMenu = menu?.page === page ? menu.name : null;
  const close = () => setMenu(null);
  const iconSize = INNER_PAGES.includes(page) ? 18 : 22;

  function toggle(name: MenuName) {
    setMenu(openMenu === name ? null : { name, page });
    // The role is missing when the app was opened without internet
    if (name === 'profile' && openMenu !== name && status === 'signedIn' && !info) void refresh();
  }

  const requestOn = REQUEST_PAGES.includes(page);
  const suggestionOn = page === 'suggestion';
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(8, bottom) }]}>
      {openMenu === 'request' ? <RequestMenu close={close} /> : null}
      {openMenu === 'profile' ? <ProfileMenu close={close} /> : null}
      {TABS.map((tab) => {
        const on = tab.pages.includes(page);
        const color = on ? colors.green : colors.muted;
        return (
          <Pressable
            key={tab.label} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected: on }}
            onPress={() => { close(); router.navigate(tab.to); }} style={styles.tab}
          >
            <Icon name={tab.icon} color={color} size={iconSize} />
            <AppText weight="semibold" style={[styles.label, { color }]}>{tab.label}</AppText>
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="tab" accessibilityLabel="अनुरोध" accessibilityState={{ selected: requestOn, expanded: openMenu === 'request' }}
        onPress={() => toggle('request')} style={styles.tab}
      >
        <Icon name="heart" color={requestOn ? colors.green : colors.muted} size={iconSize} />
        <AppText weight="semibold" style={[styles.label, { color: requestOn ? colors.green : colors.muted }]}>अनुरोध</AppText>
      </Pressable>
      <Pressable
        accessibilityRole="tab" accessibilityLabel="सुझाव" accessibilityState={{ selected: suggestionOn }}
        onPress={() => { close(); router.navigate('/suggestion'); }} style={styles.tab}
      >
        <Icon name="message" color={suggestionOn ? colors.green : colors.muted} size={iconSize} />
        <AppText weight="semibold" style={[styles.label, { color: suggestionOn ? colors.green : colors.muted }]}>सुझाव</AppText>
      </Pressable>
      <Pressable
        accessibilityRole="button" accessibilityLabel="प्रोफ़ाइल मेनू" accessibilityState={{ expanded: openMenu === 'profile' }}
        onPress={() => toggle('profile')} style={styles.tab}
      >
        <Icon name="person" color={colors.muted} size={iconSize} />
        <AppText weight="semibold" style={[styles.label, { color: colors.muted }]}>प्रोफ़ाइल</AppText>
      </Pressable>
    </View>
  );
}

// The four kinds of seva. Each opens its own form, the same as the tiles on the home screen.
function RequestMenu({ close }: { close: () => void }) {
  const router = useRouter();
  return (
    <View style={[styles.menu, styles.requestMenu]}>
      <AppText style={styles.role}>किस प्रकार की वैयावृत्य</AppText>
      {CATEGORIES.map(({ key, title, icon, gradient }) => (
        <Pressable
          key={key} accessibilityRole="button" accessibilityLabel={title}
          onPress={() => { close(); router.navigate(requestPathFor(key)); }} style={[styles.item, styles.kind]}
        >
          <View style={[styles.kindIcon, { backgroundColor: gradient[0] + '22' }]}><Icon name={icon} color={gradient[1]} size={16} /></View>
          <AppText weight="semibold" style={{ color: colors.text }}>{title}</AppText>
        </Pressable>
      ))}
    </View>
  );
}

// The same menu on every page. A guest is offered login and joining.
function ProfileMenu({ close }: { close: () => void }) {
  const router = useRouter();
  const { status, info, signOut } = useSession();
  const role = info?.role ?? null;
  const go = (to: Href) => () => {
    close();
    router.navigate(to);
  };
  if (status !== 'signedIn') {
    return (
      <View style={[styles.menu, styles.profileMenu]}>
        <AppText style={styles.role}>अपने अनुरोध देखने के लिए</AppText>
        <MenuItem label="लॉगिन करें" color={colors.green} onPress={go('/login')} />
        <MenuItem label="अभियान से जुड़ें" color={colors.text} onPress={go('/signup')} />
      </View>
    );
  }
  return (
    <View style={[styles.menu, styles.profileMenu]}>
      {role ? <AppText style={styles.role}>{ROLE_NAMES[role]}</AppText> : null}
      <MenuItem label="मेरे अनुरोध" color={colors.text} onPress={go('/my-requests')} />
      <MenuItem label="मेरी जानकारी" color={colors.text} onPress={go('/my-details')} />
      {isRequestAdmin(role) ? <MenuItem label="औषधि अनुरोध (एडमिन)" color={colors.green} onPress={go('/aushadhi')} /> : null}
      {role === 'platform_admin' ? <MenuItem label="जुड़े हुए लोग (एडमिन)" color={colors.green} onPress={go('/volunteers')} /> : null}
      {role === 'platform_admin' ? <MenuItem label="आए हुए सुझाव (एडमिन)" color={colors.green} onPress={go('/all-suggestions')} /> : null}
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
  // A light green tint and a soft shadow above it, so the bar stands out from the white page
  bar: {
    flexDirection: 'row', backgroundColor: colors.greenSoft, borderTopWidth: 1, borderTopColor: 'rgba(45,90,61,0.18)', zIndex: 5,
    boxShadow: '0 -3px 12px rgba(31,66,48,0.10)',
  },
  tab: { flex: 1, alignItems: 'center', paddingTop: 12, paddingBottom: 4, gap: 2 },
  label: { fontSize: 13 },
  menu: {
    position: 'absolute', bottom: '100%', marginBottom: 8, minWidth: 170, backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.line, borderRadius: 12, boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
  },
  profileMenu: { right: 8 },
  // Above the अनुरोध tab, the third of four
  requestMenu: { right: '12%', minWidth: 210 },
  role: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, fontSize: 12, color: colors.muted, borderBottomWidth: 1, borderBottomColor: colors.line },
  item: { paddingHorizontal: 16, paddingVertical: 12 },
  kind: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  kindIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
});
