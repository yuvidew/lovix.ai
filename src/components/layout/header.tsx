"use client";

import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Sparkles } from "lucide-react";

interface HeaderProps {
    userName?: string;
    userImage?: string;
    userInitials?: string;
}

export const Header = ({
    userName = "John Doe",
    userImage = "https://github.com/shadcn.png",
    userInitials = "JD",
}: HeaderProps) => {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between ">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                        <Sparkles className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">lovix.ai</span>
                </Link>

                {/* User Section */}
                <div className="flex items-center gap-3">
                    <ThemeToggle />
                    <span className="hidden text-sm font-medium text-muted-foreground sm:block">
                        {userName}
                    </span>
                    <Avatar>
                        <AvatarImage src={userImage} alt={userName} />
                        <AvatarFallback>{userInitials}</AvatarFallback>
                    </Avatar>
                </div>
            </div>
        </header>
    );
};
