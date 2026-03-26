"use client";

import React, { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PreviewHeader, type PreviewTab } from "./preview-header";
import { type ScreenSize, getScreenWidth } from "./screen-size-toggle";
import { Copy, Check, FileCode, FileJson, FileType } from "lucide-react";

interface PreviewPanelProps {
    projectId: string;
    projectUrl: string;
    isPublished?: boolean;
    onPublish?: () => void;
    onUnpublish?: () => void;
}

// Sample code for demonstration
const sampleCode = {
    tsx: `import React from 'react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <nav className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">My Website</h1>
        </nav>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <h2 className="text-4xl font-bold mb-4">
          Welcome to My Website
        </h2>
        <p className="text-muted-foreground">
          This is a sample landing page built with AI.
        </p>
      </main>
    </div>
  );
}`,
    css: `.container {
  max-width: 1200px;
  margin: 0 auto;
}

.hero {
  padding: 4rem 0;
  text-align: center;
}

.hero h1 {
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: 1rem;
}`,
    json: `{
  "name": "my-website",
  "version": "1.0.0",
  "dependencies": {
    "react": "^18.0.0",
    "next": "^14.0.0",
    "tailwindcss": "^3.0.0"
  }
}`,
};

type CodeTab = "tsx" | "css" | "json";

export const PreviewPanel = ({
    projectId: _projectId,
    projectUrl,
    isPublished,
    onPublish,
    onUnpublish,
}: PreviewPanelProps) => {
    const [activeTab, setActiveTab] = useState<PreviewTab>("preview");
    const [screenSize, setScreenSize] = useState<ScreenSize>("desktop");
    const [activeCodeTab, setActiveCodeTab] = useState<CodeTab>("tsx");
    const [copied, setCopied] = useState(false);

    const handleCopyCode = () => {
        navigator.clipboard.writeText(sampleCode[activeCodeTab]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex h-full flex-col">
            {/* Header */}
            <PreviewHeader
                activeTab={activeTab}
                onTabChange={setActiveTab}
                screenSize={screenSize}
                onScreenSizeChange={setScreenSize}
                projectUrl={projectUrl}
                isPublished={isPublished}
                onPublish={onPublish}
                onUnpublish={onUnpublish}
            />

            {/* Content */}
            <div className="flex-1 overflow-hidden bg-muted/30">
                {activeTab === "preview" ? (
                    <div className="flex h-full items-center justify-center p-4">
                        <div
                            className="h-full overflow-hidden rounded-lg border bg-white shadow-lg transition-all duration-300"
                            style={{
                                width: getScreenWidth(screenSize),
                                maxWidth: "100%",
                            }}
                        >
                            {/* Preview iframe - in real app, this would load the actual preview */}
                            <div className="flex h-full flex-col">
                                {/* Fake browser chrome */}
                                <div className="flex items-center gap-2 border-b bg-muted/50 px-3 py-2">
                                    <div className="flex gap-1.5">
                                        <div className="h-3 w-3 rounded-full bg-red-500" />
                                        <div className="h-3 w-3 rounded-full bg-yellow-500" />
                                        <div className="h-3 w-3 rounded-full bg-green-500" />
                                    </div>
                                    <div className="flex-1 rounded-md bg-background px-3 py-1 text-xs text-muted-foreground">
                                        {projectUrl}
                                    </div>
                                </div>
                                {/* Preview content */}
                                <div className="flex-1 overflow-auto bg-white p-8">
                                    <div className="space-y-4">
                                        <div className="h-12 w-48 rounded bg-gray-200" />
                                        <div className="h-64 rounded bg-gray-100 p-8">
                                            <div className="h-8 w-3/4 rounded bg-gray-200" />
                                            <div className="mt-4 h-4 w-1/2 rounded bg-gray-200" />
                                            <div className="mt-2 h-4 w-2/3 rounded bg-gray-200" />
                                            <div className="mt-6 h-10 w-32 rounded bg-primary/20" />
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="h-32 rounded bg-gray-100" />
                                            <div className="h-32 rounded bg-gray-100" />
                                            <div className="h-32 rounded bg-gray-100" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex h-full flex-col">
                        {/* Code tabs */}
                        <div className="flex items-center justify-between border-b bg-background px-4 py-2">
                            <Tabs value={activeCodeTab} onValueChange={(v) => setActiveCodeTab(v as CodeTab)}>
                                <TabsList className="h-8">
                                    <TabsTrigger value="tsx" className="gap-1.5 text-xs">
                                        <FileCode className="h-3 w-3" />
                                        page.tsx
                                    </TabsTrigger>
                                    <TabsTrigger value="css" className="gap-1.5 text-xs">
                                        <FileType className="h-3 w-3" />
                                        styles.css
                                    </TabsTrigger>
                                    <TabsTrigger value="json" className="gap-1.5 text-xs">
                                        <FileJson className="h-3 w-3" />
                                        package.json
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleCopyCode}
                                className="gap-2"
                            >
                                {copied ? (
                                    <>
                                        <Check className="h-4 w-4 text-green-500" />
                                        Copied!
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4" />
                                        Copy
                                    </>
                                )}
                            </Button>
                        </div>
                        
                        {/* Code content */}
                        <ScrollArea className="flex-1">
                            <pre className="p-4 text-sm">
                                <code className="text-foreground">
                                    {sampleCode[activeCodeTab]}
                                </code>
                            </pre>
                        </ScrollArea>
                    </div>
                )}
            </div>
        </div>
    );
};
