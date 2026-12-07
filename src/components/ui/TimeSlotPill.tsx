import { cn } from '@/utils/cn';
import { AlertCircle, X } from 'lucide-react';

interface TimeSlotPillProps {
  label: string;
  spotsLeft?: number;
  maxCapacity?: number;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

/**
 * Departure-time pill. The selected state is a solid dark fill so it reads
 * clearly in sunlight (mobile-first) and keeps a 44px touch target.
 * Shows real-time capacity: "X left" for available slots, "Sold out" for full ones.
 */
export function TimeSlotPill({
  label,
  spotsLeft,
  maxCapacity,
  selected,
  disabled = false,
  onSelect,
}: TimeSlotPillProps) {
  const isSoldOut = typeof spotsLeft === 'number' && spotsLeft <= 0;
  const isLowAvailability = typeof spotsLeft === 'number' && maxCapacity && spotsLeft > 0 && spotsLeft <= Math.min(3, maxCapacity * 0.2);
  const shouldDisable = disabled || isSoldOut;

  return (
    <button
      type="button"
      onClick={() => !shouldDisable && onSelect()}
      disabled={shouldDisable}
      aria-pressed={selected}
      aria-disabled={shouldDisable}
      className={cn(
        'min-h-[44px] rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors',
        'flex flex-col items-center justify-center tabular-nums',
        selected
          ? 'border-brand-ink bg-brand-ink text-brand dark:border-brand dark:bg-brand dark:text-brand-ink'
          : shouldDisable
          ? 'border-neutral-100 bg-neutral-50 text-neutral-300 line-through cursor-not-allowed'
          : 'border-neutral-200 bg-white text-neutral-900 hover:border-neutral-400 dark:hover:border-brand'
      )}
    >
      <span className="flex items-center gap-1">{label}</span>
      {typeof spotsLeft === 'number' && maxCapacity && !shouldDisable && (
        <span
          className={cn(
            'flex items-center gap-1 text-xs font-normal leading-tight',
            selected ? 'text-white/70 dark:text-brand-ink/70' : isLowAvailability ? 'text-amber-600' : 'text-neutral-500'
          )}
        >
          {isLowAvailability && <AlertCircle className="h-3 w-3" aria-hidden="true" />}
          {spotsLeft} left
        </span>
      )}
      {isSoldOut && !selected && (
        <span className="flex items-center gap-1 text-xs font-medium text-red-600">
          <X className="h-3 w-3" aria-hidden="true" />
          Sold out
        </span>
      )}
    </button>
  );
}
