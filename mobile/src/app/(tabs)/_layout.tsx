// The pages that show the bottom bar
import { Tabs } from 'expo-router/js-tabs';
import { BottomBar } from '@/components/bottom-bar';
import { TopBar } from '@/components/top-bar';
import { generalKind } from '@/data/categories';
import { useSession } from '@/session/session';
import { colors } from '@/theme';

const HOME = { label: 'होम', to: '/' } as const;

export default function TabsLayout() {
  const signedIn = useSession().status === 'signedIn';
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{ sceneStyle: { backgroundColor: colors.white } }}
      tabBar={({ state }) => <BottomBar page={state.routes[state.index].name} />}
    >
      <Tabs.Screen name="index" options={{ title: 'होम', headerShown: false }} />
      <Tabs.Screen name="directory" options={{ title: 'साधु सूची', header: () => <TopBar title="साधु सूची" /> }} />
      {/* Titled with the kind of seva, like the medicine form */}
      <Tabs.Screen
        name="request"
        options={({ route }) => {
          const { title } = generalKind((route.params as { category?: string } | undefined)?.category);
          return { title, header: () => <TopBar title={title} back={{ label: 'वापस', to: '/' }} /> };
        }}
      />
      {/* The person's own pages. Guests can see the rest; these go to login. */}
      <Tabs.Protected guard={signedIn} redirectTo="/login">
        <Tabs.Screen name="my-details" options={{ title: 'मेरी जानकारी', header: () => <TopBar title="मेरी जानकारी" back={HOME} /> }} />
        <Tabs.Screen name="done" options={{ title: 'अनुरोध मिल गया', header: () => <TopBar title="अनुरोध मिल गया" /> }} />
      </Tabs.Protected>
      <Tabs.Screen
        name="request-medicine"
        options={{ title: 'औषधि और स्वास्थ्य', header: () => <TopBar title="औषधि और स्वास्थ्य" back={{ label: 'वापस', to: '/' }} /> }}
      />
      <Tabs.Protected guard={signedIn} redirectTo="/login">
        <Tabs.Screen name="my-requests" options={{ title: 'मेरे अनुरोध', header: () => <TopBar title="मेरे अनुरोध" back={HOME} /> }} />
        <Tabs.Screen name="requests/[id]" options={{ title: 'अनुरोध की स्थिति', header: () => <TopBar title="अनुरोध की स्थिति" back={HOME} /> }} />
      </Tabs.Protected>
      {/* Open to everyone, logged in or not */}
      <Tabs.Screen name="suggestion" options={{ title: 'सुझाव दें', header: () => <TopBar title="सुझाव दें" back={HOME} /> }} />
      {/* Draws its own bar, because the links in it depend on the sadhu */}
      <Tabs.Screen name="sadhu/[id]" options={{ title: 'साधु परिचय', headerShown: false }} />
    </Tabs>
  );
}
