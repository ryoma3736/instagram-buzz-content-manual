'use client';

import React from 'react';
import { Task, Project } from './types';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';

interface TaskCardProps {
  task: Task;
  project?: Project;
  onClick?: (task: Task) => void;
  onStatusChange?: (taskId: string, status: Task['status']) => void;
  onDelete?: (taskId: string) => void;
  className?: string;
}

function formatDueDate(date: Date): string {
  const now = new Date();
  const dueDate = new Date(date);
  const diffTime = dueDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return `${Math.abs(diffDays)} days overdue`;
  } else if (diffDays === 0) {
    return 'Due today';
  } else if (diffDays === 1) {
    return 'Due tomorrow';
  } else if (diffDays <= 7) {
    return `Due in ${diffDays} days`;
  } else {
    return dueDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: dueDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  }
}

function getDueDateColor(date: Date): string {
  const now = new Date();
  const dueDate = new Date(date);
  const diffTime = dueDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return 'text-red-600 dark:text-red-400';
  } else if (diffDays <= 1) {
    return 'text-orange-600 dark:text-orange-400';
  } else if (diffDays <= 3) {
    return 'text-amber-600 dark:text-amber-400';
  }
  return 'text-gray-500 dark:text-gray-400';
}

export function TaskCard({
  task,
  project,
  onClick,
  onStatusChange,
  onDelete,
  className = '',
}: TaskCardProps) {
  const handleClick = () => {
    onClick?.(task);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.(task);
    }
  };

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`
        group relative p-4 rounded-2xl
        bg-white dark:bg-zinc-800/50
        border border-gray-100 dark:border-zinc-700/50
        shadow-sm hover:shadow-md
        transition-all duration-200
        ${onClick ? 'cursor-pointer hover:border-gray-200 dark:hover:border-zinc-600' : ''}
        ${className}
      `}
    >
      {/* Project indicator bar */}
      {project && (
        <div
          className="absolute top-0 left-4 right-4 h-1 rounded-b-full"
          style={{ backgroundColor: project.color }}
        />
      )}

      <div className="flex flex-col gap-3">
        {/* Header: Title and actions */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="flex-1 text-base font-semibold text-gray-900 dark:text-gray-100 line-clamp-2">
            {task.title}
          </h3>

          {(onStatusChange || onDelete) && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {onDelete && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(task.id);
                  }}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  aria-label="Delete task"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
            {task.description}
          </p>
        )}

        {/* Tags */}
        {task.tags && task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {task.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 text-xs font-medium rounded-md bg-gray-100 dark:bg-zinc-700 text-gray-600 dark:text-gray-300"
              >
                {tag}
              </span>
            ))}
            {task.tags.length > 3 && (
              <span className="px-2 py-0.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                +{task.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer: Badges and metadata */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-gray-100 dark:border-zinc-700/50">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={task.status} size="sm" />
            <PriorityBadge priority={task.priority} size="sm" />
          </div>

          <div className="flex items-center gap-3 text-sm">
            {/* Due date */}
            {task.dueDate && (
              <div className={`flex items-center gap-1.5 ${getDueDateColor(task.dueDate)}`}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span className="text-xs font-medium">{formatDueDate(task.dueDate)}</span>
              </div>
            )}

            {/* Assignee */}
            {task.assignee && (
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xs font-medium text-white">
                  {task.assignee.charAt(0).toUpperCase()}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Project name */}
        {project && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: project.color }}
            />
            {project.name}
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskCard;
