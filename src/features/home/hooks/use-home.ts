import { useRouter } from "next/navigation";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/** Hook to start a new chat */
export const useStartChat = () => {
    const queryClient = useQueryClient();
    const router = useRouter();
    const trpc = useTRPC();

    return useMutation(
        trpc.home.startChat.mutationOptions({
            onSuccess: (data) => {
                router.push(`/projects/${data.projectId}`);

                // Invalidate projects list queries to show the new chat
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getMany.queryKey(),
                });

                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getTypeCounts.queryKey(),
                });
                
                queryClient.invalidateQueries({
                    queryKey: trpc.projectsList.getTotalCount.queryKey(),
                });
            },

            onError: (error) => {
                toast.error(error.message || "Failed to start chat. Please try again.");
            }
        })
    );
}