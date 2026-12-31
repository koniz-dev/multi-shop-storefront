import { Toaster } from 'react-hot-toast';

const ToastProvider = () => (
  <Toaster
    position="bottom-center"
    toastOptions={{
      duration: 4000,
      style: {
        background: 'var(--primary)',
        color: 'var(--primary-foreground)',
        fontSize: 14,
        maxWidth: 440,
      },
    }}
  />
);

export default ToastProvider;
