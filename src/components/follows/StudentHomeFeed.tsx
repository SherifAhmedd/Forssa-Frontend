import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { HomeCourseFeedItemDTO } from '../../types/follows';
import { SuccessStoryBanner } from '../student/SuccessStoryBanner';
import { createClient } from '@/utils/supabase/client';

interface StudentHomeFeedProps {
    items: HomeCourseFeedItemDTO[];
    followingCount: number;
    isLoading: boolean;
    errorMessage: string;
}

const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recently';
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

export function StudentHomeFeed({ items, followingCount, isLoading, errorMessage }: StudentHomeFeedProps) {
    const [canSubmit, setCanSubmit] = useState(false);
    const [bannerLoading, setBannerLoading] = useState(true);
    const [accountName, setAccountName] = useState('Learner');
    const supabase = createClient();

    useEffect(() => {
        const checkEligibility = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (!session) return;

                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    setAccountName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Learner');
                }

                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SuccessStories/can-submit`, {
                    headers: { 'Authorization': `Bearer ${session.access_token}` }
                });

                if (response.ok) {
                    const resData = await response.json();
                    setCanSubmit(resData.data.canSubmit);
                }
            } catch (error) {
                console.error('Error checking success story eligibility:', error);
            } finally {
                setBannerLoading(false);
            }
        };
        checkEligibility();
    }, []);

    return (
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="space-y-6">
                <SuccessStoryBanner
                    canSubmit={canSubmit}
                    loading={bannerLoading}
                    accountName={accountName}
                />

                {isLoading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((index) => (
                            <div key={index} className="h-20 animate-pulse rounded-xl bg-slate-100" />
                        ))}
                    </div>
                ) : errorMessage ? (
                    <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">{errorMessage}</p>
                ) : followingCount === 0 ? (
                    <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">No follows yet.</p>
                ) : items.length === 0 ? (
                    // Hide "No updates yet" if the banner is visible
                    (!bannerLoading && canSubmit) ? null : (
                        <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">No updates yet.</p>
                    )
                ) : (
                    <div className="space-y-4">
                        {items.map((item) => (
                            <Link
                                key={`${item.courseId}-${item.createdAt}`}
                                href={`/student/courses/${item.courseId}`}
                                className="block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
                            >
                                <div className="h-44 w-full overflow-hidden bg-slate-100">
                                    {item.thumbnailUrl ? (
                                        <img
                                            src={item.thumbnailUrl}
                                            alt={item.courseTitle}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="h-full w-full bg-gradient-to-br from-slate-200 to-slate-100" />
                                    )}
                                </div>

                                <div className="p-4">
                                    <p className="text-base font-bold text-slate-800 line-clamp-2">{item.courseTitle}</p>
                                    <p className="mt-2 text-sm text-slate-600 line-clamp-3">
                                        {item.courseDescription || 'No course description available.'}
                                    </p>
                                    <p className="mt-3 text-xs font-medium text-slate-500">
                                        by {item.instructorName || item.instructorUsername || 'Instructor'} • {formatDate(item.createdAt)}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
