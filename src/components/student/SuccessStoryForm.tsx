'use client';

import { useState, useEffect } from 'react';
import { LuStar, LuSend, LuInfo, LuCheck } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link';

export function SuccessStoryForm() {
    const [points, setPoints] = useState(0);
    const [canSubmit, setCanSubmit] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [content, setContent] = useState('');
    const [rating, setRating] = useState(5);
    const [achievement, setAchievement] = useState('Career Transition');
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const supabase = createClient();

    useEffect(() => {
        const checkEligibility = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (!session) return;

                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SuccessStories/can-submit`, {
                    headers: { 'Authorization': `Bearer ${session.access_token}` }
                });

                if (response.ok) {
                    const resData = await response.json();
                    setCanSubmit(resData.data.canSubmit);
                }

                const pointsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/UserProgress/points`, {
                    headers: { 'Authorization': `Bearer ${session.access_token}` }
                });
                if (pointsRes.ok) {
                    const pointsData = await pointsRes.json();
                    setPoints(pointsData.data.points);
                }
            } catch (error) {
                console.error('Error checking eligibility:', error);
            } finally {
                setLoading(false);
            }
        };
        checkEligibility();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setStatus(null);

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SuccessStories`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`
                },
                body: JSON.stringify({ content, rating, achievement })
            });

            if (response.ok) {
                setStatus({ type: 'success', message: 'Your success story has been shared! It will now appear on the home page.' });
                setContent('');
            } else {
                const err = await response.json();
                setStatus({ type: 'error', message: err.message || 'Failed to submit story.' });
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'An unexpected error occurred.' });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="animate-pulse h-96 bg-slate-50 rounded-3xl"></div>;

    if (!canSubmit) {
        return (
            <div className="bg-white border border-slate-200 p-12 rounded-3xl shadow-sm text-center">
                <div className="bg-emerald-100 p-6 rounded-full w-fit mx-auto mb-6">
                    <LuCheck className="h-12 w-12 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-bold text-secondary mb-3">You've Already Shared!</h3>
                <p className="text-slate-500 mb-8 max-w-md mx-auto">
                    Thanks for sharing your journey with the community. Your story is now inspiring others on our homepage.
                </p>
                <Link
                    href="/student/dashboard"
                    className="text-primary font-bold hover:underline"
                >
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
            <h3 className="text-2xl font-bold text-secondary mb-2">Share Your Success!</h3>
            <p className="text-slate-500 mb-8">Congratulations on reaching {points} points! Tell the community how Forssa helped you.</p>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-bold text-secondary mb-2">Your Story</label>
                    <textarea
                        required
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Write about your journey, what you learned, and how it impacted your career..."
                        className="w-full h-32 p-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-all"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-secondary mb-2">Achievement Type</label>
                        <select
                            value={achievement}
                            onChange={(e) => setAchievement(e.target.value)}
                            className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        >
                            <option>Career Transition</option>
                            <option>Skill Mastery</option>
                            <option>Job Placement</option>
                            <option>Portfolio Success</option>
                            <option>Promotion</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-secondary mb-2">Rating</label>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => setRating(s)}
                                    className={`p-2 rounded-lg transition-all ${rating >= s ? 'text-amber-500' : 'text-slate-300'}`}
                                >
                                    <LuStar className={`h-6 w-6 ${rating >= s ? 'fill-amber-500' : ''}`} />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {status && (
                    <div className={`p-4 rounded-xl flex items-center gap-3 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                        {status.type === 'success' ? <LuCheck className="h-5 w-5" /> : <LuInfo className="h-5 w-5" />}
                        <p className="text-sm font-medium">{status.message}</p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                >
                    {submitting ? 'Sharing...' : 'Share Success Story'}
                    <LuSend className={`h-5 w-5 transition-transform ${submitting ? '' : 'group-hover:translate-x-1 group-hover:-translate-y-1'}`} />
                </button>
            </form>
        </div>
    );
}
