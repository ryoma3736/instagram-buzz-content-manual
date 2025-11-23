'use client';

import React from 'react';
import { TaskPriority } from './types';

interface PriorityBadgeProps {
  priority: TaskPriority;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

const priorityConfig: Record<TaskPriority, { label: string; colors: string; icon: string }> = {
  low: {
    label: 'Low',
    colors: 'bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700',
    icon: 'M19 14l-7 7m0 0l-7-7m7 7V3',
  },
  medium: {
    label: 'Medium',
    colors: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-900/30 dark:text-sky-400 dark:ring-sky-800',
    icon: 'M5 12h14',
  },
  high: {
    label: 'High',
    colors: 'bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:ring-orange-800',
    icon: 'M5 10l7-7m0 0l7 7m-7-7v18',
  },
  critical: {
    label: 'Critical',
    colors: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-900/30 dark:text-red-400 dark:ring-red-800',
    icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
  },
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

const iconSizes = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export function PriorityBadge({
  priority,
  size = 'md',
  showIcon = true,
  className = '',
}: PriorityBadgeProps) {
  const config = priorityConfig[priority];

  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-full ring-1 ring-inset
        ${config.colors}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {showIcon && (
        <svg
          className={`${iconSizes[size]} mr-1 ${priority === 'critical' ? 'animate-pulse' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d={config.icon} />
        </svg>
      )}
      {config.label}
    </span>
  );
}

export default PriorityBadge;
