import { CheckCircle2, X } from 'lucide-react';

export interface ToastData {
  id: number;
  title: string;
  desc: string;
}

interface ToastProps {
  toast: ToastData | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[120] w-[calc(100vw-2.5rem)] max-w-sm bg-brand-ink text-white rounded-2xl p-4 shadow-xl border border-white/10 flex items-start gap-3 animate-fade-in"
    >
      <div className="w-8 h-8 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center shrink-0 mt-0.5">
        <CheckCircle2 className="w-4 h-4" />
      </div>

      <div className="min-w-0 flex-1">
        <strong className="block font-display font-bold text-sm leading-snug">
          {toast.title}
        </strong>
        <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
          {toast.desc}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar aviso"
        className="text-slate-400 hover:text-white transition p-1 rounded-lg"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}