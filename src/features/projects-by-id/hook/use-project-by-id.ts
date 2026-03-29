import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { toast } from "sonner";


/** Hook to send a user message */
export const useSendMessage = () => {
    const trpc = useTRPC();
    const queryClient = useQueryClient();

    return useMutation(
        trpc.projects.sendMessage.mutationOptions({
            onSuccess: (data) => {
                queryClient.invalidateQueries({ 
                    queryKey: trpc.projects.getMessages.queryKey({ 
                        conversationId: data.conversationId 
                    }) 
                });
            },
            onError: (error) => {
                console.error("Error sending message:", error);
                toast.error("Failed to send message. Please try again.");
            }
        })
    );
};

/** Hook to save generated code via Inngest background job */
export const useSaveGeneratedCode = () => {
    const trpc = useTRPC();
    const queryClient = useQueryClient();

    return useMutation(
        trpc.projects.saveGeneratedCode.mutationOptions({
            onSuccess: (data) => {
                // Inngest saves async, so delay the invalidation to let the DB save complete
                setTimeout(() => {
                    queryClient.invalidateQueries({ 
                        queryKey: trpc.projects.getMessages.queryKey({ 
                            conversationId: data.conversationId 
                        }) 
                    });
                }, 3000);
            },
            onError: (error) => {
                console.error("Error saving generated code:", error);
            }
        })
    );
};

export const useSuspenseProjectById = () => {
    const trpc = useTRPC();
    const {id: projectId} = useParams<{ id: string }>();
    
    return useSuspenseQuery(
        trpc.projects.getById.queryOptions({ projectId })
    )
}