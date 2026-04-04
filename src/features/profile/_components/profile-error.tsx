"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, RefreshCw } from "lucide-react";
import { FallbackProps } from "react-error-boundary";

export function ProfileError({ error, resetErrorBoundary }: FallbackProps) {
    const errorMessage = error instanceof Error 
        ? error.message 
        : "Something went wrong while loading your profile. Please try again.";

    return (
        <div className="container mx-auto max-w-4xl py-8 px-4">
            <Card className="border-destructive/50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-destructive">
                        <AlertCircle className="h-5 w-5" />
                        Error Loading Profile
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-muted-foreground">
                        {errorMessage}
                    </p>
                    <Button onClick={resetErrorBoundary} variant="outline">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Try Again
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
