"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { GalleryVerticalEnd, Loader2, ArrowLeft, ShieldCheck } from "lucide-react";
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
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";

const verifyOtpSchema = z.object({
    otp: z
        .string()
        .min(6, "Please enter a valid 6-digit code")
        .max(6, "Please enter a valid 6-digit code"),
});

type VerifyOtpFormData = z.infer<typeof verifyOtpSchema>;

export default function VerifyOtpPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [email, setEmail] = useState<string>("");
    const [countdown, setCountdown] = useState(0);
    const router = useRouter();
    const trpc = useTRPC();

    const verifyOtpMutation = useMutation(
        trpc.auth.verifyOtp.mutationOptions()
    );

    const forgotPasswordMutation = useMutation(
        trpc.auth.forgotPassword.mutationOptions()
    );

    useEffect(() => {
        const storedEmail = sessionStorage.getItem("resetEmail");
        if (!storedEmail) {
            toast.error("Please enter your email first");
            router.push("/forgot-password");
            return;
        }
        setEmail(storedEmail);
    }, [router]);

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const form = useForm<VerifyOtpFormData>({
        resolver: zodResolver(verifyOtpSchema),
        defaultValues: {
            otp: "",
        },
    });

    const onSubmit = async (data: VerifyOtpFormData) => {
        setIsSubmitting(true);
        try {
            const result = await verifyOtpMutation.mutateAsync({ 
                email,
                otp: data.otp,
            });

            toast.success("Code verified successfully!");
            // Store reset token for the next step
            sessionStorage.setItem("resetToken", result.resetToken);
            router.push("/reset-password");
        } catch (error) {
            const message = error instanceof Error ? error.message : "Invalid verification code";
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResendCode = async () => {
        if (countdown > 0 || !email) return;
        
        setIsResending(true);
        try {
            await forgotPasswordMutation.mutateAsync({ email });

            toast.success("New verification code sent!");
            setCountdown(60); // 60 seconds cooldown
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to resend code";
            toast.error(message);
        } finally {
            setIsResending(false);
        }
    };

    const maskedEmail = email 
        ? email.replace(/(.{2})(.*)(@.*)/, "$1***$3") 
        : "";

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
                        <h1 className="text-xl font-bold">Verify Your Email</h1>
                        <p className="text-sm text-muted-foreground">
                            We&apos;ve sent a 6-digit verification code to{" "}
                            <span className="font-medium text-foreground">{maskedEmail}</span>
                        </p>
                    </div>

                    <div className="flex items-center justify-center gap-2 p-4 bg-muted/50 rounded-lg">
                        <ShieldCheck className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                            Enter the code to continue
                        </span>
                    </div>

                    <FormField
                        control={form.control}
                        name="otp"
                        render={({ field }) => (
                            <FormItem className="flex flex-col items-center">
                                <FormLabel className="sr-only">Verification Code</FormLabel>
                                <FormControl>
                                    <InputOTP
                                        maxLength={6}
                                        value={field.value}
                                        onChange={field.onChange}
                                    >
                                        <InputOTPGroup>
                                            <InputOTPSlot index={0} />
                                            <InputOTPSlot index={1} />
                                            <InputOTPSlot index={2} />
                                            <InputOTPSlot index={3} />
                                            <InputOTPSlot index={4} />
                                            <InputOTPSlot index={5} />
                                        </InputOTPGroup>
                                    </InputOTP>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Verifying...
                            </>
                        ) : (
                            "Verify Code"
                        )}
                    </Button>

                    <div className="text-center space-y-2">
                        <p className="text-sm text-muted-foreground">
                            Didn&apos;t receive the code?{" "}
                            <button
                                type="button"
                                onClick={handleResendCode}
                                disabled={countdown > 0 || isResending}
                                className="text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isResending ? (
                                    "Sending..."
                                ) : countdown > 0 ? (
                                    `Resend in ${countdown}s`
                                ) : (
                                    "Resend code"
                                )}
                            </button>
                        </p>
                        <Link
                            href="/forgot-password"
                            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Change email address
                        </Link>
                    </div>
                </form>
            </Form>
        </div>
    );
}
