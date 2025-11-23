'use client';

import React, { useState, useMemo } from 'react';
import { Task, Project, TaskFilter, TaskStatus, TaskPriority } from './types';
import { TaskCard } from './TaskCard';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';

interface TaskListProps {
  tasks: Task[];
  projects: Project[];
  onTaskClick?: (task: Task) => void;
  onTaskDelete?: (taskId: string) => void;
  onCreateTask?: () => void;
  className?: string;
}

const allStatuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
const allPriorities: TaskPriority[] = ['low', 'medium', 'high', 'critical'];

export function TaskList({
  tasks,
  projects,
  onTaskClick,
  onTaskDelete,
  onCreateTask,
  className = '',
}: TaskListProps) {
  const [filter, setFilter] = useState<TaskFilter>({
    status: [],
    priority: [],
    projectId: '',
    search: '',
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Status filter
      if (filter.status && filter.status.length > 0) {
        if (!filter.status.includes(task.status)) return false;
      }

      // Priority filter
      if (filter.priority && filter.priority.length > 0) {
        if (!filter.priority.includes(task.priority)) return false;
      }

      // Project filter
      if (filter.projectId && task.projectId !== filter.projectId) {
        return false;
      }

      // Search filter
      if (filter.search) {
        const searchLower = filter.search.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(searchLower);
        const matchesDescription = task.description?.toLowerCase().includes(searchLower);
        const matchesTags = task.tags?.some((tag) => tag.toLowerCase().includes(searchLower));
        if (!matchesTitle && !matchesDescription && !matchesTags) return false;
      }

      return true;
    });
  }, [tasks, filter]);

  const getProjectById = (projectId: string) => projects.find((p) => p.id === projectId);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filter.status && filter.status.length > 0) count += filter.status.length;
    if (filter.priority && filter.priority.length > 0) count += filter.priority.length;
    if (filter.projectId) count += 1;
    return count;
  }, [filter]);

  const clearFilters = () => {
    setFilter({
      status: [],
      priority: [],
      projectId: '',
      search: filter.search,
    });
  };

  const toggleStatusFilter = (status: TaskStatus) => {
    setFilter((prev) => ({
      ...prev,
      status: prev.status?.includes(status)
        ? prev.status.filter((s) => s !== status)
        : [...(prev.status || []), status],
    }));
  };

  const togglePriorityFilter = (priority: TaskPriority) => {
    setFilter((prev) => ({
      ...prev,
      priority: prev.priority?.includes(priority)
        ? prev.priority.filter((p) => p !== priority)
        : [...(prev.priority || []), priority],
    }));
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Tasks</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {filteredTasks.length} of {tasks.length} tasks
          </p>
        </div>

        {onCreateTask && (
          <button
            type="button"
            onClick={onCreateTask}
            className="
              inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium
              bg-blue-600 text-white
              hover:bg-blue-700
              transition-all duration-200
              shadow-lg shadow-blue-600/25
            "
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Task
          </button>
        )}
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={filter.search || ''}
            onChange={(e) => setFilter((prev) => ({ ...prev, search: e.target.value }))}
            placeholder="Search tasks..."
            className="
              w-full pl-12 pr-4 py-3 rounded-xl text-sm
              bg-white dark:bg-zinc-800
              border border-gray-200 dark:border-zinc-700
              text-gray-900 dark:text-gray-100
              placeholder-gray-400 dark:placeholder-gray-500
              focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
              transition-all duration-200
            "
          />
        </div>

        {/* Filter Toggle */}
        <button
          type="button"
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className={`
            inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium
            border border-gray-200 dark:border-zinc-700
            transition-all duration-200
            ${isFilterOpen
              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
              : 'bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-zinc-700'}
          `}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Filters
          {activeFiltersCount > 0 && (
            <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-blue-600 text-white">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {isFilterOpen && (
        <div className="p-5 rounded-2xl bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 space-y-5">
          {/* Status Filter */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Status
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {allStatuses.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => toggleStatusFilter(status)}
                  className={`
                    transition-all duration-200
                    ${filter.status?.includes(status)
                      ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-zinc-800'
                      : 'opacity-60 hover:opacity-100'}
                  `}
                >
                  <StatusBadge status={status} size="md" />
                </button>
              ))}
            </div>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block">
              Priority
            </label>
            <div className="flex flex-wrap gap-2">
              {allPriorities.map((priority) => (
                <button
                  key={priority}
                  type="button"
                  onClick={() => togglePriorityFilter(priority)}
                  className={`
                    transition-all duration-200
                    ${filter.priority?.includes(priority)
                      ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-zinc-800'
                      : 'opacity-60 hover:opacity-100'}
                  `}
                >
                  <PriorityBadge priority={priority} size="md" />
                </button>
              ))}
            </div>
          </div>

          {/* Project Filter */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block">
              Project
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFilter((prev) => ({ ...prev, projectId: '' }))}
                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium
                  border transition-all duration-200
                  ${!filter.projectId
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                    : 'bg-white dark:bg-zinc-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-zinc-600 hover:bg-gray-50 dark:hover:bg-zinc-600'}
                `}
              >
                All Projects
              </button>
              {projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setFilter((prev) => ({ ...prev, projectId: project.id }))}
                  className={`
                    inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium
                    border transition-all duration-200
                    ${filter.projectId === project.id
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                      : 'bg-white dark:bg-zinc-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-zinc-600 hover:bg-gray-50 dark:hover:bg-zinc-600'}
                  `}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: project.color }}
                  />
                  {project.name}
                </button>
              ))}
            </div>
          </div>

          {/* Clear Filters */}
          {activeFiltersCount > 0 && (
            <div className="pt-3 border-t border-gray-200 dark:border-zinc-700">
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 mb-4 rounded-2xl bg-gray-100 dark:bg-zinc-800 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
            No tasks found
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
            {filter.search || activeFiltersCount > 0
              ? 'Try adjusting your search or filters to find what you are looking for.'
              : 'Get started by creating your first task.'}
          </p>
          {onCreateTask && !filter.search && activeFiltersCount === 0 && (
            <button
              type="button"
              onClick={onCreateTask}
              className="
                mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium
                bg-blue-600 text-white
                hover:bg-blue-700
                transition-all duration-200
              "
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Task
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              project={getProjectById(task.projectId)}
              onClick={onTaskClick}
              onDelete={onTaskDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskList;
