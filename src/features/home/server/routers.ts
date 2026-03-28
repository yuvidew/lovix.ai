
import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/trpc/init';

export const homeRouter = createTRPCRouter({
    // Start a new chat - creates project, conversation, and first message
    startChat: protectedProcedure
        .input(z.object({
            message: z.string().min(1, 'Message is required'),
        }))
        .mutation(async ({ ctx, input }) => {
            const { db, userId } = ctx;

            // Generate project name from the first message (first 50 chars)
            const projectName = input.message.slice(0, 50) + (input.message.length > 50 ? '...' : '');

            // Create project with conversation and first message in a transaction
            const project = await db.project.create({
                data: {
                    name: projectName,
                    userId,
                    conversations: {
                        create: {
                            title: projectName,
                            messages: {
                                create: {
                                    role: 'user',
                                    content: input.message,
                                },
                            },
                        },
                    },
                },
                include: {
                    conversations: {
                        include: {
                            messages: true,
                        },
                    },
                },
            });

            return {
                projectId: project.id,
                conversationId: project.conversations[0].id,
                messageId: project.conversations[0].messages[0].id,
            };
        }),
    
    // Get recent projects for home screen (limit 4)
    getMany: protectedProcedure
        .query(async ({ ctx }) => {
            const { db, userId } = ctx;

            const projects = await db.project.findMany({
                where: { userId },
                orderBy: { updatedAt: 'desc' },
                take: 4,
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
            });

            return projects;
        }),
});