import { create } from "zustand";


interface AlertDialogActions {
    isOpen: boolean;
    info: {
        projectId: string;
        projectTitle: string;
    }
    onOpenChange: (open: boolean, info?: { projectId: string; projectTitle: string }) => void;
}

const initialState: AlertDialogActions = {
    isOpen: false,
    info: {
        projectId: "",
        projectTitle: "",
    },
    onOpenChange: () => { },
};

export const useAlertDialog = create<AlertDialogActions>((set) => ({
    ...initialState,
    isOpen: initialState.isOpen,
    onOpenChange: (open, info) =>
        set({ isOpen: open, info: info || { projectId: "", projectTitle: "" } })
    ,
}));
