import { AppProviders } from '@/app/providers';
import { AppRouter } from '@/app/router';
import '@/styles/index.css';

export default function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
