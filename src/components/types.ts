/**
 * Component-specific types for Task Management UI
 *
 * These types extend the core types from /src/types/ with
 * UI-specific variants and form data types.
 */

// Re-export core types for convenience
export {
  TaskStatus,
  TaskPriority,
  ProjectStatus,
} from '../types/index.js';

export type {
  Task,
  Project,
  CreateTaskInput,
  UpdateTaskInput,
} from '../types/index.js';

/**
 * Form data type for creating/editing tasks in the UI
 */
export interface TaskFormData {
  title: string;
  description?: string;
  status: import('../types/index.js').TaskStatus;
  priority: import('../types/index.js').TaskPriority;
  dueDate?: string;
  projectId: string;
  assigneeId?: string;
  tags?: string[];
}

/**
 * Filter options for task list
 */
export interface TaskFilter {
  status?: import('../types/index.js').TaskStatus[];
  priority?: import('../types/index.js').TaskPriority[];
  projectId?: string;
  search?: string;
}
