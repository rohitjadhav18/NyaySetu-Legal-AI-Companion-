import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';

export function AppLayout({ pageTitle, children }) {
  return (
    <div className="app-shell grid w-full md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[256px_minmax(0,1fr)]">
      <Sidebar />
      <div className="app-content flex min-h-0 min-w-0 flex-col">
        <Header pageTitle={pageTitle} />
        {children}
      </div>
    </div>
  );
}
