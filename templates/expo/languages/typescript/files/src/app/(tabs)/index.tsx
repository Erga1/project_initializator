import { env } from '../../config/env';
import { HomeSummary } from '../../features/home/components/HomeSummary';
import { useHome } from '../../features/home/hooks/useHome';
import { Screen } from '../../shared/components/Screen';

export default function HomeScreen() {
  const { data, loading, error, refetch } = useHome();

  return (
    <Screen title="Home" subtitle={`Welcome to ${env.appName}`}>
      <HomeSummary data={data} loading={loading} error={error} onRetry={refetch} />
    </Screen>
  );
}
