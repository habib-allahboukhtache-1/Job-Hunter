import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X, RotateCcw } from 'lucide-react';
import { EASE_OUT_EXPO } from '../components/motion';

const ToastContext = createContext({ showToast: () => {} });

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const prefersReducedMotion = useReducedMotion();

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ message, type = 'success', duration = 4500, onUndo, undoLabel = 'Undo' }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type, duration, onUndo, undoLabel }]);
      setTimeout(() => {
        dismissToast(id);
      }, duration);
      return id;
    },
    [dismissToast]
  );

  const iconMap = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-brand-gold shrink-0" />,
  };

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-20 right-4 z-[90] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={prefersReducedMotion ? false : { opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, x: 40, scale: 0.96 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="pointer-events-auto glass-strong rounded-2xl px-4 py-3 shadow-xl overflow-hidden relative"
              role="status"
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold text-theme-primary">
                {iconMap[t.type] || iconMap.info}
                <span className="flex-1 leading-snug">{t.message}</span>
                {t.onUndo && (
                  <button
                    type="button"
                    onClick={() => {
                      t.onUndo();
                      dismissToast(t.id);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-green text-white text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {t.undoLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  aria-label="Dismiss notification"
                  className="p-1 rounded-lg text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {/* Progress bar */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: t.duration / 1000, ease: 'linear' }}
                  style={{ originX: 0 }}
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-brand-green via-brand-gold to-brand-orange"
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
