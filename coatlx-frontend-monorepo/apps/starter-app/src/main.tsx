import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { configureAuthAPI } from '@coatlx/auth';
import './index.css';
import App from './App.tsx';

// Initialize the API URL dynamically from project environment variables
configureAuthAPI(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ className: 'text-sm font-semibold tracking-wide' }} />
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
