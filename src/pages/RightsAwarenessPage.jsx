import { AppLayout } from '@/components/AppLayout';
import { useState, useEffect } from "react";
import api, { apiError } from "@/lib/api";
import { Shield, BookOpen } from "lucide-react";

export function RightsAwarenessPage() {
  const [articles, setArticles] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch constitutional articles from the backend
    api.get("/legal/constitution")
      .then((res) => {
        setArticles(res.data);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(apiError(err, "Unable to load constitutional articles."));
        setIsLoading(false);
      });
  }, []);

  return (
    <AppLayout pageTitle="Rights Awareness">
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 mb-8">
              <Shield className="h-8 w-8 text-primary" />
              <h2 className="text-2xl font-semibold">Know Your Rights</h2>
            </div>

            {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
            {isLoading ? (
              <div className="flex justify-center py-20">
                <p className="animate-pulse">Loading Constitution Articles...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {articles.map((article) => (
                  <div key={article._id} className="bg-card p-5 sm:p-6 rounded-xl border">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {article.part}
                        </span>
                        <h3 className="text-lg font-semibold leading-snug mt-2">
                          {article.articleNumber}: {article.title}
                        </h3>
                      </div>
                      <BookOpen className="h-5 w-5 shrink-0 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground text-base leading-relaxed">
                      {article.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
    </AppLayout>
  );
}