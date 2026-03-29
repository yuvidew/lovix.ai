import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/trpc/init';
import { TRPCError } from '@trpc/server';
import { inngest } from '@/lib/inngest';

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

  // Send a user message to a conversation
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

  // Save AI-generated code after streaming completes (dispatches to Inngest background job)
  saveGeneratedCode: protectedProcedure
    .input(z.object({
      conversationId: z.string(),
      projectId: z.string(),
      code: z.string().min(1, 'Code is required'),
    }))
    .mutation(async ({ ctx, input }) => {
      const { userId } = ctx;

      // Dispatch to Inngest for reliable background save with retries
      await inngest.send({
        name: "app/code.save",
        data: {
          code: input.code,
          conversationId: input.conversationId,
          projectId: input.projectId,
          userId,
        },
      });

      return { conversationId: input.conversationId, status: "saving" };
    }),

  // Get the latest generated code for a project
  getGeneratedCode: protectedProcedure
    .input(z.object({
      projectId: z.string(),
    }))
    .query(async ({ ctx, input }) => {
      const { db, userId } = ctx;
      
      const codeFile = await db.codeFile.findFirst({
        where: {
          projectId: input.projectId,
          path: 'index.html',
          project: {
            userId,
          },
        },
      });

      return codeFile?.content ?? null;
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
