"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { 
    User, 
    Mail, 
    Calendar, 
    FolderKanban, 
    Shield, 
    Loader2, 
    Pencil, 
    Check, 
    X,
    ArrowLeft
} from "lucide-react";
import Link from "next/link";

import { useTRPC } from "@/trpc/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";

const updateProfileSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name is too long"),
});

type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;

interface ProfileData {
    id: string;
    name: string;
    email: string;
    image: string | null;
    emailVerified: boolean;
    createdAt: string;
    updatedAt: string;
    projectCount: number;
}

export function ProfileContent() {
    const trpc = useTRPC();
    const [isEditing, setIsEditing] = useState(false);

    const { data: profile, refetch } = useSuspenseQuery(
        trpc.user.getProfile.queryOptions()
    ) as { data: ProfileData; refetch: () => void };

    const updateProfileMutation = useMutation(
        trpc.user.updateProfile.mutationOptions({
            onSuccess: () => {
                toast.success("Profile updated successfully!");
                setIsEditing(false);
                refetch();
            },
            onError: (error) => {
                toast.error(error.message || "Failed to update profile");
            },
        })
    );

    const form = useForm<UpdateProfileFormData>({
        resolver: zodResolver(updateProfileSchema),
        defaultValues: {
            name: profile.name,
        },
    });

    const userInitials = profile.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    const onSubmit = async (data: UpdateProfileFormData) => {
        updateProfileMutation.mutate(data);
    };

    const handleCancelEdit = () => {
        form.reset({ name: profile.name });
        setIsEditing(false);
    };

    return (
        <div className="container mx-auto max-w-4xl py-8 px-4">
            {/* Back Button & Header */}
            <div className="mb-8">
                <Button variant="ghost" size="sm" asChild className="mb-4">
                    <Link href="/">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Home
                    </Link>
                </Button>
                <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
                <p className="text-muted-foreground mt-1">
                    Manage your account settings and preferences
                </p>
            </div>

            {/* Profile Card */}
            <Card className="mb-6">
                <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-6">
                            <Avatar className="h-24 w-24 text-2xl">
                                <AvatarImage src={profile.image || ""} alt={profile.name} />
                                <AvatarFallback className="text-xl">{userInitials}</AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle className="text-2xl">{profile.name}</CardTitle>
                                <CardDescription className="text-base mt-1">
                                    {profile.email}
                                </CardDescription>
                                <div className="flex items-center gap-2 mt-2">
                                    {profile.emailVerified ? (
                                        <Badge variant="default" className="bg-green-600">
                                            <Shield className="mr-1 h-3 w-3" />
                                            Verified
                                        </Badge>
                                    ) : (
                                        <Badge variant="secondary">
                                            <Shield className="mr-1 h-3 w-3" />
                                            Not Verified
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>
                        {!isEditing && (
                            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                            </Button>
                        )}
                    </div>
                </CardHeader>

                <Separator />

                <CardContent className="pt-6">
                    {isEditing ? (
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Your name" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="flex gap-2">
                                    <Button 
                                        type="submit" 
                                        disabled={updateProfileMutation.isPending}
                                    >
                                        {updateProfileMutation.isPending ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Check className="mr-2 h-4 w-4" />
                                                Save Changes
                                            </>
                                        )}
                                    </Button>
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        onClick={handleCancelEdit}
                                        disabled={updateProfileMutation.isPending}
                                    >
                                        <X className="mr-2 h-4 w-4" />
                                        Cancel
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="text-muted-foreground flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Full Name
                                </Label>
                                <p className="font-medium">{profile.name}</p>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-muted-foreground flex items-center gap-2">
                                    <Mail className="h-4 w-4" />
                                    Email Address
                                </Label>
                                <p className="font-medium">{profile.email}</p>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Member Since
                                </Label>
                                <p className="font-medium">
                                    {format(new Date(profile.createdAt), "MMMM d, yyyy")}
                                </p>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-muted-foreground flex items-center gap-2">
                                    <FolderKanban className="h-4 w-4" />
                                    Projects
                                </Label>
                                <p className="font-medium">{profile.projectCount} projects</p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Security Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Security</CardTitle>
                    <CardDescription>
                        Manage your password and account security
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Password</p>
                            <p className="text-sm text-muted-foreground">
                                Change your password to keep your account secure
                            </p>
                        </div>
                        <Button variant="outline" asChild>
                            <Link href="/forgot-password">
                                Change Password
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
