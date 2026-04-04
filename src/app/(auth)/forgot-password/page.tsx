"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { GalleryVerticalEnd, Loader2, ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const forgotPasswordSchema = z.object({
    email: z
        .string()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();
    const trpc = useTRPC();

    const forgotPasswordMutation = useMutation(
        trpc.auth.forgotPassword.mutationOptions()
    );

    const form = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (data: ForgotPasswordFormData) => {
        setIsSubmitting(true);
        try {
            await forgotPasswordMutation.mutateAsync({ email: data.email });

            toast.success("Verification code sent to your email!");
            // Store email in sessionStorage for the next steps
            sessionStorage.setItem("resetEmail", data.email);
            router.push("/verify-otp");
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to send verification code";
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <div className="flex flex-col items-center gap-2 text-center">
                        <Link
                            href="/"
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            <div className="flex size-8 items-center justify-center rounded-md">
                                <GalleryVerticalEnd className="size-6" />
                            </div>
                            <span className="sr-only">Lovix AI</span>
                        </Link>
                        <h1 className="text-xl font-bold">Forgot Password</h1>
                        <p className="text-sm text-muted-foreground">
                            Enter your email address and we&apos;ll send you a verification code to reset your password.
                        </p>
                    </div>

                    <div className="flex items-center justify-center gap-2 p-4 bg-muted/50 rounded-lg">
                        <Mail className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                            A 6-digit code will be sent to your email
                        </span>
                    </div>

                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                    <Input
                                        type="email"
                                        placeholder="m@example.com"
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Sending code...
                            </>
                        ) : (
                            "Send Verification Code"
                        )}
                    </Button>

                    <div className="text-center">
                        <Link
                            href="/sign-in"
                            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Sign In
                        </Link>
                    </div>
                </form>
            </Form>
        </div>
    );
}
