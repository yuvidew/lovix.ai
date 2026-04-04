"use client";

import  { useState, useRef, useEffect, useCallback } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PreviewHeader, type PreviewTab } from "./preview-header";
import { type ScreenSize, getScreenWidth } from "./screen-size-toggle";
import { Copy, Check, FileCode, AppWindowIcon } from "lucide-react";

interface PreviewPanelProps {
    projectId: string;
    projectUrl: string;
    isPublished?: boolean;
    onPublish?: () => void;
    onUnpublish?: () => void;
    generatedCode: string | null;
    isStreaming?: boolean;
    projectName: string;
    isChatOpen: boolean;
    onToggleChat: () => void;
}

export const PreviewPanel = ({
    projectUrl,
    isPublished,
    onPublish,
    onUnpublish,
    generatedCode,
    projectName,
    isChatOpen,
    onToggleChat,
}: PreviewPanelProps) => {
    const [activeTab, setActiveTab] = useState<PreviewTab>("preview");
    const [screenSize, setScreenSize] = useState<ScreenSize>("desktop");
    const [copied, setCopied] = useState(false);

    const handleCopyCode = useCallback(() => {
        if (generatedCode) {
            navigator.clipboard.writeText(generatedCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    }, [generatedCode]);

    const iframeRef = useRef<HTMLIFrameElement>(null);
    const iframeReadyRef = useRef(false);

    // The iframe shell: loads Tailwind once, listens for postMessage to update body
    const iframeShell = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"><\/script>
  <style>
    html, body { margin: 0; padding: 0; min-height: 100%; font-family: system-ui, -apple-system, sans-serif; }
    .preview-loading { display: flex; align-items: center; justify-content: center; height: 100vh; color: #9ca3af; font-size: 14px; }
  </style>
</head>
<body>
  <div class="preview-loading">Waiting for content...</div>
  <script>
    // === NAVIGATION LOCK ===
    // Block ALL attempts to navigate the iframe away from srcDoc

    // 1. Intercept link clicks (capture phase — fires before any other handler)
    document.addEventListener('click', function(e) {
      var link = e.target.closest('a');
      if (!link) return;
      var href = link.getAttribute('href');
      // Allow hash anchors and javascript: (used by client-side routing)
      if (!href || href === '#' || href.startsWith('#') || href.startsWith('javascript:')) {
        return;
      }
      // If the link has data-page, this is client-side routing — allow it
      if (link.hasAttribute('data-page')) {
        return;
      }
      // Block everything else (real URLs, relative paths, etc.)
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    }, true);

    // 2. Intercept form submissions that would navigate
    document.addEventListener('submit', function(e) {
      var form = e.target;
      var action = form.getAttribute('action');
      if (action && action !== '#' && !action.startsWith('javascript:')) {
        e.preventDefault();
      }
    }, true);

    // 3. Override window.open to prevent popup/tab navigation
    window.open = function() { return null; };

    // 4. Block location changes via beforeunload
    // (This catches window.location.href = '...', location.assign(), etc.)
    var __contentLoaded = false;
    window.addEventListener('beforeunload', function(e) {
      if (__contentLoaded) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    window.addEventListener('message', function(e) {
      if (e.data && e.data.type === 'update-body') {
        __contentLoaded = false;
        document.body.innerHTML = e.data.html;
        // Re-run inline scripts after updating body
        var scripts = Array.from(document.body.querySelectorAll('script'));
        scripts.forEach(function(oldScript) {
          var newScript = document.createElement('script');
          if (oldScript.src) {
            newScript.src = oldScript.src;
          } else {
            newScript.textContent = oldScript.textContent;
          }
          oldScript.parentNode.replaceChild(newScript, oldScript);
        });
        __contentLoaded = true;
      }
    });

    // Signal that iframe is ready
    window.parent.postMessage({ type: 'iframe-ready' }, '*');
  <\/script>
</body>
</html>`;

    // Listen for iframe ready signal
    useEffect(() => {
        const handleMessage = (e: MessageEvent) => {
            if (e.data?.type === "iframe-ready") {
                iframeReadyRef.current = true;
                // If we already have code, send it immediately
                if (generatedCode) {
                    iframeRef.current?.contentWindow?.postMessage(
                        { type: "update-body", html: generatedCode },
                        "*"
                    );
                }
            }
        };
        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, [generatedCode]);

    // Send code updates to iframe via postMessage (no reload, no flicker)
    useEffect(() => {
        if (!generatedCode || !iframeReadyRef.current) return;
        iframeRef.current?.contentWindow?.postMessage(
            { type: "update-body", html: generatedCode },
            "*"
        );
    }, [generatedCode]);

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
                projectName={projectName}
                isChatOpen={isChatOpen}
                onToggleChat={onToggleChat}
                hasGeneratedCode={!!generatedCode}
            />

            {/* Content */}
            <div className="flex-1 overflow-hidden ">
                {activeTab === "preview" ? (
                    <div className="flex h-full items-center justify-center p-4">
                        <div
                            className="h-full overflow-hidden rounded-lg border  shadow-lg transition-all duration-300"
                            style={{
                                width: getScreenWidth(screenSize),
                                maxWidth: "100%",
                            }}
                        >
                            <div className="flex h-full flex-col">
                                {/* Preview content */}
                                <div className="flex-1 overflow-hidden ">
                                    {generatedCode ? (
                                        <iframe
                                            ref={iframeRef}
                                            srcDoc={iframeShell}
                                            className="h-full w-full border-0"
                                            title="Preview"
                                            sandbox="allow-scripts allow-same-origin"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-center ">
                                            <div className="flex size-16 items-center justify-center rounded-2xl border-2 border-dashed border-border">
                                                <AppWindowIcon className="size-7 text-muted-foreground" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium">No preview yet</p>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Send a prompt to generate a UI component
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex h-full flex-col">
                        {/* Code header */}
                        <div className="flex items-center justify-between border-b bg-background px-4 py-2">
                            <Tabs value="html">
                                <TabsList className="h-8">
                                    <TabsTrigger value="html" className="gap-1.5 text-xs">
                                        <FileCode className="h-3 w-3" />
                                        index.html
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleCopyCode}
                                className="gap-2"
                                disabled={!generatedCode}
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
                                    {generatedCode || "// No code generated yet. Start chatting to generate a website."}
                                </code>
                            </pre>
                        </ScrollArea>
                    </div>
                )}
            </div>
        </div>
    );
};
