'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LuMail, LuPencil, LuLink } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=Student&background=EEF2FF&color=312E81';

export default function StudentProfilePage() {
    const [isLoading, setIsLoading] = useState(true);
    const [profile, setProfile] = useState({
        name: 'Student',
        email: '',
        bio: '',
        avatar: DEFAULT_AVATAR,
        followers: 0,
        following: 0,
        completedCourses: 0,
        socials: {
            linkedin: '',
            twitter: '',
            facebook: '',
            customLinks: [] as string[],
        },
    });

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
            const socials = metadata.socials || {};
            setProfile({
                name: metadata.full_name || user.email?.split('@')[0] || 'Student',
                email: user.email || '',
                bio: metadata.bio || '',
                avatar: metadata.avatar_url || DEFAULT_AVATAR,
                followers: Number(metadata.followers || 0),
                following: Number(metadata.following || 0),
                completedCourses: Number(metadata.completed_courses || 0),
                socials: {
                    linkedin: socials.linkedin || '',
                    twitter: socials.twitter || '',
                    facebook: socials.facebook || '',
                    customLinks: Array.isArray(socials.customLinks) ? socials.customLinks : [],
                },
            });

            setIsLoading(false);
        };

        loadProfile();
    }, [router, supabase.auth]);

    const normalizeUrl = (url: string) => {
        if (!url) return '';
        if (url.startsWith('http://') || url.startsWith('https://')) return url;
        return `https://${url}`;
    };

    const socialLinks = [
        profile.socials.linkedin,
        profile.socials.twitter,
        profile.socials.facebook,
        ...profile.socials.customLinks,
    ].filter(Boolean);

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-3xl">
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-3xl font-bold text-slate-900">Student Profile</h1>
                        <Link
                            href="/student/profile/edit"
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
                                <p className="mt-1 text-sm font-medium text-primary">Student</p>

                                <p className="mx-auto mt-4 max-w-xl text-sm text-slate-500 leading-relaxed">
                                    {profile.bio || 'No bio added yet.'}
                                </p>

                                <div className="mx-auto mt-4 max-w-xl rounded-xl bg-slate-50 px-4 py-3 text-left">
                                    <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                                        <LuMail className="h-4 w-4" />
                                        {profile.email || 'No email'}
                                    </div>
                                </div>

                                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3">
                                    <div className="rounded-xl bg-slate-50 py-3 text-center">
                                        <span className="block text-xl font-bold text-slate-900">{profile.followers}</span>
                                        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Followers</span>
                                    </div>
                                    <div className="rounded-xl bg-slate-50 py-3 text-center">
                                        <span className="block text-xl font-bold text-slate-900">{profile.following}</span>
                                        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Following</span>
                                    </div>
                                    <div className="rounded-xl bg-primary/10 py-3 text-center">
                                        <span className="block text-xl font-bold text-primary">{profile.completedCourses}</span>
                                        <span className="text-xs font-semibold text-primary/80 uppercase tracking-wider">Completed Courses</span>
                                    </div>
                                </div>

                                {socialLinks.length > 0 && (
                                    <div className="mt-6 border-t border-slate-100 pt-5 text-left">
                                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Links</p>
                                        <div className="space-y-2">
                                            {socialLinks.map((socialUrl, idx) => (
                                                <a
                                                    key={`${socialUrl}-${idx}`}
                                                    href={normalizeUrl(socialUrl)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                                                >
                                                    <LuLink className="h-4 w-4 text-slate-400" />
                                                    <span className="truncate">{socialUrl}</span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
