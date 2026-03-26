"use client";

import { Header } from "@/components/layout/header";
import { ChatSection } from "./chat-section";
import { ProjectsSection } from "./projects-section";

export const HomeView = () => {
    
    return (
        <div className="flex min-h-screen flex-col bg-background">
            {/* Header */}
            <Header />

            

            {/* Main Content */}
            <main className="flex flex-1 flex-col">
                {/* Chat Section */}
                <ChatSection/>

                {/* Projects History Section */}
                <ProjectsSection/>
            </main>
        </div>
    );
};
