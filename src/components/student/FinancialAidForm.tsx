'use client';

import { useState } from 'react';
import { LuCheck, LuInfo, LuLink, LuFileText, LuSend } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function FinancialAidForm() {
    const [submitting, setSubmitting] = useState(false);
    const [documentUrl, setDocumentUrl] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const router = useRouter();
    const supabase = createClient();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setStatus(null);

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/financial-aid/upload`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`
                },
                body: JSON.stringify({ documentUrl, description: description || undefined })
            });

            if (response.ok) {
                setStatus({ type: 'success', message: 'Your financial aid request has been submitted successfully.' });
                setDocumentUrl('');
                setDescription('');
                // Redirect to dashboard after a short delay
                setTimeout(() => {
                    router.push('/student/dashboard');
                }, 3000);
            } else {
                const err = await response.json();
                setStatus({ type: 'error', message: err.message || 'Failed to submit request.' });
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'An unexpected error occurred.' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
            <h3 className="text-2xl font-bold text-secondary mb-2">Request Financial Aid</h3>
            <p className="text-slate-500 mb-8">
                Submit a document proving your eligibility for financial aid. Our team will review it within 24-48 hours.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-bold text-secondary mb-2">Document URL</label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                        <LuLink className="h-5 w-5 text-slate-400" />
                        <input
                            required
                            type="url"
                            placeholder="https://..."
                            value={documentUrl}
                            onChange={(e) => setDocumentUrl(e.target.value)}
                            className="w-full bg-transparent p-2 text-sm outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-secondary mb-2">Description (optional)</label>
                    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                        <div className="mb-1 flex items-center gap-2 text-slate-400">
                            <LuFileText className="h-5 w-5" />
                        </div>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Briefly describe the document or your situation..."
                            className="w-full resize-none bg-transparent p-2 text-sm outline-none"
                        />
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
                    {submitting ? 'Submitting...' : 'Submit Request'}
                    <LuSend className={`h-5 w-5 transition-transform ${submitting ? '' : 'group-hover:translate-x-1 group-hover:-translate-y-1'}`} />
                </button>
            </form>
        </div>
    );
}
