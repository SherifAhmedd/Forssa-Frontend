'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LuLock, LuSave, LuUser } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';

export default function AdminEditProfilePage() {
    const supabase = useMemo(() => createClient(), []);
    const router = useRouter();

    const [isFetching, setIsFetching] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const [username, setUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    useEffect(() => {
        const loadUser = async () => {
            setIsFetching(true);
            setError('');

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }

            setUsername(String(user.user_metadata?.username || ''));
            setIsFetching(false);
        };

        loadUser();
    }, [router, supabase.auth]);

    const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setMessage('');

        if (newPassword && newPassword !== confirmPassword) {
            setError('New password and confirm password do not match.');
            return;
        }

        setIsSaving(true);
        const { error: updateError } = await supabase.auth.updateUser({
            password: newPassword || undefined,
            data: {
                username: username.trim(),
            },
        });
        setIsSaving(false);

        if (updateError) {
            setError(updateError.message);
            return;
        }

        setMessage('Admin profile updated successfully.');
        setNewPassword('');
        setConfirmPassword('');
    };

    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="container mx-auto max-w-3xl px-4">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-slate-900">Admin Edit Profile</h1>
                </div>

                {isFetching ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500">
                        Loading profile...
                    </div>
                ) : (
                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
                            <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900">
                                <LuUser className="h-5 w-5 text-primary" />
                                Account Settings
                            </h2>

                            <div className="space-y-5">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Username</label>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(event) => setUsername(event.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                        placeholder="username"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">New Password</label>
                                    <div className="relative">
                                        <LuLock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(event) => setNewPassword(event.target.value)}
                                            className="w-full rounded-xl border border-slate-200 pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                            placeholder="Leave blank to keep current password"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Confirm New Password</label>
                                    <div className="relative">
                                        <LuLock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(event) => setConfirmPassword(event.target.value)}
                                            className="w-full rounded-xl border border-slate-200 pl-11 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                            placeholder="Re-enter new password"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {(error || message) && (
                            <div className={`rounded-xl border px-4 py-3 text-sm font-medium ${error ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                                {error || message}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
                        >
                            <LuSave className="h-4 w-4" />
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
