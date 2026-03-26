import { lazy, Suspense } from 'react';
import { useContent } from '../hooks/useContent';

const HomeThemeA = lazy(() => import('./HomeThemeA'));
const HomeThemeB = lazy(() => import('./HomeThemeB'));

function Spinner() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function Home() {
  const { data } = useContent('homeLayout');
  const activeTheme: string = data?.activeTheme ?? 'A';

  return (
    <Suspense fallback={<Spinner />}>
      {activeTheme === 'B' ? <HomeThemeB /> : <HomeThemeA />}
    </Suspense>
  );
}
