/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, Sparkles, X } from 'lucide-react';
import { Toast } from '../types';

interface NotificationToastProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

export default function NotificationToast({ toasts, onRemove }: NotificationToastProps) {
  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-[320px] flex flex-col space-y-2 pointer-events-none px-4">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void; key?: string }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const config = {
    success: {
      bg: 'bg-[#0a1c17]/95 border-emerald-500/30 text-emerald-400',
      icon: CheckCircle2,
      glow: 'shadow-[0_0_15px_rgba(16,185,129,0.25)]',
    },
    info: {
      bg: 'bg-[#0f172a]/95 border-cyan-500/30 text-cyan-400',
      icon: Info,
      glow: 'shadow-[0_0_15px_rgba(6,182,212,0.25)]',
    },
    warning: {
      bg: 'bg-[#1c0f12]/95 border-rose-500/30 text-rose-400',
      icon: AlertCircle,
      glow: 'shadow-[0_0_15px_rgba(244,63,94,0.25)]',
    },
    coins: {
      bg: 'bg-[#1a140c]/95 border-amber-500/30 text-amber-400',
      icon: Sparkles,
      glow: 'shadow-[0_0_15px_rgba(245,158,11,0.25)]',
    },
  }[toast.type];

  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      className={`pointer-events-auto flex items-center justify-between p-3 rounded-2xl border ${config.bg} ${config.glow} backdrop-blur-xl`}
    >
      <div className="flex items-center space-x-2.5 min-w-0 flex-1">
        <Icon size={14} className="shrink-0 animate-bounce" />
        <span className="text-[11px] font-sans font-semibold tracking-wide truncate">
          {toast.message}
        </span>
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className="text-gray-400 hover:text-white ml-2 shrink-0 cursor-pointer"
      >
        <X size={12} />
      </button>
    </motion.div>
  );
}
