'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActionBtnProps {
  variant: 'record' | 'alert' | 'share';
  icon: LucideIcon;
  label: string;
  description?: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

export function ActionBtn({ 
  variant, 
  icon: Icon, 
  label, 
  description, 
  onClick, 
  disabled = false,
  className 
}: ActionBtnProps) {
  const variantStyles = {
    record: 'bg-red-500 hover:bg-red-600 shadow-red-500/25',
    alert: 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/25',
    share: 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/25'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex flex-col items-center gap-2 p-4 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        className
      )}
    >
      <Icon className="w-6 h-6 text-white" />
      <div className="text-center">
        <div className="text-sm font-semibold text-white">{label}</div>
        {description && (
          <div className="text-xs text-white/80 mt-1">{description}</div>
        )}
      </div>
    </button>
  );
}
