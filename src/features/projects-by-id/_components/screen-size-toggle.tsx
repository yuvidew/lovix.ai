"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Monitor, Tablet, Smartphone } from "lucide-react";

export type ScreenSize = "desktop" | "tablet" | "mobile";

interface ScreenSizeToggleProps {
    value: ScreenSize;
    onChange: (size: ScreenSize) => void;
}

const screenSizes: { value: ScreenSize; icon: typeof Monitor; label: string; width: string }[] = [
    { value: "desktop", icon: Monitor, label: "Desktop", width: "100%" },
    { value: "tablet", icon: Tablet, label: "Tablet", width: "768px" },
    { value: "mobile", icon: Smartphone, label: "Mobile", width: "375px" },
];

export const ScreenSizeToggle = ({ value, onChange }: ScreenSizeToggleProps) => {
    return (
        <TooltipProvider>
            <div className="flex items-center rounded-lg border bg-muted/50 p-1">
                {screenSizes.map((size) => (
                    <Tooltip key={size.value}>
                        <TooltipTrigger asChild>
                            <Button
                                variant={value === size.value ? "secondary" : "ghost"}
                                size="icon-xs"
                                onClick={() => onChange(size.value)}
                                className="h-7 w-7"
                            >
                                <size.icon className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{size.label} ({size.width})</p>
                        </TooltipContent>
                    </Tooltip>
                ))}
            </div>
        </TooltipProvider>
    );
};

export const getScreenWidth = (size: ScreenSize): string => {
    switch (size) {
        case "desktop":
            return "100%";
        case "tablet":
            return "768px";
        case "mobile":
            return "375px";
        default:
            return "100%";
    }
};
