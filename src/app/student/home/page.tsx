'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LuBookOpen, LuHouse, LuUser, LuUsers } from 'react-icons/lu';
import { StudentHomeFeed } from '@/components/follows/StudentHomeFeed';
import { useFollowsData } from '../../../hooks/useFollowsData';
import { createClient } from '@/utils/supabase/client';
import { FinancialAidBanner } from '@/components/student/FinancialAidBanner';
import { SuccessStoryBanner } from '@/components/student/SuccessStoryBanner';

export default function StudentHomePage() {
    const { following, followers, homeFeed, loading, errors } = useFollowsData();
    const newUpdatesCount = homeFeed?.newCourses?.length || 0;
    const [accountName, setAccountName] = useState('Student');
    const [financialAidStatus, setFinancialAidStatus] = useState({ approved: false, pending: false });
    const [canSubmitStory, setCanSubmitStory] = useState(false);
    const [loadingBanners, setLoadingBanners] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const loadDashboardData = async () => {
            setLoadingBanners(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setLoadingBanners(false);
                return;
            }

            // 0. Fetch internal user record
            const { data: userDataRecord } = await supabase
                .from('Users')
                .select('id, FullName, Email')
                .eq('SupabaseId', user.id)
                .maybeSingle();

            if (!userDataRecord) {
                setAccountName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student');
            } else {
                setAccountName(userDataRecord.FullName || userDataRecord.Email?.split('@')[0] || 'Student');
            }

            // 1. Fetch Financial Aid Status
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.access_token) {
                    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                    const aidRes = await fetch(`${apiUrl}/api/financial-aid/status`, {
                        headers: { 'Authorization': `Bearer ${session.access_token}` }
                    });
                    if (aidRes.ok) {
                        const aidData = await aidRes.json();
                        setFinancialAidStatus({
                            approved: aidData.data?.isApproved || false,
                            pending: aidData.data?.isPending || false
                        });
                    }
                }
            } catch (e) {
                console.error('Financial Aid check error:', e);
            }

            // 2. Fetch Success Story Eligibility
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.access_token) {
                try {
                    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                    const res = await fetch(`${apiUrl}/api/SuccessStories/can-submit`, {
                        headers: {
                            'Authorization': `Bearer ${session.access_token}`
                        }
                    });
                    if (res.ok) {
                        const resData = await res.json();
                        setCanSubmitStory(resData.data?.canSubmit || false);
                    }
                } catch (error) {
                    console.error('Failed to check success story eligibility:', error);
                }
            }

            setLoadingBanners(false);
        };

        loadDashboardData();
    }, [supabase]);

    return (
        <div className="min-h-screen bg-slate-50/60 py-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-center gap-2 text-slate-500">
                    <LuHouse className="h-4 w-4" />
                    <span className="text-sm font-medium">Home</span>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <aside className="space-y-4 lg:col-span-3">
                        <section className="rounded-xl border border-slate-200 bg-white p-4">
                            <div className="mb-3 h-16 rounded-lg bg-gradient-to-r from-slate-100 to-slate-50" />
                            <div className="-mt-8 mb-3 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-primary text-lg font-bold text-white">
                                S
                            </div>
                            <h1 className="text-lg font-bold text-slate-900">{accountName}</h1>
                            <p className="text-sm text-slate-500">Student account</p>
                            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-sm">
                                <p className="flex items-center justify-between"><span className="text-slate-500">Following</span><span className="font-semibold text-slate-800">{following.length}</span></p>
                                <p className="flex items-center justify-between"><span className="text-slate-500">Followers</span><span className="font-semibold text-slate-800">{followers.length}</span></p>
                            </div>
                        </section>
                    </aside>

                    <main className="space-y-4 lg:col-span-6">
                        <StudentHomeFeed
                            homeFeed={homeFeed}
                            followingCount={following.length}
                            isLoading={loading.homeFeed}
                            errorMessage={errors.homeFeed}
                            financialAidStatus={financialAidStatus}
                            loadingBanners={loadingBanners}
                            canSubmitStory={canSubmitStory}
                            accountName={accountName}
                        />
                    </main>

                    <aside className="space-y-4 lg:col-span-3">
                        <section className="rounded-xl border border-slate-200 bg-white p-4">
                            <h3 className="text-sm font-semibold text-slate-800">Quick Links</h3>
                            <div className="mt-3 space-y-2 text-sm">
                                <Link href="/student/dashboard" className="flex items-center gap-2 rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                                    <LuHouse className="h-4 w-4" />
                                    Dashboard
                                </Link>
                                <Link href="/student/courses" className="flex items-center gap-2 rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                                    <LuBookOpen className="h-4 w-4" />
                                    Courses
                                </Link>
                                <Link href="/student/profile" className="flex items-center gap-2 rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                                    <LuUser className="h-4 w-4" />
                                    Profile
                                </Link>
                            </div>
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-4">
                            <h3 className="mb-2 text-sm font-semibold text-slate-800">Network</h3>
                            <p className="text-xs text-slate-500">Your feed updates when followed instructors publish new courses.</p>
                            <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                <LuUsers className="h-3.5 w-3.5" />
                                {following.length} following
                            </div>
                        </section>
                    </aside>
                </div>
            </div>
        </div>
    );
}
