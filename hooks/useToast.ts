import React, { useState, useCallback } from 'react';

type ToastType = 'success' | 'warning' | 'error' | 'info';

interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

// FIX: Changed return type to React.ReactElement for compatibility with React.createElement.
interface UseToastReturn {
  showToast: (message: string, type?: ToastType) => void;
  ToastContainer: () => React.ReactElement;
}

export const useToast = (): UseToastReturn => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now();
    setToasts(prevToasts => [...prevToasts, { id, message, type }]);
    setTimeout(() => {
      setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
    }, 4000);
  }, []);

  // FIX: Rewrote ToastContainer using React.createElement to remove JSX syntax from a .ts file.
  // This prevents transpilation errors that cause the browser to receive raw TypeScript/TSX code.
  const ToastContainer = (): React.ReactElement => {
    const styleContent = `
        @keyframes fade-in-out {
          0% { opacity: 0; transform: translateY(-20px); }
          10% { opacity: 1; transform: translateY(0); }
          90% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-20px); }
        }
        .animate-fade-in-out {
          animation: fade-in-out 4s ease-in-out forwards;
        }
      `;

    const toastElements = toasts.map(toast => {
        const baseClasses = 'px-4 py-3 rounded-md shadow-lg text-white text-sm animate-fade-in-out';
        const typeClasses = {
          success: 'bg-green-600',
          warning: 'bg-yellow-600',
          error: 'bg-red-600',
          info: 'bg-blue-600',
        };
        return React.createElement(
          'div',
          { key: toast.id, className: `${baseClasses} ${typeClasses[toast.type]}` },
          toast.message
        );
      });

    const styleElement = React.createElement('style', {
        dangerouslySetInnerHTML: { __html: styleContent }
    });

    return React.createElement(
      'div',
      { className: 'fixed top-5 right-5 z-50 space-y-3' },
      ...toastElements,
      styleElement
    );
  };


  return { showToast, ToastContainer };
};
