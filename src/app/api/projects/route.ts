import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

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
 * GET /api/projects
 * Retrieves all projects with optional pagination and task counts
 *
 * Query Parameters:
 * - page: Page number for pagination (default: 1)
 * - limit: Number of items per page (default: 20)
 * - includeTasks: Include tasks in response (default: false)
 * - includeMembers: Include members in response (default: false)
 */
export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const includeTasks = searchParams.get('includeTasks') === 'true';
    const includeMembers = searchParams.get('includeMembers') === 'true';

    // Fetch projects with pagination
    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        include: {
          tasks: includeTasks
            ? {
                select: {
                  id: true,
                  title: true,
                  status: true,
                  priority: true,
                  dueDate: true,
                },
                orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
              }
            : false,
          members: includeMembers
            ? {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  avatarUrl: true,
                },
              }
            : false,
          _count: {
            select: {
              tasks: true,
              members: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.project.count(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        projects,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch projects',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/projects
 * Creates a new project
 *
 * Request Body:
 * - name: string (required) - Project name
 * - description: string (optional) - Project description
 * - color: string (optional) - Project color (hex code, default: #3B82F6)
 * - memberIds: string[] (optional) - Array of user IDs to add as members
 */
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          message: 'Name is required and must be a non-empty string',
        },
        { status: 400 }
      );
    }

    // Validate color format if provided
    if (body.color) {
      const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
      if (!hexColorRegex.test(body.color)) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Color must be a valid hex color code (e.g., #3B82F6)',
          },
          { status: 400 }
        );
      }
    }

    // Validate memberIds if provided
    if (body.memberIds && Array.isArray(body.memberIds) && body.memberIds.length > 0) {
      const users = await prisma.user.findMany({
        where: { id: { in: body.memberIds } },
        select: { id: true },
      });

      if (users.length !== body.memberIds.length) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'One or more member IDs are invalid',
          },
          { status: 400 }
        );
      }
    }

    // Create the project
    const project = await prisma.project.create({
      data: {
        name: body.name.trim(),
        description: body.description?.trim() || null,
        color: body.color || '#3B82F6',
        members:
          body.memberIds && body.memberIds.length > 0
            ? {
                connect: body.memberIds.map((id: string) => ({ id })),
              }
            : undefined,
      },
      include: {
        members: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: {
            tasks: true,
            members: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: project,
        message: 'Project created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create project',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
