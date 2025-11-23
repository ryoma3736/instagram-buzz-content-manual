import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { TaskStatus, TaskPriority } from '@/types/task';

/**
 * API Response type for consistent error handling
 */
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * GET /api/tasks
 * Retrieves all tasks with optional filtering and pagination
 *
 * Query Parameters:
 * - status: Filter by task status (TODO, IN_PROGRESS, DONE)
 * - priority: Filter by priority (LOW, MEDIUM, HIGH, URGENT)
 * - projectId: Filter by project ID
 * - assigneeId: Filter by assignee ID
 * - page: Page number for pagination (default: 1)
 * - limit: Number of items per page (default: 20)
 */
export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const status = searchParams.get('status') as TaskStatus | null;
    const priority = searchParams.get('priority') as TaskPriority | null;
    const projectId = searchParams.get('projectId');
    const assigneeId = searchParams.get('assigneeId');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    // Build filter conditions
    const where: {
      status?: TaskStatus;
      priority?: TaskPriority;
      projectId?: string;
      assigneeId?: string;
    } = {};

    if (status && Object.values(TaskStatus).includes(status)) {
      where.status = status;
    }
    if (priority && Object.values(TaskPriority).includes(priority)) {
      where.priority = priority;
    }
    if (projectId) {
      where.projectId = projectId;
    }
    if (assigneeId) {
      where.assigneeId = assigneeId;
    }

    // Fetch tasks with pagination
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          project: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: [
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'desc' },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.task.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        tasks,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch tasks',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/tasks
 * Creates a new task
 *
 * Request Body:
 * - title: string (required) - Task title
 * - description: string (optional) - Task description
 * - status: TaskStatus (optional) - Initial status (default: TODO)
 * - priority: TaskPriority (optional) - Priority level (default: MEDIUM)
 * - projectId: string (optional) - Associated project ID
 * - assigneeId: string (optional) - Assigned user ID
 * - dueDate: string (optional) - Due date in ISO format
 */
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.title || typeof body.title !== 'string' || body.title.trim() === '') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          message: 'Title is required and must be a non-empty string',
        },
        { status: 400 }
      );
    }

    // Validate status if provided
    if (body.status && !Object.values(TaskStatus).includes(body.status)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          message: `Invalid status. Must be one of: ${Object.values(TaskStatus).join(', ')}`,
        },
        { status: 400 }
      );
    }

    // Validate priority if provided
    if (body.priority && !Object.values(TaskPriority).includes(body.priority)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          message: `Invalid priority. Must be one of: ${Object.values(TaskPriority).join(', ')}`,
        },
        { status: 400 }
      );
    }

    // Validate projectId if provided
    if (body.projectId) {
      const project = await prisma.project.findUnique({
        where: { id: body.projectId },
      });
      if (!project) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Project not found',
          },
          { status: 400 }
        );
      }
    }

    // Validate assigneeId if provided
    if (body.assigneeId) {
      const user = await prisma.user.findUnique({
        where: { id: body.assigneeId },
      });
      if (!user) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Assignee not found',
          },
          { status: 400 }
        );
      }
    }

    // Parse dueDate if provided
    let dueDate: Date | undefined;
    if (body.dueDate) {
      dueDate = new Date(body.dueDate);
      if (isNaN(dueDate.getTime())) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Invalid due date format',
          },
          { status: 400 }
        );
      }
    }

    // Create the task
    const task = await prisma.task.create({
      data: {
        title: body.title.trim(),
        description: body.description?.trim() || null,
        status: body.status || 'TODO',
        priority: body.priority || 'MEDIUM',
        projectId: body.projectId || null,
        assigneeId: body.assigneeId || null,
        dueDate: dueDate || null,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: task,
        message: 'Task created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create task',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
