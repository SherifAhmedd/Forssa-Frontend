'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FaUserTie } from 'react-icons/fa';
import { LuUser, LuCheck, LuGraduationCap } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';
import FinancialAidSection from '@/components/signup/FinancialAidSection';
import AuthInput from '@/components/auth/shared/AuthInput';
import { uploadFinancialAidDocument } from '@/lib/financialAidApi';

export default function RoleSelectionPage() {
    const router = useRouter();
    // Steps: 'role' -> 'financial-aid' (if student) -> 'profile-setup'
    const [step, setStep] = useState<'role' | 'financial-aid' | 'profile-setup'>('role');
    const [role, setRole] = useState<'student' | 'instructor' | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Profile State
    const [fullName, setFullName] = useState('');
    const [bio, setBio] = useState('');
    const [instructorPosition, setInstructorPosition] = useState('');

    // Financial Aid State
    const [requestsAid, setRequestsAid] = useState(false);
    const [aidDocumentUrl, setAidDocumentUrl] = useState('');
    const [aidDescription, setAidDescription] = useState('');

    const supabase = createClient();

    // Load existing metadata if any
    useEffect(() => {
        const loadInitialData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user?.user_metadata) {
                const meta = user.user_metadata;
                if (meta.full_name) setFullName(meta.full_name);
                if (meta.instructor_position) setInstructorPosition(meta.instructor_position);
                if (meta.bio) setBio(meta.bio);

                if (meta.role) {
                    const initialRole = meta.role as 'student' | 'instructor';
                    setRole(initialRole);

                    // If role is already set, move past the first step
                    if (step === 'role') {
                        if (initialRole === 'instructor') {
                            setStep('profile-setup');
                        } else {
                            setStep('financial-aid');
                        }
                    }
                } else if (meta.is_pending_instructor) {
                    setRole('instructor');
                    if (step === 'role') {
                        setStep('profile-setup');
                    }
                }
            }
        };
        loadInitialData();
    }, [supabase.auth, step]);

    const handleRoleSelect = (selectedRole: 'student' | 'instructor') => {
        setRole(selectedRole);
    };

    const handleContinue = () => {
        if (!role) return;

        if (role === 'instructor') {
            setStep('profile-setup');
        } else {
            setStep('financial-aid');
        }
    };

    const submitRole = async (
        selectedRole: 'student' | 'instructor',
        aidRequested = false,
        documentUrl?: string,
        description?: string,
    ) => {
        setIsLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push('/login');
                return;
            }

            const updates: any = {
                full_name: fullName,
                bio: bio
            };

            if (selectedRole === 'instructor') {
                const currentRole = user?.user_metadata?.role?.toString().toLowerCase();
                // Only set pending if they don't already have the role 'instructor'
                if (currentRole !== 'instructor') {
                    updates.is_pending_instructor = true;
                }
                updates.instructor_position = instructorPosition;
            } else {
                updates.role = 'student';
            }

            if (aidRequested) {
                updates.financial_aid_requested = true;
            }

            const { error } = await supabase.auth.updateUser({
                data: updates
            });

            if (error) throw error;

            if (selectedRole === 'student' && aidRequested) {
                const normalizedUrl = String(documentUrl || '').trim();
                if (!normalizedUrl) {
                    throw new Error('Financial aid document URL is required.');
                }

                const { data: { session } } = await supabase.auth.getSession();
                const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                const aidRes = await fetch(`${apiUrl}/api/financial-aid/upload`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${session?.access_token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        documentUrl: normalizedUrl,
                        description: String(description || '').trim() || undefined
                    })
                });

                if (!aidRes.ok) {
                    throw new Error('Failed to submit financial aid request.');
                }
            }

            // Force session refresh to update the JWT with new metadata
            await supabase.auth.refreshSession();

            // Sync role and profile with .NET Backend
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.access_token) {
                    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

                    // Sync the role and instructor position in one go
                    const roleSyncPromise = fetch(`${apiUrl}/api/Users/me/role`, {
                        method: 'PUT',
                        headers: {
                            'Authorization': `Bearer ${session.access_token}`,
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            role: selectedRole,
                            instructorPosition: selectedRole === 'instructor' ? instructorPosition : null
                        }),
                    });

                    // Also sync the full profile metadata
                    const profileSyncPromise = fetch(`${apiUrl}/api/Users/profile`, {
                        method: 'PUT',
                        headers: {
                            'Authorization': `Bearer ${session.access_token}`,
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            fullName,
                            bio,
                            instructorPosition: selectedRole === 'instructor' ? instructorPosition : null
                        }),
                    });

                    // Add a failsafe timeout to prevent hanging the UI indefinitely
                    const timeoutPromise = new Promise((_, reject) =>
                        setTimeout(() => reject(new Error('Sync timeout')), 8000)
                    );

                    // Fire and continue, or wait with timeout to prevent hanging the UI
                    await Promise.race([
                        Promise.all([
                            roleSyncPromise.then(r => r.ok ? console.log('Role sync ok') : console.error('Role sync error status:', r.status)),
                            profileSyncPromise.then(r => r.ok ? console.log('Profile sync ok') : console.error('Profile sync error status:', r.status))
                        ]),
                        timeoutPromise
                    ]).catch(e => console.warn('Backend sync issue (continuing anyway):', e));
                }
            } catch (e) {
                console.error('Backend sync failed:', e);
            }

            // Redirect based on role
            if (selectedRole === 'instructor') {
                // Set cookie for middleware backup
                document.cookie = "is_pending_instructor=true; path=/; max-age=86400; SameSite=Lax";
                router.push('/instructor/pending');
            } else {
                router.push('/student/dashboard'); // Student dashboard
            }

        } catch (error) {
            console.error('Error updating role:', error);
            alert('Failed to update. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Calculate progress
    const progress = step === 'role' ? 33 : (step === 'financial-aid' ? 66 : 100);

    return (
        <div className="flex min-h-screen flex-col bg-white text-slate-900">
            {/* Progress Bar */}
            <div className="fixed left-0 top-0 h-1.5 w-full bg-slate-100">
                <div
                    className="h-full bg-primary transition-all duration-500 ease-in-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <main className="flex flex-1 flex-col items-center justify-center p-4">
                <div className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">

                    {/* Header */}
                    <div className="mb-10 text-center">
                        {/* Logo */}
                        <div className="mb-8 flex justify-center">
                            <div className="flex items-center gap-2">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
                                    <LuGraduationCap className="h-6 w-6" />
                                </div>
                                <span className="text-2xl font-bold text-primary">Forssa</span>
                            </div>
                        </div>

                        <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
                            {step === 'role'
                                ? 'How do you want to use Forssa?'
                                : step === 'financial-aid'
                                    ? 'Financial Aid'
                                    : 'Profile Setup'}
                        </h1>
                        <p className="text-lg text-slate-500">
                            {step === 'role'
                                ? 'This helps us customize your experience.'
                                : step === 'financial-aid'
                                    ? 'Apply for financial aid to get free access to paid courses.'
                                    : 'Tell us a bit more about yourself.'}
                        </p>
                    </div>

                    {/* Step 1: Role Selection */}
                    {step === 'role' && (
                        <div className="mx-auto max-w-xl">
                            <div className="grid gap-4 md:grid-cols-2">
                                {/* Student Card */}
                                <button
                                    onClick={() => handleRoleSelect('student')}
                                    disabled={isLoading}
                                    className={`group relative flex flex-col items-start rounded-2xl border p-6 text-left transition-all hover:shadow-md disabled:opacity-50 ${role === 'student'
                                        ? 'border-primary bg-primary/5 ring-2 ring-primary ring-offset-2'
                                        : 'border-slate-200 bg-white hover:border-slate-300'
                                        }`}
                                >
                                    <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${role === 'student' ? 'bg-primary/10 text-primary' : 'bg-slate-50 text-slate-900 group-hover:bg-slate-100'
                                        }`}>
                                        <LuUser className="h-6 w-6" />
                                    </div>
                                    <div className="flex w-full items-center justify-between">
                                        <h3 className="mb-2 text-xl font-semibold">For students</h3>
                                        {role === 'student' && <LuCheck className="h-5 w-5 text-primary" />}
                                    </div>
                                    <p className="text-slate-500">
                                        Learning new skills, tracking progress, and earning certificates.
                                    </p>
                                </button>

                                {/* Instructor Card */}
                                <button
                                    onClick={() => handleRoleSelect('instructor')}
                                    disabled={isLoading}
                                    className={`group relative flex flex-col items-start rounded-2xl border p-6 text-left transition-all hover:shadow-md disabled:opacity-50 ${role === 'instructor'
                                        ? 'border-primary bg-primary/5 ring-2 ring-primary ring-offset-2'
                                        : 'border-slate-200 bg-white hover:border-slate-300'
                                        }`}
                                >
                                    <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${role === 'instructor' ? 'bg-primary/10 text-primary' : 'bg-slate-50 text-slate-900 group-hover:bg-slate-100'
                                        }`}>
                                        <FaUserTie className="h-6 w-6" />
                                    </div>
                                    <div className="flex w-full items-center justify-between">
                                        <h3 className="mb-2 text-xl font-semibold">For instructors</h3>
                                        {role === 'instructor' && <LuCheck className="h-5 w-5 text-primary" />}
                                    </div>
                                    <p className="text-slate-500">
                                        Creating courses, managing students, and sharing knowledge.
                                    </p>
                                </button>
                            </div>

                            {/* Continue Button */}
                            <div className="mt-8 flex justify-center">
                                <button
                                    onClick={handleContinue}
                                    disabled={!role || isLoading}
                                    className="w-full rounded-xl bg-slate-900 py-3.5 text-base font-semibold text-white shadow-lg shadow-slate-900/20 transition-all hover:bg-slate-800 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Financial Aid (Student Only) */}
                    {step === 'financial-aid' && (
                        <div className="mx-auto max-w-lg space-y-8 rounded-2xl border border-slate-200 p-8 shadow-sm">
                            <FinancialAidSection
                                requestsAid={requestsAid}
                                setRequestsAid={setRequestsAid}
                                documentUrl={aidDocumentUrl}
                                setDocumentUrl={setAidDocumentUrl}
                                description={aidDescription}
                                setDescription={setAidDescription}
                            />

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setStep('profile-setup')}
                                    disabled={isLoading}
                                    className="flex-1 rounded-xl border border-slate-200 py-3 font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Skip
                                </button>
                                <button
                                    onClick={() => setStep('profile-setup')}
                                    disabled={isLoading || (requestsAid && !aidDocumentUrl.trim())}
                                    className="flex-1 rounded-xl bg-slate-900 py-3 font-medium text-white shadow-lg shadow-slate-900/20 transition-all hover:bg-slate-800 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Profile Setup */}
                    {step === 'profile-setup' && (
                        <div className="mx-auto max-w-lg space-y-6 rounded-2xl border border-slate-200 p-8 shadow-sm">
                            <div className="space-y-4">
                                <AuthInput
                                    id="full_name"
                                    label="Full Name"
                                    placeholder="Your full name"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required={role === 'student'}
                                />

                                {role === 'instructor' && (
                                    <AuthInput
                                        id="instructor_position"
                                        label="Instructor Position"
                                        placeholder="e.g. Senior Software Engineer"
                                        value={instructorPosition}
                                        onChange={(e) => setInstructorPosition(e.target.value)}
                                        required
                                    />
                                )}

                                <div className="space-y-1">
                                    <label className="mb-1 block text-xs font-bold text-slate-800 uppercase tracking-wide" htmlFor="bio">
                                        Bio (Optional)
                                    </label>
                                    <textarea
                                        id="bio"
                                        rows={4}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10"
                                        placeholder="Tell us about yourself..."
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => submitRole(role!, requestsAid, aidDocumentUrl, aidDescription)}
                                disabled={isLoading || (role === 'student' && !fullName.trim()) || (role === 'instructor' && !instructorPosition.trim())}
                                className="w-full rounded-xl bg-slate-900 py-3.5 text-base font-semibold text-white shadow-lg shadow-slate-900/20 transition-all hover:bg-slate-800 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Saving...' : 'Complete Setup'}
                            </button>
                        </div>
                    )}

                    {/* Footer / Back Link */}
                    {step !== 'role' && (
                        <div className="mt-8 text-center">
                            <button
                                onClick={() => {
                                    if (step === 'financial-aid') setStep('role');
                                    else if (step === 'profile-setup') {
                                        if (role === 'instructor') setStep('role');
                                        else setStep('financial-aid');
                                    }
                                }}
                                className="text-sm font-medium text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                ← Back
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
