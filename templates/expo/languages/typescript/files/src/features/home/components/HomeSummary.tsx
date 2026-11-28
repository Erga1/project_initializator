import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../shared/components/Button';
import { theme } from '../../../shared/theme/tokens';
import { formatDate } from '../../../shared/utils/format';
import type { HomeSummary as HomeSummaryData } from '../services/homeService';

interface HomeSummaryProps {
  data: HomeSummaryData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function HomeSummary({ data, loading, error, onRetry }: HomeSummaryProps) {
  if (loading) {
    return <Text style={styles.message}>Loading summary…</Text>;
  }

  if (error || !data) {
    return (
      <View style={styles.card}>
        <Text style={styles.error}>{error ?? 'No summary is available right now.'}</Text>
        <Button label="Try again" variant="secondary" onPress={onRetry} />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={theme.typography.title}>{data.headline}</Text>
      <Text style={styles.message}>{data.message}</Text>
      <Text style={theme.typography.caption}>Updated {formatDate(data.updatedAt)}</Text>
    </View>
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
  message: {
    ...theme.typography.body,
    lineHeight: 22,
  },
  error: {
    color: theme.colors.danger,
    fontSize: 14,
  },
});
