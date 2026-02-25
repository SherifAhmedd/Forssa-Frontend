'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { getFollowersList, getFollowingList, getHomeFeed } from '@/lib/followsApi';
import type { FollowUserItemDTO, HomeFeedDTO } from '../types/follows';

interface FollowsDataState {
    role: string;
    following: FollowUserItemDTO[];
    followers: FollowUserItemDTO[];
    homeFeed: HomeFeedDTO | null;
    loading: {
        following: boolean;
        followers: boolean;
        homeFeed: boolean;
        initial: boolean;
    };
    errors: {
        following: string;
        followers: string;
        homeFeed: string;
    };
    refreshAll: () => Promise<void>;
}

export function useFollowsData(): FollowsDataState {
    const [role, setRole] = useState('');
    const [following, setFollowing] = useState<FollowUserItemDTO[]>([]);
    const [followers, setFollowers] = useState<FollowUserItemDTO[]>([]);
    const [homeFeed, setHomeFeed] = useState<HomeFeedDTO | null>(null);
    const [loading, setLoading] = useState({
        following: true,
        followers: true,
        homeFeed: true,
        initial: true,
    });
    const [errors, setErrors] = useState({
        following: '',
        followers: '',
        homeFeed: '',
    });

    const supabase = createClient();

    const refreshAll = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            setFollowing([]);
            setFollowers([]);
            setHomeFeed(null);
            setRole('');
            setLoading({ following: false, followers: false, homeFeed: false, initial: false });
            return;
        }

        const metadataRole = String(user.user_metadata?.role || '').trim();
        setRole(metadataRole ? `${metadataRole.charAt(0).toUpperCase()}${metadataRole.slice(1)}` : '');

        setLoading({ following: true, followers: true, homeFeed: true, initial: false });
        setErrors({ following: '', followers: '', homeFeed: '' });

        const [followingResult, followersResult, homeFeedResult] = await Promise.allSettled([
            getFollowingList(),
            getFollowersList(),
            getHomeFeed(),
        ]);

        if (followingResult.status === 'fulfilled') {
            setFollowing(followingResult.value.data || []);
        } else {
            setFollowing([]);
            setErrors((prev) => ({ ...prev, following: followingResult.reason?.message || 'Failed to load following list.' }));
        }

        if (followersResult.status === 'fulfilled') {
            setFollowers(followersResult.value.data || []);
        } else {
            setFollowers([]);
            setErrors((prev) => ({ ...prev, followers: followersResult.reason?.message || 'Failed to load followers list.' }));
        }

        if (homeFeedResult.status === 'fulfilled') {
            setHomeFeed(homeFeedResult.value.data || null);
            const feedRole = String(homeFeedResult.value.data?.role || '').trim();
            if (feedRole) {
                setRole(feedRole);
            }
        } else {
            setHomeFeed(null);
            setErrors((prev) => ({ ...prev, homeFeed: homeFeedResult.reason?.message || 'Failed to load home feed.' }));
        }

        setLoading({ following: false, followers: false, homeFeed: false, initial: false });
    }, [supabase.auth]);

    useEffect(() => {
        refreshAll();
    }, [refreshAll]);

    return {
        role,
        following,
        followers,
        homeFeed,
        loading,
        errors,
        refreshAll,
    };
}
