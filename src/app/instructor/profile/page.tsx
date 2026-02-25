'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LuMail, LuPencil } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';
import { useFollowsData } from '../../../hooks/useFollowsData';
import { FollowingList } from '@/components/follows/FollowingList';
import { FollowersList } from '@/components/follows/FollowersList';
import { FollowButton } from '@/components/follows/FollowButton';

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=Instructor&background=EEF2FF&color=312E81';

export default function InstructorProfilePage() {
    const [isLoading, setIsLoading] = useState(true);
    const [profile, setProfile] = useState({
        name: 'Instructor',
        email: '',
        bio: '',
        avatar: DEFAULT_AVATAR,
        instructorPosition: '',
    });

    const [followActionError, setFollowActionError] = useState('');
    const { following, followers, loading: followsLoading, errors: followsErrors, refreshAll: refreshFollows } = useFollowsData();
    const [connectionsView, setConnectionsView] = useState<'followers' | 'following' | null>(null);

    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        const loadProfile = async () => {
            setIsLoading(true);

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }

            const metadata = user.user_metadata || {};
            setProfile({
                name: metadata.full_name || user.email?.split('@')[0] || 'Instructor',
                email: user.email || '',
                bio: metadata.bio || '',
                avatar: metadata.avatar_url || DEFAULT_AVATAR,
                instructorPosition: metadata.instructor_position || 'Instructor',
            });

            setIsLoading(false);
        };

        loadProfile();
    }, [router, supabase.auth]);

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl space-y-6">
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-3xl font-bold text-slate-900">Instructor Profile</h1>
                        <Link
                            href="/instructor/profile/edit"
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                        >
                            <LuPencil className="h-4 w-4" />
                            Edit Profile
                        </Link>
                    </div>

                    {isLoading ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500">
                            Loading profile...
                        </div>
                    ) : (
                        <>
                            <div className="overflow-hidden rounded-3xl bg-white text-center shadow-lg border border-slate-100">
                                <div className="h-32 bg-gradient-to-br from-primary to-primary-hover"></div>
                                <div className="px-6 pb-8">
                                    <div className="relative -mt-16 mb-4 inline-block">
                                        <Image
                                            src={profile.avatar}
                                            alt={profile.name}
                                            width={128}
                                            height={128}
                                            className="h-32 w-32 rounded-full border-4 border-white shadow-md object-cover"
                                        />
                                    </div>
                                    <h2 className="text-2xl font-bold text-slate-900">{profile.name}</h2>
                                    <p className="mt-1 text-sm font-medium text-primary">{profile.instructorPosition || 'Instructor'}</p>

                                    <p className="mx-auto mt-4 max-w-xl text-sm text-slate-500 leading-relaxed">
                                        {profile.bio || 'No bio added yet.'}
                                    </p>

                                    <div className="mx-auto mt-4 max-w-xl rounded-xl bg-slate-50 px-4 py-3 text-left">
                                        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                                            <LuMail className="h-4 w-4" />
                                            {profile.email || 'No email'}
                                        </div>
                                    </div>

                                    <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-2">
                                        <button
                                            type="button"
                                            onClick={() => setConnectionsView((prev) => prev === 'followers' ? null : 'followers')}
                                            className={`rounded-xl py-3 text-center transition-colors ${connectionsView === 'followers' ? 'bg-primary/10' : 'bg-slate-50 hover:bg-slate-100'}`}
                                        >
                                            <span className="block text-xl font-bold text-slate-900">{followsLoading.followers ? '...' : followers.length}</span>
                                            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Followers</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setConnectionsView((prev) => prev === 'following' ? null : 'following')}
                                            className={`rounded-xl py-3 text-center transition-colors ${connectionsView === 'following' ? 'bg-primary/10' : 'bg-slate-50 hover:bg-slate-100'}`}
                                        >
                                            <span className="block text-xl font-bold text-slate-900">{followsLoading.following ? '...' : following.length}</span>
                                            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Following</span>
                                        </button>
                                    </div>

                                    {connectionsView && (
                                        <div className="mt-5 border-t border-slate-100 pt-5 text-left">
                                            {followActionError && (
                                                <div className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">{followActionError}</div>
                                            )}

                                            {connectionsView === 'following' ? (
                                                <FollowingList
                                                    items={following}
                                                    isLoading={followsLoading.following}
                                                    errorMessage={followsErrors.following}
                                                    emptyMessage="No follows yet."
                                                    renderAction={(item) => (
                                                        <FollowButton
                                                            targetUserId={item.userId}
                                                            isFollowing
                                                            onMutationSuccess={refreshFollows}
                                                            onError={setFollowActionError}
                                                        />
                                                    )}
                                                />
                                            ) : (
                                                <FollowersList
                                                    items={followers}
                                                    isLoading={followsLoading.followers}
                                                    errorMessage={followsErrors.followers}
                                                    emptyMessage="No followers yet."
                                                    renderAction={(item) => (
                                                        <FollowButton
                                                            targetUserId={item.userId}
                                                            isFollowing={following.some((user) => user.userId === item.userId)}
                                                            onMutationSuccess={refreshFollows}
                                                            onError={setFollowActionError}
                                                        />
                                                    )}
                                                />
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
