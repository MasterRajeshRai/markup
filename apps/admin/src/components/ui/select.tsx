'use client';

import * as React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SelectContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled?: boolean;
  itemLabels: Map<string, React.ReactNode>;
}

const SelectContext = React.createContext<SelectContextValue | undefined>(undefined);

function useSelect() {
  const context = React.useContext(SelectContext);
  if (!context) {
    throw new Error('Select compound components must be used within a Select provider');
  }
  return context;
}

function extractLabels(children: React.ReactNode, map: Map<string, React.ReactNode> = new Map()): Map<string, React.ReactNode> {
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const props = child.props as any;
    if (props) {
      if (props.value !== undefined && props.children !== undefined) {
        map.set(String(props.value), props.children);
      }
      if (props.children) {
        extractLabels(props.children, map);
      }
    }
  });
  return map;
}

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Select({
  value: controlledValue,
  defaultValue,
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  className,
  children,
}: SelectProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue || '');
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);

  const isControlledValue = controlledValue !== undefined;
  const isControlledOpen = controlledOpen !== undefined;

  const value = isControlledValue ? controlledValue : uncontrolledValue;
  const open = isControlledOpen ? controlledOpen : uncontrolledOpen;

  const itemLabels = React.useMemo(() => {
    return extractLabels(children);
  }, [children]);

  const handleValueChange = React.useCallback(
    (val: string) => {
      if (!isControlledValue) {
        setUncontrolledValue(val);
      }
      onValueChange?.(val);
    },
    [isControlledValue, onValueChange]
  );

  const setOpen = React.useCallback(
    (newOpen: boolean) => {
      if (!isControlledOpen) {
        setUncontrolledOpen(newOpen);
      }
      onOpenChange?.(newOpen);
    },
    [isControlledOpen, onOpenChange]
  );

  const isTriggerFull = React.useMemo(() => {
    let full = false;
    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child)) {
        const cls = String((child.props as any)?.className || '');
        if (cls.includes('w-full') && !cls.includes('w-[') && !cls.includes('w-auto')) {
          full = true;
        }
      }
    });
    return full;
  }, [children]);

  return (
    <SelectContext.Provider
      value={{
        value,
        onValueChange: handleValueChange,
        open,
        setOpen,
        disabled,
        itemLabels,
      }}
    >
      <div
        className={cn(
          'relative text-left',
          className !== undefined ? className : isTriggerFull ? 'w-full' : 'inline-block shrink-0'
        )}
      >
        {children}
      </div>
    </SelectContext.Provider>
  );
}

export const SelectTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { className?: string; children?: React.ReactNode }
>(({ className, children, ...props }, ref) => {
  const { open, setOpen, disabled } = useSelect();

  return (
    <button
      type="button"
      ref={ref}
      aria-expanded={open}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) setOpen(!open);
      }}
      className={cn(
        'flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-2.5 py-1 text-xs ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-colors',
        className
      )}
      {...props}
    >
      {children}
      <ChevronDown className="h-3.5 w-3.5 opacity-50 shrink-0 ml-1.5 transition-transform duration-200" />
    </button>
  );
});
SelectTrigger.displayName = 'SelectTrigger';

export function SelectValue({
  placeholder = 'Select an option',
  className,
  children,
}: {
  placeholder?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const { value, itemLabels } = useSelect();

  const labelFromMap = value ? itemLabels.get(String(value)) : undefined;
  const displayContent = children ?? (labelFromMap || value || placeholder);

  return (
    <span
      className={cn(
        'block truncate text-left',
        !value && !children && 'text-muted-foreground',
        className
      )}
    >
      {displayContent}
    </span>
  );
}

export const SelectContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { className?: string; align?: 'start' | 'end' | 'center' }
>(({ className, children, align = 'start', ...props }, ref) => {
  const { open, setOpen } = useSelect();
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (contentRef.current && !contentRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div
      ref={contentRef}
      className={cn(
        'absolute z-50 mt-1 min-w-[8rem] max-h-60 w-full overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-black ring-opacity-5 focus:outline-none animate-in fade-in-80 zoom-in-95',
        align === 'end' && 'right-0',
        align === 'start' && 'left-0',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});
SelectContent.displayName = 'SelectContent';

export const SelectItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { value: string; className?: string; disabled?: boolean }
>(({ value: itemValue, className, children, disabled = false, ...props }, ref) => {
  const { value, onValueChange, setOpen } = useSelect();
  const isSelected = value === itemValue;

  return (
    <div
      ref={ref}
      role="option"
      aria-selected={isSelected}
      onClick={(e) => {
        e.stopPropagation();
        if (disabled) return;
        onValueChange?.(itemValue);
        setOpen(false);
      }}
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-7 pr-2 text-xs outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 transition-colors',
        isSelected && 'font-semibold text-accent-foreground bg-accent/40',
        disabled && 'pointer-events-none opacity-50',
        className
      )}
      {...props}
    >
      {isSelected && (
        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
          <Check className="h-3.5 w-3.5 text-primary" />
        </span>
      )}
      <span className="truncate">{children}</span>
    </div>
  );
});
SelectItem.displayName = 'SelectItem';

export function SelectGroup({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('p-1', className)}>{children}</div>;
}

export function SelectLabel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('py-1 px-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider', className)}>
      {children}
    </div>
  );
}

export function SelectSeparator({ className }: { className?: string }) {
  return <div className={cn('-mx-1 my-1 h-px bg-muted', className)} />;
}
