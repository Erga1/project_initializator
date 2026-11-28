import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { Button } from '../../shared/components/Button';
import { Screen } from '../../shared/components/Screen';
import { theme } from '../../shared/theme/tokens';

export default function SettingsScreen() {
  const router = useRouter();
  const { session, signOut } = useAuth();

  return (
    <Screen title="Settings" subtitle="Account and app preferences">
      <View style={styles.card}>
        <Text style={styles.heading}>Account</Text>
        {session ? (
          <>
            <Text style={styles.value}>{session.user.email}</Text>
            <Button label="Sign out" variant="secondary" onPress={signOut} />
          </>
        ) : (
          <>
            <Text style={styles.value}>You are browsing as a guest.</Text>
            <Button
              label="Sign in"
              onPress={() => {
                router.replace('/(auth)/login');
              }}
            />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    gap: theme.spacing.sm,
  },
  heading: {
    ...theme.typography.body,
    fontWeight: '600',
  },
  value: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.sm,
  },
});
