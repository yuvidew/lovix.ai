import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../components/provider/theme-provider";
import { TRPCProvider, TRPCReactProvider } from "@/trpc/client";
import { Toaster } from "@/components/ui/sonner";
import { NuqsAdapter } from "nuqs/adapters/next/app";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Lovix.ai - AI-Powered Website Builder",
  description: "Build stunning websites and web apps with AI. Create todo lists, e-commerce sites, portfolios, landing pages, and more with natural language prompts.",
  keywords: ["AI website builder", "web development", "no-code", "AI assistant", "website generator"],
  authors: [{ name: "Lovix.ai" }],
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "Lovix.ai - AI-Powered Website Builder",
    description: "Build stunning websites and web apps with AI assistance",
    siteName: "Lovix.ai",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
          <TRPCReactProvider>
            <NuqsAdapter>
              {children}
            </NuqsAdapter>
            <Toaster richColors position="top-center" />
          </TRPCReactProvider>
          </ThemeProvider>
      </body>
    </html>
  );
}
