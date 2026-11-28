import type { ReactNode } from 'react';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <div className="route-group route-group--dashboard">{children}</div>;
}
