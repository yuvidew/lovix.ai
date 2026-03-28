import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/trpc/init';
import { TRPCError } from '@trpc/server';

export const projectsRouter = createTRPCRouter({
  // Get project by ID with latest conversation
  getById: protectedProcedure
    .input(z.object({
      projectId: z.string(),
    }))
    .query(async ({ ctx, input }) => {
      const { db, userId } = ctx;
      
      const project = await db.project.findFirst({
        where: {
          id: input.projectId,
          userId,
        },
        include: {
          conversations: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      });

      if (!project) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Project not found',
        });
      }

      return project;
    }),

  // Get messages for a conversation
  getMessages: protectedProcedure
    .input(z.object({
      conversationId: z.string(),
    }))
    .query(async ({ ctx, input }) => {
      const { db, userId } = ctx;
      
      // Verify the conversation belongs to user's project
      const conversation = await db.conversation.findFirst({
        where: {
          id: input.conversationId,
          project: {
            userId,
          },
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
            include: {
              codeBlocks: true,
            },
          },
        },
      });

      if (!conversation) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Conversation not found',
        });
      }

      return conversation.messages;
    }),

  // Send a message to a conversation
  sendMessage: protectedProcedure
    .input(z.object({
      conversationId: z.string(),
      content: z.string().min(1, 'Message is required'),
    }))
    .mutation(async ({ ctx, input }) => {
      const { db, userId } = ctx;
      
      // Verify the conversation belongs to user's project
      const conversation = await db.conversation.findFirst({
        where: {
          id: input.conversationId,
          project: {
            userId,
          },
        },
      });

      if (!conversation) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Conversation not found',
        });
      }

      // Create the user message
      const message = await db.message.create({
        data: {
          role: 'user',
          content: input.content,
          conversationId: input.conversationId,
        },
      });

      return message;
    }),

  // Add assistant message (for AI responses)
  addAssistantMessage: protectedProcedure
    .input(z.object({
      conversationId: z.string(),
      content: z.string().min(1, 'Message is required'),
      codeBlocks: z.array(z.object({
        language: z.string().optional(),
        code: z.string(),
      })).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { db, userId } = ctx;
      
      // Verify the conversation belongs to user's project
      const conversation = await db.conversation.findFirst({
        where: {
          id: input.conversationId,
          project: {
            userId,
          },
        },
      });

      if (!conversation) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Conversation not found',
        });
      }

      // Create the assistant message with optional code blocks
      const message = await db.message.create({
        data: {
          role: 'assistant',
          content: input.content,
          conversationId: input.conversationId,
          codeBlocks: input.codeBlocks ? {
            create: input.codeBlocks.map(block => ({
              language: block.language,
              code: block.code,
            })),
          } : undefined,
        },
        include: {
          codeBlocks: true,
        },
      });

      return message;
    }),

  // Get all user's projects
  list: protectedProcedure
    .query(async ({ ctx }) => {
      const { db, userId } = ctx;
      
      const projects = await db.project.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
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
