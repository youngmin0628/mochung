"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type ShowToast = (message: string) => void;

const ToastContext = createContext<ShowToast>(() => {});

export function useToast(): ShowToast {
  return useContext(ToastContext);
}

const DURATION_MS = 2000;

/** 화면 하단 중앙, 2초 후 사라짐, 동시에 하나만 표시 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback<ShowToast>((message) => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), message });
    timer.current = window.setTimeout(() => setToast(null), DURATION_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-10 z-50 flex justify-center px-6"
      >
        {toast && (
          <p
            key={toast.id}
            data-toast
            className="toast-in max-w-[340px] bg-ink/90 px-5 py-3 text-center text-sm text-bg"
          >
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}
