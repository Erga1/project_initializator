import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../features/auth/hooks/useAuth';
import { theme } from '../shared/theme/tokens';

const screenOptions = {
  headerStyle: { backgroundColor: theme.colors.surface },
  headerTintColor: theme.colors.text,
  contentStyle: { backgroundColor: theme.colors.background },
};
const hiddenHeader = { headerShown: false };
const notFoundOptions = { title: 'Not found' };

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={screenOptions}>
          <Stack.Screen name="(auth)" options={hiddenHeader} />
          <Stack.Screen name="(tabs)" options={hiddenHeader} />
          <Stack.Screen name="+not-found" options={notFoundOptions} />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
