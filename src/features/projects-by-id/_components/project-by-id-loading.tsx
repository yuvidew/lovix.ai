import { Skeleton } from "@/components/ui/skeleton";

export const ProjectByIdLoading = () => {
    return (
        <div className="flex h-screen flex-col overflow-hidden bg-background">
            {/* Top Navigation Bar Skeleton */}
            <header className="flex h-14 shrink-0 items-center justify-between border-b px-4">
                <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-8 w-8 rounded-lg" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                </div>
            </header>

            {/* Main Editor Area Skeleton */}
            <div className="flex flex-1 overflow-hidden">
                {/* Left Panel: Chat Skeleton */}
                <div className="w-80 shrink-0 border-r lg:w-96">
                    <div className="flex h-full flex-col">
                        <div className="border-b px-4 py-3">
                            <Skeleton className="h-5 w-16" />
                            <Skeleton className="mt-1 h-3 w-40" />
                        </div>
                        <div className="flex-1 space-y-4 p-4">
                            <div className="flex flex-row-reverse gap-3">
                                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                                <Skeleton className="h-16 w-3/4 rounded-lg" />
                            </div>
                            <div className="flex gap-3">
                                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                                <Skeleton className="h-24 w-3/4 rounded-lg" />
                            </div>
                        </div>
                        <div className="border-t p-4">
                            <Skeleton className="h-20 w-full rounded-md" />
                        </div>
                    </div>
                </div>

                {/* Right Panel: Preview Skeleton */}
                <div className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex h-14 items-center justify-between border-b px-4">
                        <Skeleton className="h-8 w-48 rounded-md" />
                        <Skeleton className="h-8 w-32 rounded-md" />
                        <Skeleton className="h-8 w-24 rounded-md" />
                    </div>
                    <div className="flex-1  p-4">
                        <div className="mx-auto h-full w-full max-w-4xl overflow-hidden rounded-lg border  shadow-lg">
                            <div className="flex items-center gap-2 border-b  px-3 py-2">
                                <div className="flex gap-1.5">
                                    <Skeleton className="h-3 w-3 rounded-full" />
                                    <Skeleton className="h-3 w-3 rounded-full" />
                                    <Skeleton className="h-3 w-3 rounded-full" />
                                </div>
                                <Skeleton className="h-5 flex-1 rounded-md" />
                            </div>
                            <div className="space-y-4 p-8">
                                <Skeleton className="h-10 w-48" />
                                <Skeleton className="h-64 w-full" />
                                <div className="grid grid-cols-3 gap-4">
                                    <Skeleton className="h-32" />
                                    <Skeleton className="h-32" />
                                    <Skeleton className="h-32" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
