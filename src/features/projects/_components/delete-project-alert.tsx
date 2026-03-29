import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useAlertDialog } from "../hooks/use-alert-dialog";
import { Trash2Icon } from "lucide-react";
import { useDeleteProject } from "../hooks/use-projects";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

export const DeleteProjectAlert = () => {
    const { isOpen, onOpenChange, info } = useAlertDialog();
    const {mutate: onDeleteProject, isPending } = useDeleteProject();

    const handleDelete = () => {
        onDeleteProject({ projectId: info.projectId }, {
            onSuccess: () => {
                onOpenChange(false);

                toast.success("Project deleted successfully");
            },
            onError: () => {
                onOpenChange(false);
                toast.error("Failed to delete project. Please try again.");
            }
        });
    }

    return (
        <AlertDialog open={isOpen} >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure to delete {info.projectTitle}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the project and all its data.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel 
                        disabled={isPending}
                        onClick={() => onOpenChange(false, { projectId: "", projectTitle: "" })}
                    >Cancel</AlertDialogCancel>
                    <AlertDialogAction disabled={isPending} onClick={handleDelete}>
                        {isPending ? (
                            <>
                                <Spinner/>
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2Icon/>
                                Continue
                            </>
                        )}

                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
