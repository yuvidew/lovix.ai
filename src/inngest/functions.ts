import { inngest } from "@/lib/inngest";
import prisma from "@/lib/db";

// Background job: save AI-generated code to database
// Runs after streaming completes on the client, ensuring reliable persistence with retries.
export const saveGeneratedCode = inngest.createFunction(
  {
    id: "save-generated-code",
    retries: 3,
    triggers: { event: "app/code.save" },
  },
  async ({ event, step }) => {
    const { code, conversationId, projectId, userId } = event.data;

    await step.run("save-to-database", async () => {
      // Verify ownership
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          project: { id: projectId, userId },
        },
      });

      if (!conversation) {
        throw new Error("Conversation not found or not authorized");
      }

      // Save assistant message with code block
      await prisma.message.create({
        data: {
          role: "assistant",
          content: "Here's the generated website based on your request.",
          conversationId,
          codeBlocks: {
            create: {
              language: "html",
              code,
            },
          },
        },
      });

      // Upsert the code file
      await prisma.codeFile.upsert({
        where: {
          projectId_path: {
            projectId,
            path: "index.html",
          },
        },
        create: {
          filename: "index.html",
          path: "index.html",
          content: code,
          language: "html",
          projectId,
        },
        update: {
          content: code,
        },
      });
    });

    return { success: true };
  }
);



