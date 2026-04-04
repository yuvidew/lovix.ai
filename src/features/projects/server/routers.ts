import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/trpc/init';
import { TRPCError } from '@trpc/server';
import { PAGINATION } from '@/lib/config';

const ProjectTypeEnum = z.enum([
    'WebApp',
    'Dashboard',
    'LandingPage',
    'Ecommerce',
    'CMS',
    'Mobile',
    'API',
    'Other',
]);

const SortByEnum = z.enum(['updatedAt', 'createdAt', 'name']);
const SortOrderEnum = z.enum(['asc', 'desc']);

export const projectsListRouter = createTRPCRouter({
    // Get paginated projects with search, filter, and sort
    getMany: protectedProcedure
        .input(z.object({
            search: z.string().optional(),
            type: ProjectTypeEnum.optional(),
            sortBy: SortByEnum.default('updatedAt'),
            sortOrder: SortOrderEnum.default('desc'),
            page: z.number().default(PAGINATION.DEFAULT_PAGE),
            pageSize: z
                .number()
                .min(PAGINATION.MIN_PAGE_SIZE)
                .max(PAGINATION.MAX_PAGE_SIZE)
                .default(PAGINATION.DEFAULT_PAGE_SIZE),
        }))
        .query(async ({ ctx, input }) => {
            const { db, userId } = ctx;
            const { search, type, sortBy, sortOrder, page, pageSize } = input;

            const skip = (page - 1) * pageSize;

            // Build where clause
            const where = {
                userId,
                ...(type && { type }),
                ...(search && {
                    OR: [
                        { name: { contains: search, mode: 'insensitive' as const } },
                        { description: { contains: search, mode: 'insensitive' as const } },
                    ],
                }),
            };

            // Get projects and total count in parallel
            const [projects, totalCount] = await Promise.all([
                db.project.findMany({
                    where,
                    orderBy: { [sortBy]: sortOrder },
                    skip,
                    take: pageSize,
                    include: {
                        conversations: {
                            orderBy: { createdAt: 'desc' },
                            take: 1,
                            include: {
                                messages: {
                                    orderBy: { createdAt: 'desc' },
                                    take: 1,
                                },
                            },
                        },
                    },
                }),
                db.project.count({ where }),
            ]);

            const totalPages = Math.ceil(totalCount / pageSize);

            return {
                projects,
                pagination: {
                    page,
                    pageSize,
                    totalCount,
                    totalPages,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1,
                },
            };
        }),

    // Get project types with counts for filter dropdown
    getTypeCounts: protectedProcedure
        .query(async ({ ctx }) => {
            const { db, userId } = ctx;

            // Use raw count query since groupBy has issues with new Prisma client
            const projects = await db.project.findMany({
                where: { userId },
                select: { type: true },
            });

            // Count types manually
            const typeCountMap = projects.reduce((acc, project) => {
                acc[project.type] = (acc[project.type] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            return Object.entries(typeCountMap).map(([type, count]) => ({
                type,
                count,
            }));
        }),

    // Create a new project
    create: protectedProcedure
        .input(z.object({
            name: z.string().min(1, 'Name is required').max(100),
            description: z.string().max(500).optional(),
            type: ProjectTypeEnum.default('WebApp'),
            icon: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            const { db, userId } = ctx;

            const project = await db.project.create({
                data: {
                    ...input,
                    userId,
                    conversations: {
                        create: {
                            title: input.name,
                        },
                    },
                },
                include: {
                    conversations: true,
                },
            });

            return project;
        }),

    // Update a project
    update: protectedProcedure
        .input(z.object({
            projectId: z.string(),
            name: z.string().min(1).max(100).optional(),
            description: z.string().max(500).optional(),
            type: ProjectTypeEnum.optional(),
            icon: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            const { db, userId } = ctx;
            const { projectId, ...data } = input;

            // Verify ownership
            const existing = await db.project.findFirst({
                where: { id: projectId, userId },
            });

            if (!existing) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Project not found',
                });
            }

            const project = await db.project.update({
                where: { id: projectId },
                data,
            });

            return project;
        }),

    // Delete a project
    delete: protectedProcedure
        .input(z.object({
            projectId: z.string(),
        }))
        .mutation(async ({ ctx, input }) => {
            const { db, userId } = ctx;

            // Verify ownership
            const existing = await db.project.findFirst({
                where: { id: input.projectId, userId },
            });

            if (!existing) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Project not found',
                });
            }

            await db.project.delete({
                where: { id: input.projectId },
            });

            return { success: true };
        }),

    // Duplicate a project
    duplicate: protectedProcedure
        .input(z.object({
            projectId: z.string(),
        }))
        .mutation(async ({ ctx, input }) => {
            const { db, userId } = ctx;

            const original = await db.project.findFirst({
                where: { id: input.projectId, userId },
                include: {
                    codeFiles: true,
                },
            });

            if (!original) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: 'Project not found',
                });
            }

            const project = await db.project.create({
                data: {
                    name: `${original.name} (Copy)`,
                    description: original.description,
                    type: original.type,
                    icon: original.icon,
                    userId,
                    conversations: {
                        create: {
                            title: `${original.name} (Copy)`,
                        },
                    },
                    codeFiles: {
                        create: original.codeFiles.map(file => ({
                            filename: file.filename,
                            path: file.path,
                            content: file.content,
                            language: file.language,
                        })),
                    },
                },
                include: {
                    conversations: true,
                },
            });

            return project;
        }),

    // Get total projects count (for dashboard)
    getTotalCount: protectedProcedure
        .query(async ({ ctx }) => {
            const { db, userId } = ctx;

            const count = await db.project.count({
                where: { userId },
            });

            return { count };
        }),
});
