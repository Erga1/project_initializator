import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/tokens';

export interface ScreenProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  scroll?: boolean;
}

export function Screen({ title, subtitle, children, scroll = false }: ScreenProps) {
  const content = (
    <View style={styles.content}>
      <Text style={theme.typography.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      <View style={styles.body}>{children}</View>
    </View>
  );

  if (scroll) {
    return (
      <ScrollView style={styles.root} contentContainerStyle={styles.scrollContent}>
        {content}
      </ScrollView>
    );
  }

  return <View style={styles.root}>{content}</View>;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  subtitle: {
    ...theme.typography.subtitle,
    marginBottom: theme.spacing.md,
  },
  body: {
    gap: theme.spacing.md,
  },
});
