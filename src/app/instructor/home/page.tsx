'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LuBookOpen, LuGraduationCap, LuHouse, LuUser, LuUsers } from 'react-icons/lu';
import { InstructorHomeFeed } from '@/components/follows/InstructorHomeFeed';
import { useFollowsData } from '../../../hooks/useFollowsData';
import { createClient } from '@/utils/supabase/client';

export default function InstructorHomePage() {
    const { following, followers, homeFeed, loading, errors } = useFollowsData();
    const newUpdatesCount = homeFeed?.newCertificates?.length || 0;
    const [accountName, setAccountName] = useState('Instructor');
    const supabase = createClient();

    useEffect(() => {
        const loadAccountName = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            const name = user?.user_metadata?.full_name
                || user?.email?.split('@')[0]
                || 'Instructor';
            setAccountName(String(name));
        };

        loadAccountName();
    }, [supabase.auth]);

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
                                I
                            </div>
                            <h1 className="text-lg font-bold text-slate-900">{accountName}</h1>
                            <p className="text-sm text-slate-500">Instructor account</p>
                            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-sm">
                                <p className="flex items-center justify-between"><span className="text-slate-500">Following</span><span className="font-semibold text-slate-800">{following.length}</span></p>
                                <p className="flex items-center justify-between"><span className="text-slate-500">Followers</span><span className="font-semibold text-slate-800">{followers.length}</span></p>
                            </div>
                        </section>
                    </aside>

                    <main className="space-y-4 lg:col-span-6">
                        <InstructorHomeFeed
                            items={homeFeed?.newCertificates || []}
                            followingCount={following.length}
                            isLoading={loading.homeFeed}
                            errorMessage={errors.homeFeed}
                        />
                    </main>

                    <aside className="space-y-4 lg:col-span-3">
                        <section className="rounded-xl border border-slate-200 bg-white p-4">
                            <h3 className="text-sm font-semibold text-slate-800">Quick Links</h3>
                            <div className="mt-3 space-y-2 text-sm">
                                <Link href="/instructor/dashboard" className="flex items-center gap-2 rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                                    <LuHouse className="h-4 w-4" />
                                    Dashboard
                                </Link>
                                <Link href="/instructor/courses" className="flex items-center gap-2 rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                                    <LuBookOpen className="h-4 w-4" />
                                    Courses
                                </Link>
                                <Link href="/instructor/profile" className="flex items-center gap-2 rounded-lg px-2 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                                    <LuUser className="h-4 w-4" />
                                    Profile
                                </Link>
                            </div>
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-4">
                            <h3 className="mb-2 text-sm font-semibold text-slate-800">Mentorship Network</h3>
                            <p className="text-xs text-slate-500">Track certificate completions from students you follow.</p>
                            <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                <LuUsers className="h-3.5 w-3.5" />
                                {following.length} following
                            </div>
                            <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                                <LuGraduationCap className="h-3.5 w-3.5" />
                                {newUpdatesCount} completions
                            </div>
                        </section>
                    </aside>
                </div>
            </div>
        </div>
    );
}
