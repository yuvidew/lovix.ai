"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CreateProjectDialog } from "./create-project-dialog";

export const CreateProjectButton = () => {
    const [dialogOpen, setDialogOpen] = useState(false);

    return (
        <>
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                New Project
            </Button>
            <CreateProjectDialog open={dialogOpen} onOpenChange={setDialogOpen} />
        </>
    );
};
