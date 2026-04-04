import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "@/trpc/init";
import { TRPCError } from "@trpc/server";

export const previewRouter = createTRPCRouter({
    // Get preview HTML for a project (public - no auth required)
    getPreview: baseProcedure
        .input(
            z.object({
                projectId: z.string(),
            })
        )
        .query(async ({ ctx, input }) => {
            // First try to get from codeFile (preferred)
            const codeFile = await ctx.db.codeFile.findFirst({
                where: {
                    projectId: input.projectId,
                    path: "index.html",
                },
                include: {
                    project: {
                        select: {
                            name: true,
                        },
                    },
                },
            });

            // If not found in codeFile, try to get the latest code from codeBlocks
            if (!codeFile) {
                const latestCodeBlock = await ctx.db.codeBlock.findFirst({
                    where: {
                        message: {
                            conversation: {
                                projectId: input.projectId,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: "desc",
                    },
                    include: {
                        message: {
                            include: {
                                conversation: {
                                    include: {
                                        project: {
                                            select: {
                                                name: true,
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                });

                if (latestCodeBlock) {
                    // Return the code from codeBlock
                    const projectName = latestCodeBlock.message.conversation.project.name;
                    let htmlContent = latestCodeBlock.code;
                    const hasTailwind = htmlContent.includes("tailwindcss") || htmlContent.includes("tailwind.css");

                    if (!hasTailwind) {
                        if (htmlContent.includes("</head>")) {
                            htmlContent = htmlContent.replace(
                                "</head>",
                                `<script src="https://cdn.tailwindcss.com"></script>\n</head>`
                            );
                        } else if (htmlContent.includes("<head>")) {
                            htmlContent = htmlContent.replace(
                                "<head>",
                                `<head>\n<script src="https://cdn.tailwindcss.com"></script>`
                            );
                        } else {
                            htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName} - Preview</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
${htmlContent}
</body>
</html>`;
                        }
                    }

                    return {
                        html: htmlContent,
                        projectName,
                    };
                }
            }

            if (!codeFile) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Preview not found",
                });
            }

            // Process HTML content - inject Tailwind if needed
            let htmlContent = codeFile.content;
            const hasTailwind = htmlContent.includes("tailwindcss") || htmlContent.includes("tailwind.css");

            if (!hasTailwind) {
                if (htmlContent.includes("</head>")) {
                    htmlContent = htmlContent.replace(
                        "</head>",
                        `<script src="https://cdn.tailwindcss.com"></script>\n</head>`
                    );
                } else if (htmlContent.includes("<head>")) {
                    htmlContent = htmlContent.replace(
                        "<head>",
                        `<head>\n<script src="https://cdn.tailwindcss.com"></script>`
                    );
                } else {
                    htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${codeFile.project.name} - Preview</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
${htmlContent}
</body>
</html>`;
                }
            }

            return {
                html: htmlContent,
                projectName: codeFile.project.name,
            };
        }),
});
