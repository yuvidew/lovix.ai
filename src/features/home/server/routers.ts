
import { z } from 'zod';
import { generateText } from 'ai';
import { mistral } from '@ai-sdk/mistral';
import { createTRPCRouter, protectedProcedure } from '@/trpc/init';

export const homeRouter = createTRPCRouter({
    // Start a new chat - creates project, conversation, and first message
    startChat: protectedProcedure
        .input(z.object({
            message: z.string().min(1, 'Message is required'),
        }))
        .mutation(async ({ ctx, input }) => {
            const { db, userId } = ctx;

            // Use AI to generate a title and description from the user's prompt
            const { text } = await generateText({
                model: mistral('mistral-small-latest'),
                system: `You generate a short project title and a brief description based on the user's prompt.
Respond ONLY with valid JSON in this exact format, nothing else:
{"title": "short title here", "description": "brief one-line description here"}
The title should be concise (max 60 chars). The description should be a single sentence (max 150 chars).`,
                prompt: input.message,
            });

            let projectName = input.message.slice(0, 50) + (input.message.length > 50 ? '...' : '');
            let projectDescription: string | undefined;

            try {
                const parsed = JSON.parse(text);
                if (parsed.title) projectName = parsed.title.slice(0, 60);
                if (parsed.description) projectDescription = parsed.description.slice(0, 150);
            } catch {
                // Fallback to truncated message if AI response parsing fails
            }

            // Create project with conversation and first message
            const project = await db.project.create({
                data: {
                    name: projectName,
                    description: projectDescription,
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

    // Delete a project
    delete: protectedProcedure
        .input(z.object({
            projectId: z.string(),
        }))
        .mutation(async ({ ctx, input }) => {
            const { db, userId } = ctx;

            // Verify the project belongs to the user
            const project = await db.project.findFirst({
                where: {
                    id: input.projectId,
                    userId,
                },
            });

            if (!project) {
                throw new Error('Project not found');
            }

            // Delete the project (cascades to conversations, messages, codeFiles, codeBlocks)
            await db.project.delete({
                where: { id: input.projectId },
            });

            return { success: true };
        }),
});