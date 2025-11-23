'use client';

import React, { useState, useEffect } from 'react';
import { Task, TaskFormData, TaskStatus, TaskPriority, Project } from './types';
import { ProjectSelector } from './ProjectSelector';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';

interface TaskFormProps {
  task?: Task;
  projects: Project[];
  onSubmit: (data: TaskFormData) => void;
  onCancel?: () => void;
  isLoading?: boolean;
  className?: string;
}

const statuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
const priorities: TaskPriority[] = ['low', 'medium', 'high', 'critical'];

export function TaskForm({
  task,
  projects,
  onSubmit,
  onCancel,
  isLoading = false,
  className = '',
}: TaskFormProps) {
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
    projectId: projects[0]?.id || '',
    assignee: '',
    tags: [],
  });

  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof TaskFormData, string>>>({});

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        projectId: task.projectId,
        assignee: task.assignee || '',
        tags: task.tags || [],
      });
    }
  }, [task]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof TaskFormData, string>> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 200) {
      newErrors.title = 'Title must be less than 200 characters';
    }

    if (!formData.projectId) {
      newErrors.projectId = 'Please select a project';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !formData.tags?.includes(tag)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), tag],
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags?.filter((tag) => tag !== tagToRemove) || [],
    }));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-6 ${className}`}>
      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Task Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          type="text"
          value={formData.title}
          onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
          placeholder="Enter task title..."
          className={`
            w-full px-4 py-3 rounded-xl text-base
            bg-white dark:bg-zinc-800
            border ${errors.title ? 'border-red-500' : 'border-gray-200 dark:border-zinc-700'}
            text-gray-900 dark:text-gray-100
            placeholder-gray-400 dark:placeholder-gray-500
            focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
            transition-all duration-200
          `}
        />
        {errors.title && (
          <p className="mt-1.5 text-sm text-red-500">{errors.title}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Add a description..."
          rows={4}
          className="
            w-full px-4 py-3 rounded-xl text-base
            bg-white dark:bg-zinc-800
            border border-gray-200 dark:border-zinc-700
            text-gray-900 dark:text-gray-100
            placeholder-gray-400 dark:placeholder-gray-500
            focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
            transition-all duration-200 resize-none
          "
        />
      </div>

      {/* Project Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Project <span className="text-red-500">*</span>
        </label>
        <ProjectSelector
          projects={projects}
          selectedProjectId={formData.projectId}
          onSelect={(projectId) => setFormData((prev) => ({ ...prev, projectId }))}
          placeholder="Select a project"
        />
        {errors.projectId && (
          <p className="mt-1.5 text-sm text-red-500">{errors.projectId}</p>
        )}
      </div>

      {/* Status and Priority */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Status
          </label>
          <div className="flex flex-wrap gap-2">
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, status }))}
                className={`
                  transition-all duration-200
                  ${formData.status === status
                    ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-zinc-900'
                    : 'opacity-60 hover:opacity-100'}
                `}
              >
                <StatusBadge status={status} size="md" />
              </button>
            ))}
          </div>
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Priority
          </label>
          <div className="flex flex-wrap gap-2">
            {priorities.map((priority) => (
              <button
                key={priority}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, priority }))}
                className={`
                  transition-all duration-200
                  ${formData.priority === priority
                    ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-zinc-900'
                    : 'opacity-60 hover:opacity-100'}
                `}
              >
                <PriorityBadge priority={priority} size="md" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Due Date and Assignee */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Due Date */}
        <div>
          <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Due Date
          </label>
          <input
            id="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData((prev) => ({ ...prev, dueDate: e.target.value }))}
            className="
              w-full px-4 py-3 rounded-xl text-base
              bg-white dark:bg-zinc-800
              border border-gray-200 dark:border-zinc-700
              text-gray-900 dark:text-gray-100
              focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
              transition-all duration-200
            "
          />
        </div>

        {/* Assignee */}
        <div>
          <label htmlFor="assignee" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Assignee
          </label>
          <input
            id="assignee"
            type="text"
            value={formData.assignee}
            onChange={(e) => setFormData((prev) => ({ ...prev, assignee: e.target.value }))}
            placeholder="Enter assignee name..."
            className="
              w-full px-4 py-3 rounded-xl text-base
              bg-white dark:bg-zinc-800
              border border-gray-200 dark:border-zinc-700
              text-gray-900 dark:text-gray-100
              placeholder-gray-400 dark:placeholder-gray-500
              focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
              transition-all duration-200
            "
          />
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Tags
        </label>
        <div className="flex flex-wrap gap-2 mb-3">
          {formData.tags?.map((tag) => (
            <span
              key={tag}
              className="
                inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-gray-300
                text-sm font-medium
              "
            >
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a tag..."
            className="
              flex-1 px-4 py-2.5 rounded-xl text-sm
              bg-white dark:bg-zinc-800
              border border-gray-200 dark:border-zinc-700
              text-gray-900 dark:text-gray-100
              placeholder-gray-400 dark:placeholder-gray-500
              focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
              transition-all duration-200
            "
          />
          <button
            type="button"
            onClick={handleAddTag}
            disabled={!tagInput.trim()}
            className="
              px-4 py-2.5 rounded-xl text-sm font-medium
              bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-gray-300
              hover:bg-gray-200 dark:hover:bg-zinc-600
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200
            "
          >
            Add
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-zinc-700">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="
              px-6 py-2.5 rounded-xl text-sm font-medium
              text-gray-700 dark:text-gray-300
              hover:bg-gray-100 dark:hover:bg-zinc-700
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200
            "
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isLoading}
          className="
            inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium
            bg-blue-600 text-white
            hover:bg-blue-700
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200
            shadow-lg shadow-blue-600/25
          "
        >
          {isLoading && (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          )}
          {task ? 'Update Task' : 'Create Task'}
        </button>
      </div>
    </form>
  );
}

export default TaskForm;
