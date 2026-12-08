import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface DropdownOption {
  id: string;
  label: string;
  description: string;
  badge?: string;
  badgeClass?: string;
  icon?: React.ComponentType<{ className?: string }>;
  iconClass?: string;
}

interface InteractiveDropdownProps {
  triggerLabel: string;
  triggerSublabel?: string;
  options: DropdownOption[];
  selectedId?: string;
  onSelect: (id: string) => void;
  align?: 'left' | 'right';
  buttonClassName?: string;
  triggerIcon?: React.ComponentType<{ className?: string }>;
  menuHeader?: string;
}

/**
 * Animated, keyboard-aware dropdown menu with rich option cards and smooth transitions.
 */
export const InteractiveDropdown: React.FC<InteractiveDropdownProps> = ({
  triggerLabel,
  triggerSublabel,
  options,
  selectedId,
  onSelect,
  align = 'left',
  buttonClassName = '',
  triggerIcon: TriggerIcon,
  menuHeader,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`group inline-flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200 active:scale-[0.98] sm:text-sm ${
          open
            ? 'border-indigo-400 bg-indigo-50 text-indigo-800 shadow-sm ring-2 ring-indigo-500/20'
            : 'border-indigo-200 bg-white text-slate-700 hover:border-indigo-400 hover:bg-indigo-50/60 hover:text-indigo-800'
        } ${buttonClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {TriggerIcon && <TriggerIcon className="h-3.5 w-3.5 shrink-0 text-indigo-600" />}
          <span className="truncate">{triggerLabel}</span>
          {triggerSublabel && (
            <span className="hidden rounded-md bg-indigo-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-700 sm:inline">
              {triggerSublabel}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-indigo-500 transition-transform duration-200 ${
            open ? 'rotate-180 text-indigo-700' : 'group-hover:translate-y-0.5'
          }`}
        />
      </button>

      <div
        role="listbox"
        className={`absolute z-50 mt-2 w-72 rounded-2xl border border-indigo-200/90 bg-white/95 p-1.5 shadow-[0_20px_48px_-12px_rgba(79,70,229,0.28)] backdrop-blur-xl transition-all duration-200 ease-out sm:w-80 ${
          align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
        } ${
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-1.5 scale-95 opacity-0'
        }`}
      >
        {menuHeader && (
          <div className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-500">
            {menuHeader}
          </div>
        )}

        <div className="space-y-1">
          {options.map((option) => {
            const Icon = option.icon;
            const isSelected = selectedId === option.id;

            return (
              <button
                key={option.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelect(option.id);
                  setOpen(false);
                }}
                className={`flex w-full items-start gap-2.5 rounded-xl p-2.5 text-left transition-all duration-150 ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-50 via-violet-50/70 to-cyan-50/70 ring-1 ring-indigo-300'
                    : 'hover:translate-x-0.5 hover:bg-indigo-50/70'
                }`}
              >
                {Icon && (
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-white shadow-sm ${
                      option.iconClass ?? 'text-indigo-600'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-slate-900">
                      {option.label}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {option.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                            option.badgeClass ?? 'bg-indigo-100 text-indigo-700'
                          }`}
                        >
                          {option.badge}
                        </span>
                      )}
                      {isSelected && <Check className="h-3.5 w-3.5 text-indigo-600" />}
                    </div>
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
