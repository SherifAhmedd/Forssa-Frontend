'use client';

import { useEffect, useState, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { LuCamera, LuSave, LuLinkedin, LuTwitter, LuFacebook, LuGlobe, LuLock, LuUser, LuMail, LuLink, LuBriefcase } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=User&background=EEF2FF&color=312E81';

function EditProfileForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [originalEmail, setOriginalEmail] = useState('');
    const [message, setMessage] = useState<string | null>(null);
    const router = useRouter();
    const searchParams = useSearchParams();
    const supabase = createClient();
    const redirectParam = searchParams.get('redirect');
    const redirectAfterSave = redirectParam?.startsWith('/instructor/') ? redirectParam : null;

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        username: '',
        instructorPosition: '',
        bio: '',
        avatar: DEFAULT_AVATAR,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        socials: {
            linkedin: '',
            twitter: '',
            facebook: '',
            customLinks: ['']
        }
    });

    useEffect(() => {
        const loadProfile = async () => {
            setIsFetching(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push('/login');
                return;
            }

            const metadata = user.user_metadata || {};
            const socials = metadata.socials || {};
            const customLinks = Array.isArray(socials.customLinks) && socials.customLinks.length > 0
                ? socials.customLinks
                : [''];

            let instructorPosition = '';
            let { data: userRecord } = await supabase
                .from('Users')
                .select('InstructorPosition')
                .eq('SupabaseId', user.id)
                .maybeSingle();

            if (!userRecord) {
                const fallbackRecord = await supabase
                    .from('Users')
                    .select('InstructorPosition')
                    .eq('id', user.id)
                    .maybeSingle();
                userRecord = fallbackRecord.data || null;
            }

            instructorPosition = String((userRecord as any)?.InstructorPosition || '').trim();

            setOriginalEmail(user.email || '');
            setFormData((prev) => ({
                ...prev,
                name: metadata.full_name || '',
                email: user.email || '',
                username: metadata.username || '',
                instructorPosition: instructorPosition || metadata.instructor_position || '',
                bio: metadata.bio || '',
                avatar: metadata.avatar_url || prev.avatar,
                socials: {
                    linkedin: socials.linkedin || '',
                    twitter: socials.twitter || '',
                    facebook: socials.facebook || '',
                    customLinks,
                },
            }));

            setIsFetching(false);
        };

        loadProfile();
    }, [router, supabase.auth]);

    const addCustomLink = () => {
        setFormData({
            ...formData,
            socials: {
                ...formData.socials,
                customLinks: [...formData.socials.customLinks, ""]
            }
        });
    };

    const updateCustomLink = (index: number, value: string) => {
        const newLinks = [...formData.socials.customLinks];
        newLinks[index] = value;
        setFormData({
            ...formData,
            socials: {
                ...formData.socials,
                customLinks: newLinks
            }
        });
    };

    const removeCustomLink = (index: number) => {
        const newLinks = formData.socials.customLinks.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            socials: {
                ...formData.socials,
                customLinks: newLinks
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
            setMessage('New password and confirm password do not match.');
            return;
        }

        if (!formData.instructorPosition.trim()) {
            setMessage('Instructor position is required for instructors.');
            return;
        }

        setIsLoading(true);

        const { data: { session } } = await supabase.auth.getSession();
        const { error } = await supabase.auth.updateUser({
            email: formData.email !== originalEmail ? formData.email : undefined,
            password: formData.newPassword || undefined,
            data: {
                full_name: formData.name,
                username: formData.username,
                instructor_position: formData.instructorPosition,
                bio: formData.bio,
                avatar_url: formData.avatar,
                socials: formData.socials,
            },
        });

        if (!error) {
            const normalizedPosition = formData.instructorPosition.trim();

            const { data: updatedBySupabaseId, error: updateBySupabaseIdError } = await supabase
                .from('Users')
                .update({ InstructorPosition: normalizedPosition })
                .eq('SupabaseId', (await supabase.auth.getUser()).data.user?.id || '')
                .select('InstructorPosition')
                .maybeSingle();

            if (updateBySupabaseIdError || !updatedBySupabaseId) {
                await supabase
                    .from('Users')
                    .update({ InstructorPosition: normalizedPosition })
                    .eq('id', (await supabase.auth.getUser()).data.user?.id || '')
                    .maybeSingle();
            }
        }

        if (!error && session?.access_token) {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                await fetch(`${apiUrl}/api/Users/profile`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session.access_token}`
                    },
                    body: JSON.stringify({
                        fullName: formData.name,
                        username: formData.username,
                        instructorPosition: formData.instructorPosition,
                        bio: formData.bio,
                        avatarUrl: formData.avatar
                    })
                });

                // Force a session refresh to get updated JWT claims in the browser
                await supabase.auth.refreshSession();
            } catch (err) {
                console.error('Failed to sync with backend:', err);
            }
        }

        setIsLoading(false);

        if (error) {
            setMessage(error.message);
            return;
        }

        setMessage(redirectAfterSave ? 'Profile updated successfully! Redirecting...' : 'Profile updated successfully!');
        setFormData((prev) => ({
            ...prev,
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
        }));

        if (redirectAfterSave) {
            setTimeout(() => {
                router.push(redirectAfterSave);
                router.refresh();
            }, 700);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl">
                    <h1 className="mb-8 text-3xl font-bold text-slate-900">Edit Profile</h1>

                    {isFetching && (
                        <div className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600">
                            Loading profile...
                        </div>
                    )}

                    {message && (
                        <div className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700">
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* 1. Basic Information */}
                        <div className="rounded-3xl bg-white p-8 shadow-sm border border-slate-100">
                            <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900">
                                <LuUser className="h-5 w-5 text-primary" />
                                Basic Information
                            </h2>

                            <div className="mb-8 flex flex-col items-center gap-6 sm:flex-row">
                                <div className="relative group cursor-pointer">
                                    <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-slate-50 shadow-sm">
                                        <Image
                                            src={formData.avatar}
                                            alt="Profile"
                                            width={96}
                                            height={96}
                                            className="h-full w-full object-cover transition-opacity group-hover:opacity-75"
                                        />
                                    </div>
                                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                                        <LuCamera className="h-6 w-6 text-white" />
                                    </div>
                                </div>
                                <div className="text-center sm:text-left">
                                    <button type="button" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                                        Change Photo
                                    </button>
                                    <p className="mt-2 text-xs text-slate-500">JPG, GIF or PNG. 1MB Max.</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Full Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Username</label>
                                    <input
                                        type="text"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Instructor Position</label>
                                    <div className="relative">
                                        <LuBriefcase className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                                        <input
                                            type="text"
                                            value={formData.instructorPosition}
                                            onChange={(e) => setFormData({ ...formData, instructorPosition: e.target.value })}
                                            className="w-full rounded-xl border border-slate-200 pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                            placeholder="e.g. Senior Full Stack Instructor"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Email Address</label>
                                    <div className="relative">
                                        <LuMail className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full rounded-xl border border-slate-200 pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                        />
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Bio</label>
                                    <textarea
                                        rows={4}
                                        value={formData.bio}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                    />
                                    <p className="mt-2 text-right text-xs text-slate-500">Brief description for your profile.</p>
                                </div>
                            </div>
                        </div>

                        {/* 2. Security */}
                        <div className="rounded-3xl bg-white p-8 shadow-sm border border-slate-100">
                            <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900">
                                <LuLock className="h-5 w-5 text-primary" />
                                Security
                            </h2>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Current Password</label>
                                    <input
                                        type="password"
                                        value={formData.currentPassword}
                                        onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">New Password</label>
                                    <input
                                        type="password"
                                        value={formData.newPassword}
                                        onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 3. Social Links */}
                        <div className="rounded-3xl bg-white p-8 shadow-sm border border-slate-100">
                            <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900">
                                <LuGlobe className="h-5 w-5 text-primary" />
                                Social Profiles
                            </h2>
                            <div className="space-y-6">
                                <div className="relative">
                                    <div className="absolute left-4 top-3.5 flex items-center gap-2 text-slate-500">
                                        <LuLinkedin className="h-5 w-5" />
                                        <span className="text-sm font-medium">/in/</span>
                                    </div>
                                    <input
                                        type="text"
                                        value={formData.socials.linkedin}
                                        onChange={(e) => setFormData({ ...formData, socials: { ...formData.socials, linkedin: e.target.value } })}
                                        className="w-full rounded-xl border border-slate-200 pl-24 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                        placeholder="username"
                                    />
                                </div>
                                <div className="relative">
                                    <div className="absolute left-4 top-3.5 flex items-center gap-2 text-slate-500">
                                        <LuTwitter className="h-5 w-5" />
                                        <span className="text-sm font-medium">@</span>
                                    </div>
                                    <input
                                        type="text"
                                        value={formData.socials.twitter}
                                        onChange={(e) => setFormData({ ...formData, socials: { ...formData.socials, twitter: e.target.value } })}
                                        className="w-full rounded-xl border border-slate-200 pl-16 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                        placeholder="username"
                                    />
                                </div>
                                <div className="relative">
                                    <div className="absolute left-4 top-3.5 flex items-center gap-2 text-slate-500">
                                        <LuFacebook className="h-5 w-5" />
                                        <span className="text-sm font-medium">facebook.com/</span>
                                    </div>
                                    <input
                                        type="text"
                                        value={formData.socials.facebook}
                                        onChange={(e) => setFormData({ ...formData, socials: { ...formData.socials, facebook: e.target.value } })}
                                        className="w-full rounded-xl border border-slate-200 pl-32 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                        placeholder="username"
                                    />
                                </div>
                                <div className="pt-4 border-t border-slate-100">
                                    <div className="mb-4 flex items-center justify-between">
                                        <label className="block text-sm font-semibold text-slate-700">Custom Links</label>
                                        <button
                                            type="button"
                                            onClick={addCustomLink}
                                            className="text-sm font-semibold text-primary hover:text-primary-hover"
                                        >
                                            + Add Link
                                        </button>
                                    </div>
                                    <div className="space-y-3">
                                        {formData.socials.customLinks.map((link, index) => (
                                            <div key={index} className="relative flex items-center gap-2">
                                                <div className="relative flex-1">
                                                    <div className="absolute left-4 top-3.5 flex items-center gap-2 text-slate-500">
                                                        <LuLink className="h-5 w-5" />
                                                    </div>
                                                    <input
                                                        type="text"
                                                        value={link}
                                                        onChange={(e) => updateCustomLink(index, e.target.value)}
                                                        className="w-full rounded-xl border border-slate-200 pl-12 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                                        placeholder="https://any-other-link.com"
                                                    />
                                                </div>
                                                {formData.socials.customLinks.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeCustomLink(index)}
                                                        className="flex-shrink-0 p-2 text-slate-400 hover:text-red-500"
                                                        title="Remove link"
                                                    >
                                                        <span className="sr-only">Remove</span>
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex items-center gap-2 rounded-xl bg-primary px-8 py-3 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <>Saving...</>
                                ) : (
                                    <>
                                        <LuSave className="h-5 w-5" />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function EditProfilePage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center font-medium text-slate-500">Loading profile editor...</div>}>
            <EditProfileForm />
        </Suspense>
    );
}
