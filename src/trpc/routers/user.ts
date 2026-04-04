import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";

export const userRouter = createTRPCRouter({
    // Get current user's profile
    getProfile: protectedProcedure.query(async ({ ctx }) => {
        const user = await ctx.db.user.findUnique({
            where: { id: ctx.userId },
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                emailVerified: true,
                createdAt: true,
                updatedAt: true,
                _count: {
                    select: {
                        projects: true,
                    },
                },
            },
        });

        if (!user) {
            throw new Error("User not found");
        }

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
            emailVerified: user.emailVerified,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString(),
            projectCount: user._count.projects,
        };
    }),

    // Update current user's profile
    updateProfile: protectedProcedure
        .input(
            z.object({
                name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name is too long").optional(),
                image: z.string().url().optional().nullable(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const updateData: { name?: string; image?: string | null } = {};
            
            if (input.name !== undefined) {
                updateData.name = input.name;
            }
            if (input.image !== undefined) {
                updateData.image = input.image;
            }

            const user = await ctx.db.user.update({
                where: { id: ctx.userId },
                data: updateData,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    emailVerified: true,
                    updatedAt: true,
                },
            });

            return {
                id: user.id,
                name: user.name,
                email: user.email,
                image: user.image,
                emailVerified: user.emailVerified,
                updatedAt: user.updatedAt.toISOString(),
            };
        }),
});
