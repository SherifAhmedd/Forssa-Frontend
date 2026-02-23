'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LuMail, LuPencil, LuLink, LuAward, LuCalendarDays, LuExternalLink, LuDownload } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=Student&background=EEF2FF&color=312E81';

interface EarnedCertificate {
    courseId: string;
    courseTitle: string;
    completedAt: string | null;
}

export default function StudentProfilePage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isCertificatesLoading, setIsCertificatesLoading] = useState(true);
    const [certificates, setCertificates] = useState<EarnedCertificate[]>([]);
    const [certificateError, setCertificateError] = useState('');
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

            try {
                setIsCertificatesLoading(true);
                setCertificateError('');

                const certificatesResponse = await fetch('/api/certificates/completed-courses', {
                    method: 'GET',
                    credentials: 'include',
                });

                if (!certificatesResponse.ok) {
                    const errorPayload = await certificatesResponse.json().catch(() => null);
                    setCertificateError(errorPayload?.message || 'Failed to load certificates.');
                    setCertificates([]);
                } else {
                    const payload = await certificatesResponse.json().catch(() => null);
                    const normalized = (payload?.data || payload || [])
                        .map((item: any) => ({
                            courseId: String(item.courseId ?? item.CourseId ?? ''),
                            courseTitle: String(item.courseTitle ?? item.CourseTitle ?? 'Untitled Course'),
                            completedAt: item.completedAt ?? item.CompletedAt ?? null,
                        }))
                        .filter((item: EarnedCertificate) => item.courseId);

                    setCertificates(normalized);
                    setProfile((prev) => ({
                        ...prev,
                        completedCourses: normalized.length,
                    }));
                }
            } catch {
                setCertificateError('Failed to load certificates.');
                setCertificates([]);
            } finally {
                setIsCertificatesLoading(false);
            }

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

    const formatCompletedDate = (value: string | null) => {
        if (!value) return 'Completion date unavailable';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return 'Completion date unavailable';
        return date.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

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

                                <div className="mt-6 border-t border-slate-100 pt-5 text-left">
                                    <div className="mb-3 flex items-center justify-between">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Earned Certificates</p>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                                            <LuAward className="h-3.5 w-3.5" />
                                            {certificates.length}
                                        </span>
                                    </div>

                                    {isCertificatesLoading ? (
                                        <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">
                                            Loading certificates...
                                        </div>
                                    ) : certificateError ? (
                                        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
                                            {certificateError}
                                        </div>
                                    ) : certificates.length === 0 ? (
                                        <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">
                                            No certificates earned yet.
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {certificates.map((certificate) => (
                                                <div
                                                    key={certificate.courseId}
                                                    className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                                                >
                                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-800">{certificate.courseTitle}</p>
                                                            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                                                                <LuCalendarDays className="h-3.5 w-3.5" />
                                                                {formatCompletedDate(certificate.completedAt)}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <a
                                                                href={`/api/certificates/${encodeURIComponent(certificate.courseId)}?mode=view`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 rounded-lg border border-primary/20 bg-white px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/5"
                                                            >
                                                                <LuExternalLink className="h-3.5 w-3.5" />
                                                                View
                                                            </a>
                                                            <a
                                                                href={`/api/certificates/${encodeURIComponent(certificate.courseId)}?mode=download`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                                                            >
                                                                <LuDownload className="h-3.5 w-3.5" />
                                                                Download
                                                            </a>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
