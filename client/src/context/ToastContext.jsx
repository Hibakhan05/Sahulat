import { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);
let nextToastId = 1;

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = 'info') => {
    const id = nextToastId++;
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(
      () => setToasts((current) => current.filter((item) => item.id !== id)),
      4200
    );
  }, []);

  const dismiss = (id) => setToasts((current) => current.filter((item) => item.id !== id));

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[80] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((item) => {
          const Icon = icons[item.type] || Info;
          return (
            <div
              key={item.id}
              role="status"
              className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-ivory shadow-soft"
            >
              <Icon size={18} className={item.type === 'error' ? 'text-danger' : 'text-sage'} />
              <p className="flex-1">{item.message}</p>
              <button onClick={() => dismiss(item.id)} aria-label="Dismiss toast">
                <X size={16} className="text-muted" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
