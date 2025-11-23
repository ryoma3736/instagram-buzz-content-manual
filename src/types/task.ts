/**
 * Task Management Type Definitions
 */

/**
 * Enum representing the current status of a task
 */
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

/**
 * Enum representing the priority level of a task
 */
export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

/**
 * Represents a task in the task management system
 */
export interface Task {
  /** Unique identifier for the task */
  id: string;

  /** Title of the task */
  title: string;

  /** Detailed description of the task */
  description?: string;

  /** Current status of the task */
  status: TaskStatus;

  /** Priority level of the task */
  priority: TaskPriority;

  /** ID of the project this task belongs to */
  projectId: string;

  /** ID of the user assigned to this task */
  assigneeId?: string;

  /** ID of the user who created this task */
  creatorId: string;

  /** Due date for the task */
  dueDate?: Date;

  /** Tags associated with the task */
  tags?: string[];

  /** Timestamp when the task was created */
  createdAt: Date;

  /** Timestamp when the task was last updated */
  updatedAt: Date;
}

/**
 * Input type for creating a new task
 */
export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId: string;
  assigneeId?: string;
  dueDate?: Date;
  tags?: string[];
}

/**
 * Input type for updating an existing task
 */
export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  dueDate?: Date;
  tags?: string[];
}
