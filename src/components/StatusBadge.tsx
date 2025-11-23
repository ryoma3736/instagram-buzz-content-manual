'use client';

import React from 'react';
import { TaskStatus } from './types';

interface StatusBadgeProps {
  status: TaskStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const statusConfig: Record<TaskStatus, { label: string; colors: string }> = {
  todo: {
    label: 'To Do',
    colors: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
  },
  in_progress: {
    label: 'In Progress',
    colors: 'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:ring-blue-800',
  },
  review: {
    label: 'Review',
    colors: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:ring-amber-800',
  },
  done: {
    label: 'Done',
    colors: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:ring-emerald-800',
  },
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

export function StatusBadge({ status, size = 'md', className = '' }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-full ring-1 ring-inset
        ${config.colors}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      <span className="relative flex h-1.5 w-1.5 mr-1.5">
        <span
          className={`
            absolute inline-flex h-full w-full rounded-full opacity-75
            ${status === 'in_progress' ? 'animate-ping bg-blue-500' : ''}
            ${status === 'todo' ? 'bg-slate-500' : ''}
            ${status === 'review' ? 'bg-amber-500' : ''}
            ${status === 'done' ? 'bg-emerald-500' : ''}
          `}
        />
        <span
          className={`
            relative inline-flex rounded-full h-1.5 w-1.5
            ${status === 'todo' ? 'bg-slate-500' : ''}
            ${status === 'in_progress' ? 'bg-blue-500' : ''}
            ${status === 'review' ? 'bg-amber-500' : ''}
            ${status === 'done' ? 'bg-emerald-500' : ''}
          `}
        />
      </span>
      {config.label}
    </span>
  );
}

export default StatusBadge;
