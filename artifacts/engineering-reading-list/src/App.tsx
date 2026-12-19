import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { getGetReadingListQueryKey, useGetReadingList } from '@workspace/api-client-react';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';
import type { ReadingListResponse } from '@workspace/api-client-react';

const queryClient = new QueryClient();

function readableDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function LoadingReadingList() {
  return (
    <div className="divide-y divide-border/70" aria-label="Loading recent articles" data-testid="status-loading-articles">
      {Array.from({ length: 5 }, (_, index) => (
        <div className="flex gap-6 py-7 md:gap-10" key={index}>
          <div className="hidden w-20 shrink-0 pt-1 sm:block">
            <div className="skeleton h-3 w-12 rounded" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="skeleton mb-4 h-3 w-28 rounded" />
            <div className="skeleton mb-3 h-6 w-[78%] rounded" />
            <div className="skeleton h-3 w-full max-w-[590px] rounded" />
            <div className="skeleton mt-2 h-3 w-[65%] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Home() {
  const queryClient = useQueryClient();
  const queryKey = getGetReadingListQueryKey();
  const { data, isLoading, isError } = useGetReadingList({
    query: {
      queryKey,
      // GitHub Pages is static hosting: read the pre-generated snapshot
      // instead of calling the Express API.
      queryFn: async ({ signal }) => {
        const response = await fetch(`${import.meta.env.BASE_URL}api/reading-list.json`, { signal });
        if (!response.ok) {
          throw new Error(`Reading list request failed with HTTP ${response.status}`);
        }
        return (await response.json()) as ReadingListResponse;
      },
      staleTime: 0,
      refetchOnMount: 'always',
      refetchOnWindowFocus: true,
    },
  });
  const articles = data?.articles ?? [];

  return (
    <main className="min-h-[100dvh] bg-background py-4 text-foreground sm:py-8">
      <section className="reading-shell">
        {isLoading ? <LoadingReadingList /> : null}

        {isError && articles.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground" role="alert" data-testid="status-reading-list-error">
            Articles are temporarily unavailable.
            <button
              type="button"
              data-testid="button-retry-reading-list"
              onClick={() => queryClient.refetchQueries({ queryKey })}
              className="ml-2 underline underline-offset-4 hover:text-foreground"
            >
              Retry
            </button>
          </div>
        ) : null}

        {!isLoading && !isError && articles.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground" data-testid="status-reading-list-empty">No recent articles.</p>
        ) : null}

        {articles.length > 0 ? (
          <div className="divide-y divide-border/70" data-testid="list-latest-articles">
            {articles.map((article, index) => (
              <article className="article-row py-6 sm:py-7" key={article.url} data-testid={`article-${index}`}>
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <a href={article.sourceUrl} target="_blank" rel="noreferrer" className="font-medium text-primary underline-offset-4 hover:underline" data-testid={`link-source-${index}`}>
                      {article.blogName}
                    </a>
                    <span aria-hidden="true">·</span>
                    <time dateTime={article.publishedAt}>{readableDate(article.publishedAt)}</time>
                  </div>
                  <a href={article.url} target="_blank" rel="noreferrer" className="text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" data-testid={`link-article-${index}`}>
                    <h2 className="text-lg font-semibold leading-snug sm:text-xl">{article.title}</h2>
                  </a>
                  <p className="mt-2 max-w-[760px] text-sm leading-relaxed text-muted-foreground">{article.summary}</p>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </main>
  );
}

function Router() {
  return (
    // Keep a shared shell (sidebar, navbar) outside the boundary so it
    // survives a page crash.
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
