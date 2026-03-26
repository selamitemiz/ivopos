import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import './i18n';
import AppRouter from './router/index.tsx';
import ThemeInjector from './components/seo/ThemeInjector';
import ChatWidget from './components/chat/ChatWidget';

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60 * 1000 } } });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <ThemeInjector />
        <AppRouter />
        <ChatWidget />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
);
