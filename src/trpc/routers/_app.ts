import { z } from 'zod';
import { baseProcedure, createTRPCRouter } from '../init';
import { homeRouter } from '@/features/home/server/routers';
import { projectsRouter } from '@/features/projects-by-id/server/routers';
import { projectsListRouter } from '@/features/projects/server/routers';
import { authRouter } from './auth';
import { userRouter } from './user';

export const appRouter = createTRPCRouter({
  hello: baseProcedure
    .input(
      z.object({
        text: z.string(),
      }),
    )
    .query((opts) => {
      return {
        greeting: `hello ${opts.input.text}`,
      };
    }),
  home: homeRouter,
  projects: projectsRouter,
  projectsList: projectsListRouter,
  auth: authRouter,
  user: userRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
