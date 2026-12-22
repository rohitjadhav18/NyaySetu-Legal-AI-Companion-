import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import useStore from '@/store/useStore';

export function SettingsPage() {
  const { preferredLanguage, setPreferredLanguage } = useStore();
  return (
    <AppLayout pageTitle="Settings">
        <main className="p-6">
          <section className="max-w-xl rounded-xl border bg-card p-6 space-y-4">
            <h2 className="text-xl font-semibold">Preferred language</h2>
            <p className="text-sm text-muted-foreground">Choose the language for AI replies and document analysis. Your choice is saved on this device.</p>
            <div className="flex flex-wrap gap-2">
              {[['en', 'English'], ['hi', 'हिन्दी (Hindi)'], ['mr', 'मराठी (Marathi)']].map(([code, label]) => (
                <Button key={code} variant={preferredLanguage === code ? 'default' : 'outline'}
                  aria-pressed={preferredLanguage === code} onClick={() => setPreferredLanguage(code)}>{label}</Button>
              ))}
            </div>
            <p role="status" className="text-sm text-muted-foreground">Preferences save automatically.</p>
          </section>
        </main>
    </AppLayout>
  );
}
