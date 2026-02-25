'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { LuChevronLeft, LuMail } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';
import { FollowButton } from '@/components/follows/FollowButton';
import { useFollowsData } from '../../hooks/useFollowsData';
import { getUserConnections } from '@/lib/followsApi';
import { FollowingList } from '@/components/follows/FollowingList';
import { FollowersList } from '@/components/follows/FollowersList';
import type { FollowUserItemDTO } from '../../types/follows';

interface StudentProfile {
    id: string;
    supabaseId: string;
    fullName: string;
    bio: string;
    avatarUrl: string;
    email: string;
}

interface StudentPublicProfileViewProps {
    prefix: '/student' | '/instructor';
}

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=Student&background=EEF2FF&color=1E3A8A';

export function StudentPublicProfileView({ prefix }: StudentPublicProfileViewProps) {
    const params = useParams();
    const supabase = createClient();

    const [loading, setLoading] = useState(true);
    const [notFoundState, setNotFoundState] = useState(false);
    const [profile, setProfile] = useState<StudentProfile | null>(null);
    const [followError, setFollowError] = useState('');
    const { following, refreshAll } = useFollowsData();
    const [connectionsView, setConnectionsView] = useState<'followers' | 'following' | null>(null);
    const [profileFollowers, setProfileFollowers] = useState<FollowUserItemDTO[]>([]);
    const [profileFollowing, setProfileFollowing] = useState<FollowUserItemDTO[]>([]);
    const [isConnectionsLoading, setIsConnectionsLoading] = useState(true);
    const [connectionsError, setConnectionsError] = useState('');
    const [fallbackFollowerDelta, setFallbackFollowerDelta] = useState(0);

    const loadConnections = useCallback(async (targetInternalId: string, targetSupabaseId: string): Promise<number | null> => {
        try {
            setIsConnectionsLoading(true);
            setConnectionsError('');
            const candidateIds = Array.from(new Set([
                String(targetInternalId || '').trim(),
                String(targetSupabaseId || '').trim(),
            ].filter(Boolean)));

            if (candidateIds.length === 0) {
                setProfileFollowers([]);
                setProfileFollowing([]);
                return 0;
            }

            let resolved: any = null;
            let lastError: unknown = null;

            for (const candidateId of candidateIds) {
                try {
                    const result = await getUserConnections(candidateId);
                    resolved = result.data;
                    break;
                } catch (error) {
                    lastError = error;
                }
            }

            if (!resolved) {
                throw lastError || new Error('Failed to load followers/following.');
            }

            setProfileFollowers(resolved.followers || []);
            setProfileFollowing(resolved.following || []);
            return Number.isFinite(resolved.followersCount) ? resolved.followersCount : (resolved.followers || []).length;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to load followers/following.';
            setConnectionsError(message);
            setProfileFollowers([]);
            setProfileFollowing([]);
            return null;
        } finally {
            setIsConnectionsLoading(false);
        }
    }, []);

    const handleFollowMutationSuccess = useCallback(async (isNowFollowing: boolean) => {
        setFallbackFollowerDelta((previous) => previous + (isNowFollowing ? 1 : -1));
        await refreshAll();
        if (profile) {
            const refreshedFollowersCount = await loadConnections(profile.id, profile.supabaseId);
            if (typeof refreshedFollowersCount === 'number' && refreshedFollowersCount > 0) {
                setFallbackFollowerDelta(0);
            }
        }
    }, [loadConnections, profile, refreshAll]);

    useEffect(() => {
        const loadProfile = async () => {
            const studentId = String(params.id || '').trim();
            if (!studentId) {
                setNotFoundState(true);
                setLoading(false);
                return;
            }

            let { data: userData, error: userError } = await supabase
                .from('Users')
                .select('id, SupabaseId, FullName, Bio, AvatarUrl, Email')
                .eq('SupabaseId', studentId)
                .single();

            if (userError || !userData) {
                const byInternal = await supabase
                    .from('Users')
                    .select('id, SupabaseId, FullName, Bio, AvatarUrl, Email')
                    .eq('id', studentId)
                    .single();
                userData = byInternal.data;
                userError = byInternal.error;
            }

            if (userError || !userData) {
                setNotFoundState(true);
                setLoading(false);
                return;
            }

            const displayName = userData.FullName?.trim()
                || (userData.Email ? userData.Email.split('@')[0] : null)
                || 'Student';

            const resolvedProfile = {
                id: String(userData.id || '').trim(),
                supabaseId: String(userData.SupabaseId || '').trim(),
                fullName: String(displayName),
                bio: String(userData.Bio || ''),
                avatarUrl: String(userData.AvatarUrl || ''),
                email: String(userData.Email || ''),
            };

            setProfile(resolvedProfile);
            setFallbackFollowerDelta(0);
            await loadConnections(resolvedProfile.id, resolvedProfile.supabaseId);
            setLoading(false);
        };

        loadProfile();
    }, [loadConnections, params.id, supabase]);

    if (notFoundState) {
        return notFound();
    }

    if (loading || !profile) {
        return <div className="p-6 text-sm text-slate-500">Loading student profile...</div>;
    }

    const avatar = profile.avatarUrl || DEFAULT_AVATAR;
    const isFollowing = following.some((item) => item.userId === profile.id || item.supabaseId === profile.supabaseId);
    const displayedFollowersCount = Math.max(0, profileFollowers.length + fallbackFollowerDelta);

    return (
        <div className="min-h-screen bg-slate-50 py-10">
            <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
                <Link
                    href={`${prefix}/profile`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
                >
                    <LuChevronLeft className="h-4 w-4" />
                    Back to profile
                </Link>

                <section className="rounded-2xl border border-slate-100 bg-white p-6 sm:p-8 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                        <img
                            src={avatar}
                            alt={profile.fullName}
                            className="h-20 w-20 rounded-full object-cover border border-slate-200"
                        />
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h1 className="text-2xl font-bold text-secondary">{profile.fullName}</h1>
                                {profile.id && (
                                    <FollowButton
                                        targetUserId={profile.id}
                                        isFollowing={isFollowing}
                                        onMutationSuccess={handleFollowMutationSuccess}
                                        onError={setFollowError}
                                    />
                                )}
                            </div>
                            <p className="text-sm font-medium text-primary">Student</p>
                            <p className="mt-3 text-slate-600 leading-relaxed">
                                {profile.bio || 'No student bio available yet.'}
                            </p>
                            <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
                                <LuMail className="h-4 w-4" />
                                {profile.email || 'No email available'}
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setConnectionsView((prev) => prev === 'followers' ? null : 'followers')}
                                    className={`rounded-xl py-2 text-center transition-colors ${connectionsView === 'followers' ? 'bg-primary/10' : 'bg-slate-50 hover:bg-slate-100'}`}
                                >
                                    <span className="block text-lg font-bold text-slate-900">{isConnectionsLoading ? '...' : displayedFollowersCount}</span>
                                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Followers</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setConnectionsView((prev) => prev === 'following' ? null : 'following')}
                                    className={`rounded-xl py-2 text-center transition-colors ${connectionsView === 'following' ? 'bg-primary/10' : 'bg-slate-50 hover:bg-slate-100'}`}
                                >
                                    <span className="block text-lg font-bold text-slate-900">{isConnectionsLoading ? '...' : profileFollowing.length}</span>
                                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Following</span>
                                </button>
                            </div>

                            {connectionsView && (
                                <div className="mt-4">
                                    {connectionsView === 'following' ? (
                                        <FollowingList
                                            items={profileFollowing}
                                            isLoading={isConnectionsLoading}
                                            errorMessage={connectionsError}
                                            emptyMessage="No following yet."
                                        />
                                    ) : (
                                        <FollowersList
                                            items={profileFollowers}
                                            isLoading={isConnectionsLoading}
                                            errorMessage={connectionsError}
                                            emptyMessage="No followers yet."
                                        />
                                    )}
                                </div>
                            )}

                            {followError && (
                                <p className="mt-3 text-xs font-medium text-rose-600">{followError}</p>
                            )}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
