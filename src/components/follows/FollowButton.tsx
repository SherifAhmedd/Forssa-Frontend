'use client';

import { useEffect, useState } from 'react';
import { followUser, unfollowUser } from '@/lib/followsApi';

interface FollowButtonProps {
    targetUserId: string;
    isFollowing: boolean;
    onMutationSuccess?: (isNowFollowing: boolean) => void | Promise<void>;
    onError?: (message: string) => void;
}

export function FollowButton({ targetUserId, isFollowing, onMutationSuccess, onError }: FollowButtonProps) {
    const [optimisticFollowing, setOptimisticFollowing] = useState(isFollowing);
    const [isPending, setIsPending] = useState(false);

    useEffect(() => {
        setOptimisticFollowing(isFollowing);
    }, [isFollowing]);

    const handleClick = async () => {
        if (!targetUserId || isPending) return;

        const previousValue = optimisticFollowing;
        const nextValue = !previousValue;
        setOptimisticFollowing(nextValue);
        setIsPending(true);

        try {
            if (nextValue) {
                await followUser(targetUserId);
            } else {
                await unfollowUser(targetUserId);
            }

            if (onMutationSuccess) {
                await onMutationSuccess(nextValue);
            }
        } catch (error) {
            setOptimisticFollowing(previousValue);
            const message = error instanceof Error ? error.message : 'Unable to update follow status.';
            onError?.(message);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={isPending}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${optimisticFollowing
                ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                : 'bg-primary text-white hover:bg-primary-hover'
                } disabled:cursor-not-allowed disabled:opacity-60`}
        >
            {isPending ? 'Updating...' : optimisticFollowing ? 'Unfollow' : 'Follow'}
        </button>
    );
}
