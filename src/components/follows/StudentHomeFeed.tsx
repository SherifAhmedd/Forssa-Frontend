import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { LuAward, LuCalendarDays, LuExternalLink, LuUserPlus } from 'react-icons/lu';
import type {
    HomeCourseFeedItemDTO,
    HomeCertificateFeedItemDTO,
    FollowUserItemDTO,
    HomeFeedDTO
} from '../../types/follows';
import { SuccessStoryBanner } from '../student/SuccessStoryBanner';
import { createClient } from '@/utils/supabase/client';

interface StudentHomeFeedProps {
    homeFeed: HomeFeedDTO | null;
    followingCount: number;
    isLoading: boolean;
    errorMessage: string;
}

const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recently';
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

type FeedActivityItem =
    | { type: 'course'; date: string; data: HomeCourseFeedItemDTO }
    | { type: 'certificate'; date: string; data: HomeCertificateFeedItemDTO }
    | { type: 'follower'; date: string; data: FollowUserItemDTO };

export function StudentHomeFeed({ homeFeed, followingCount, isLoading, errorMessage }: StudentHomeFeedProps) {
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

    const activityItems = useMemo(() => {
        if (!homeFeed) return [];

        const items: FeedActivityItem[] = [
            ...(homeFeed.newCourses || []).map(c => ({ type: 'course' as const, date: c.createdAt, data: c })),
            ...(homeFeed.newCertificates || []).map(cert => ({ type: 'certificate' as const, date: cert.completedAt, data: cert })),
            ...(homeFeed.newFollowers || []).map(f => ({ type: 'follower' as const, date: f.followedAt, data: f }))
        ];

        return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [homeFeed]);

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
                ) : (activityItems.length === 0 && followingCount === 0) ? (
                    <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">No follows yet.</p>
                ) : activityItems.length === 0 ? (
                    // Hide "No updates yet" if the banner is visible
                    (!bannerLoading && canSubmit) ? null : (
                        <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">No updates yet.</p>
                    )
                ) : (
                    <div className="space-y-4">
                        {activityItems.map((item, idx) => {
                            if (item.type === 'course') {
                                return (
                                    <Link
                                        key={`course-${item.data.courseId}-${idx}`}
                                        href={`/student/courses/${item.data.courseId}`}
                                        className="block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
                                    >
                                        <div className="h-44 w-full overflow-hidden bg-slate-100">
                                            {item.data.thumbnailUrl ? (
                                                <img
                                                    src={item.data.thumbnailUrl}
                                                    alt={item.data.courseTitle}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="h-full w-full bg-gradient-to-br from-slate-200 to-slate-100" />
                                            )}
                                        </div>

                                        <div className="p-4">
                                            <p className="text-base font-bold text-slate-800 line-clamp-2">{item.data.courseTitle}</p>
                                            <p className="mt-2 text-sm text-slate-600 line-clamp-3">
                                                {item.data.courseDescription || 'No course description available.'}
                                            </p>
                                            <p className="mt-3 text-xs font-medium text-slate-500">
                                                by {item.data.instructorName || item.data.instructorUsername || 'Instructor'} • {formatDate(item.date)}
                                            </p>
                                        </div>
                                    </Link>
                                );
                            }

                            if (item.type === 'certificate') {
                                return (
                                    <article
                                        key={`cert-${item.data.studentId}-${item.data.courseId}-${idx}`}
                                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                    >
                                        <div className="mb-4 flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-base font-bold text-slate-900">
                                                    {(item.data.studentName || item.data.studentUsername || 'Student')} completed {item.data.courseTitle}
                                                </p>
                                                <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                                                    <LuCalendarDays className="h-3.5 w-3.5" />
                                                    {formatDate(item.date)}
                                                </p>
                                            </div>
                                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                                                <LuAward className="h-3.5 w-3.5" />
                                                Certificate
                                            </span>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                                            Certificate for <span className="font-semibold text-slate-800">{item.data.courseTitle}</span> is now available.
                                        </div>

                                        <div className="mt-4 flex justify-end">
                                            <Link
                                                href={`/api/certificates/${encodeURIComponent(item.data.courseId)}?mode=view`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 rounded-lg border border-primary/20 bg-white px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/5"
                                            >
                                                <LuExternalLink className="h-3.5 w-3.5" />
                                                View Certificate
                                            </Link>
                                        </div>
                                    </article>
                                );
                            }

                            if (item.type === 'follower') {
                                return (
                                    <article
                                        key={`follow-${item.data.userId}-${idx}`}
                                        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="h-10 w-10 flex-shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                                    {item.data.fullName?.[0] || item.data.username?.[0] || 'U'}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-slate-900">
                                                        {item.data.fullName || item.data.username || 'Someone'} started following you
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {formatDate(item.date)}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-600">
                                                <LuUserPlus className="h-3.5 w-3.5" />
                                                New Follower
                                            </span>
                                        </div>
                                    </article>
                                );
                            }

                            return null;
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
