'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: 'destructive' | 'default' | 'info' | 'success';
  onConfirm?: () => void | Promise<void>;
  loading?: boolean;
  hideCancel?: boolean;
}

export function ConfirmModal({
  open,
  onOpenChange,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
  onConfirm,
  loading = false,
  hideCancel = false,
}: ConfirmModalProps) {
  const getIcon = () => {
    switch (variant) {
      case 'destructive':
        return <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />;
      case 'info':
        return <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />;
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />;
      default:
        return <AlertCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px] p-6 gap-4">
        <DialogHeader className="gap-2 sm:text-left">
          <div className="flex items-start gap-3">
            {getIcon()}
            <div className="space-y-1">
              <DialogTitle className="text-base font-semibold leading-none tracking-tight text-foreground">
                {title}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground leading-relaxed pt-1">
                {description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          {!hideCancel && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs h-8 px-3 cursor-pointer"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              {cancelText}
            </Button>
          )}
          <Button
            type="button"
            variant={variant === 'destructive' ? 'destructive' : 'default'}
            size="sm"
            className="text-xs h-8 px-3 font-medium cursor-pointer"
            onClick={async () => {
              if (onConfirm) {
                await onConfirm();
              }
              onOpenChange(false);
            }}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
