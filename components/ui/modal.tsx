'use client';

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** "side" is a drawer from the left. "center" is a dialog that becomes a bottom sheet on phones. */
  placement?: 'center' | 'side';
  hideTitle?: boolean;
  className?: string;
  children: ReactNode;
}

export default function Modal({ open, onClose, title, placement = 'center', hideTitle, className, children }: ModalProps) {
  const t = useTranslations('Common');
  const side = placement === 'side';
  return (
    <Dialog open={open} onClose={onClose} transition className="relative z-50 transition duration-200 data-closed:opacity-0">
      <DialogBackdrop className="fixed inset-0 bg-black/50" />
      <div className={cn('fixed inset-0 flex', side ? 'justify-start' : 'items-end justify-center sm:items-center sm:p-6')}>
        <DialogPanel
          transition
          className={cn(
            'flex flex-col overflow-hidden bg-background shadow-xl transition duration-200 ease-out',
            side
              ? 'h-full w-[min(20rem,88vw)] data-closed:-translate-x-full'
              : 'max-h-[92dvh] w-full max-w-4xl rounded-t-xl data-closed:translate-y-6 sm:rounded-xl',
            className,
          )}
        >
          <div className={cn('flex shrink-0 items-center justify-between gap-4 py-2 pr-2 pl-5', !hideTitle && 'border-b')}>
            <DialogTitle className={cn('min-w-0 truncate font-semibold', hideTitle && 'sr-only')}>{title}</DialogTitle>
            <button type="button" onClick={onClose} aria-label={t('close')}
              className="ml-auto grid size-11 shrink-0 place-content-center rounded-md hover:bg-muted">
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
