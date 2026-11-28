import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { Button } from '../shared/components/Button';
import { Screen } from '../shared/components/Screen';
import { theme } from '../shared/theme/tokens';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <Screen title="Page not found" subtitle="That route does not exist." scroll>
      <Text style={styles.message}>Use the button below to return home.</Text>
      <Button
        label="Go to home"
        onPress={() => {
          router.replace('/(tabs)');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  message: {
    ...theme.typography.body,
    marginBottom: theme.spacing.md,
  },
});
