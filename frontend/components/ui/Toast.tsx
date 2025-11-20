import { Toaster } from 'react-hot-toast';

export const ToastViewport = () => (
  <Toaster
    position="top-right"
    toastOptions={{
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        border: '1px solid rgba(148, 163, 184, 0.4)'
      }
    }}
  />
);
