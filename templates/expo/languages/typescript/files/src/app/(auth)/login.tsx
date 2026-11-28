import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { AuthForm } from '../../features/auth/components/AuthForm';
import { Screen } from '../../shared/components/Screen';
import { theme } from '../../shared/theme/tokens';

export default function LoginScreen() {
  const router = useRouter();

  return (
    <Screen title="Sign in" subtitle="Use your account to continue." scroll>
      <Text style={styles.hint}>
        This form calls authService. Point EXPO_PUBLIC_API_URL at your backend to go live.
      </Text>
      <AuthForm
        onSuccess={() => {
          router.replace('/(tabs)');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: {
    ...theme.typography.caption,
    lineHeight: 18,
    marginBottom: theme.spacing.sm,
  },
});
