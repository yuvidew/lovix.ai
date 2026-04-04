import { NextRequest, NextResponse } from "next/server";
import { appRouter } from "@/trpc/routers/_app";
import { createTRPCContext } from "@/trpc/init";
import { TRPCError } from "@trpc/server";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id: projectId } = await params;

    try {
        // Create tRPC context and caller
        const ctx = await createTRPCContext();
        const caller = appRouter.createCaller(ctx);

        // Fetch preview data via tRPC
        const previewData = await caller.preview.getPreview({ projectId });

        return new NextResponse(previewData.html, {
            status: 200,
            headers: {
                "Content-Type": "text/html; charset=utf-8",
                "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
            },
        });
    } catch (error) {
        console.error("Preview error:", error);

        // Handle tRPC NOT_FOUND error
        if (error instanceof TRPCError && error.code === "NOT_FOUND") {
            return new NextResponse(
                `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Preview Not Found - Lovix AI</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-900 text-white min-h-screen flex items-center justify-center">
    <div class="text-center p-8">
        <h1 class="text-4xl font-bold mb-4">Preview Not Found</h1>
        <p class="text-gray-400 mb-6">This project hasn't been generated yet or doesn't exist.</p>
        <a href="https://lovix.ai" class="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors">
            Go to Lovix AI
        </a>
    </div>
</body>
</html>`,
                {
                    status: 404,
                    headers: {
                        "Content-Type": "text/html; charset=utf-8",
                    },
                }
            );
        }

        return new NextResponse(
            `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Error - Lovix AI</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-900 text-white min-h-screen flex items-center justify-center">
    <div class="text-center p-8">
        <h1 class="text-4xl font-bold mb-4">Something went wrong</h1>
        <p class="text-gray-400 mb-6">We couldn't load this preview. Please try again later.</p>
        <a href="https://lovix.ai" class="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors">
            Go to Lovix AI
        </a>
    </div>
</body>
</html>`,
            {
                status: 500,
                headers: {
                    "Content-Type": "text/html; charset=utf-8",
                },
            }
        );
    }
}
