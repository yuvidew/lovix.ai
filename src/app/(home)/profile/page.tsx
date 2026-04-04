import { ProfileContent, ProfileError, ProfileLoading } from "@/features/profile/_components";
import { requireAuth } from "@/lib/auth-utils";
import { HydrateClient } from "@/trpc/server";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";

export default async function ProfilePage() {
    await requireAuth();

    return (
        <HydrateClient>
            <ErrorBoundary FallbackComponent={ProfileError}>
                <Suspense fallback={<ProfileLoading />}>
                    <ProfileContent />
                </Suspense>
            </ErrorBoundary>
        </HydrateClient>
    );
}
