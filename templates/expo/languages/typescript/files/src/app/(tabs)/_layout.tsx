import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { theme } from '../../shared/theme/tokens';

function tabIcon(symbol: string) {
  return ({ color, size }: { color: string; size: number }) => {
    const style = { color, fontSize: size };
    return <Text style={style}>{symbol}</Text>;
  };
}

const screenOptions = {
  tabBarActiveTintColor: theme.colors.primary,
  tabBarInactiveTintColor: theme.colors.muted,
  headerStyle: { backgroundColor: theme.colors.surface },
  headerTintColor: theme.colors.text,
};
const homeOptions = { title: 'Home', tabBarIcon: tabIcon('\u2302') };
const settingsOptions = { title: 'Settings', tabBarIcon: tabIcon('\u2699') };

export default function TabsLayout() {
  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen name="index" options={homeOptions} />
      <Tabs.Screen name="settings" options={settingsOptions} />
    </Tabs>
  );
}
