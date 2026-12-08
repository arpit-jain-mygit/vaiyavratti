// Bottom tabs
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/icon';
import { colors, fonts } from '@/theme';

const icon = (name: IconName) =>
  function TabIcon({ focused }: { focused: boolean }) {
    return <Icon name={name} color={focused ? colors.green : colors.muted} />;
  };

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.green },
        headerTintColor: colors.white,
        // The padding keeps the marks on the last letter from being cut off
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 30, paddingRight: 4 },
        sceneStyle: { backgroundColor: colors.white },
        // Taller than the default: Hindi labels have marks above and below the line
        tabBarStyle: { height: 66 + bottom, paddingTop: 4 },
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 20, paddingHorizontal: 3 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'होम', headerShown: false, tabBarIcon: icon('home') }} />
      <Tabs.Screen name="directory" options={{ title: 'साधु और साध्वी', tabBarLabel: 'साधु', tabBarIcon: icon('people') }} />
      <Tabs.Screen name="my-requests" options={{ title: 'मेरे अनुरोध', tabBarLabel: 'अनुरोध', tabBarIcon: icon('heart') }} />
      <Tabs.Screen name="join" options={{ title: 'इस अभियान से जुड़ें', tabBarLabel: 'जुड़ें', tabBarIcon: icon('join') }} />
      <Tabs.Screen name="profile" options={{ title: 'प्रोफ़ाइल', tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
