'use client';

import { useMemo, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import {
    approveFinancialAidDocument,
    approveInstructorRequest,
    approveSuccessStory,
    getPendingFinancialAidDocuments,
    getPendingInstructorRequests,
    getPendingSuccessStories,
    rejectFinancialAidDocument,
    rejectInstructorRequest,
    rejectSuccessStory,
    type FinancialAidDocumentDTO,
    type InstructorRequestDTO,
    type PendingSuccessStoryDTO,
} from '@/lib/adminModerationApi';

export default function AdminModerationPage() {
    const supabase = useMemo(() => createClient(), []);
    const [adminProfile, setAdminProfile] = useState({
        name: 'Admin',
        email: '',
        role: 'Admin',
    });
    const [positionOverrideById, setPositionOverrideById] = useState<Record<string, string>>({});
    const [instructorRequests, setInstructorRequests] = useState<InstructorRequestDTO[]>([]);
    const [financialAidDocs, setFinancialAidDocs] = useState<FinancialAidDocumentDTO[]>([]);
    const [successStories, setSuccessStories] = useState<PendingSuccessStoryDTO[]>([]);
    const [statusMessage, setStatusMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [activeActionKey, setActiveActionKey] = useState('');

    const configuredAdminEmail = String(process.env.NEXT_PUBLIC_ADMIN_EMAIL || '').trim().toLowerCase();
    const configuredAdminPassword = String(process.env.NEXT_PUBLIC_ADMIN_PASSWORD || '').trim();

    const ensureAdminIdentity = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        const email = String(user?.email || '').trim().toLowerCase();

        if (!user) {
            throw new Error('Please login first.');
        }

        if (!configuredAdminEmail) {
            throw new Error('NEXT_PUBLIC_ADMIN_EMAIL is not configured.');
        }

        if (email !== configuredAdminEmail) {
            throw new Error('This account is not the configured admin.');
        }

        setAdminProfile({
            name: String(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Admin'),
            email: user.email || configuredAdminEmail,
            role: 'Admin',
        });
    };

    const requireAdminPassword = () => {
        if (!configuredAdminPassword) {
            throw new Error('NEXT_PUBLIC_ADMIN_PASSWORD is not configured.');
        }
    };

    const loadPendingData = async () => {
        setErrorMessage('');
        setStatusMessage('');

        try {
            requireAdminPassword();
            await ensureAdminIdentity();

            setIsLoading(true);
            const [instructorRows, financialRows, storyRows] = await Promise.all([
                getPendingInstructorRequests(configuredAdminPassword),
                getPendingFinancialAidDocuments(configuredAdminPassword),
                getPendingSuccessStories(configuredAdminPassword),
            ]);

            setInstructorRequests(instructorRows || []);
            setFinancialAidDocs(financialRows || []);
            setSuccessStories(storyRows || []);
            setStatusMessage('Pending moderation items loaded.');
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Failed to load moderation data.');
        } finally {
            setIsLoading(false);
        }
    };

    const runAction = async (actionKey: string, action: () => Promise<unknown>, onDone: () => void) => {
        setErrorMessage('');
        setStatusMessage('');

        try {
            requireAdminPassword();
            await ensureAdminIdentity();

            setActiveActionKey(actionKey);
            await action();
            onDone();
            setStatusMessage('Review action completed.');
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Action failed.');
        } finally {
            setActiveActionKey('');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-10">
            <div className="container mx-auto max-w-6xl px-4 space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-secondary">Admin Dashboard</h1>
                            <p className="mt-1 text-sm text-slate-500">Manage pending instructor requests, financial aid documents, and success stories.</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 min-w-[260px]">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Profile</p>
                            <p className="mt-1 text-sm font-semibold text-slate-800">{adminProfile.name}</p>
                            <p className="text-xs text-slate-500">{adminProfile.email || configuredAdminEmail || 'Not configured'}</p>
                            <span className="mt-2 inline-flex rounded-full bg-secondary/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-secondary">
                                {adminProfile.role}
                            </span>
                        </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-semibold text-slate-500">Pending Instructor Requests</p>
                            <p className="mt-2 text-2xl font-bold text-secondary">{instructorRequests.length}</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-semibold text-slate-500">Pending Financial Aid</p>
                            <p className="mt-2 text-2xl font-bold text-secondary">{financialAidDocs.length}</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <p className="text-xs font-semibold text-slate-500">Pending Success Stories</p>
                            <p className="mt-2 text-2xl font-bold text-secondary">{successStories.length}</p>
                        </div>
                    </div>

                    <button
                        onClick={loadPendingData}
                        disabled={isLoading}
                        className="mt-4 rounded-xl bg-secondary px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                    >
                        {isLoading ? 'Loading...' : 'Load Pending Items'}
                    </button>

                    {statusMessage && <p className="mt-3 text-sm text-emerald-600">{statusMessage}</p>}
                    {errorMessage && <p className="mt-3 text-sm text-rose-600">{errorMessage}</p>}
                </div>

                <section className="rounded-2xl border border-slate-200 bg-white p-6">
                    <h2 className="text-lg font-bold text-secondary">Instructor Requests ({instructorRequests.length})</h2>
                    <div className="mt-4 space-y-3">
                        {instructorRequests.length === 0 && <p className="text-sm text-slate-500">No pending instructor requests.</p>}
                        {instructorRequests.map((request) => {
                            const actionPrefix = `instructor-${request.id}`;
                            const positionOverride = positionOverrideById[request.id] || '';

                            return (
                                <div key={request.id} className="rounded-xl border border-slate-200 p-4">
                                    <p className="text-sm font-semibold text-slate-800">{request.fullName} ({request.email})</p>
                                    <p className="text-xs text-slate-500 mt-1">Requested Position: {request.requestedPosition || 'N/A'}</p>
                                    <input
                                        value={positionOverride}
                                        onChange={(event) => setPositionOverrideById((prev) => ({ ...prev, [request.id]: event.target.value }))}
                                        placeholder="Optional position override"
                                        className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                    />
                                    <div className="mt-3 flex gap-2">
                                        <button
                                            onClick={() => runAction(
                                                `${actionPrefix}-approve`,
                                                () => approveInstructorRequest(request.id, configuredAdminPassword, {
                                                    instructorPositionOverride: positionOverride || undefined,
                                                }),
                                                () => setInstructorRequests((prev) => prev.filter((row) => row.id !== request.id)),
                                            )}
                                            disabled={activeActionKey.length > 0}
                                            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                                        >
                                            {activeActionKey === `${actionPrefix}-approve` ? 'Approving...' : 'Approve'}
                                        </button>
                                        <button
                                            onClick={() => runAction(
                                                `${actionPrefix}-reject`,
                                                () => rejectInstructorRequest(request.id, configuredAdminPassword),
                                                () => setInstructorRequests((prev) => prev.filter((row) => row.id !== request.id)),
                                            )}
                                            disabled={activeActionKey.length > 0}
                                            className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                                        >
                                            {activeActionKey === `${actionPrefix}-reject` ? 'Rejecting...' : 'Reject'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6">
                    <h2 className="text-lg font-bold text-secondary">Financial Aid Documents ({financialAidDocs.length})</h2>
                    <div className="mt-4 space-y-3">
                        {financialAidDocs.length === 0 && <p className="text-sm text-slate-500">No pending financial aid documents.</p>}
                        {financialAidDocs.map((document) => {
                            const actionPrefix = `aid-${document.id}`;

                            return (
                                <div key={document.id} className="rounded-xl border border-slate-200 p-4">
                                    <p className="text-sm font-semibold text-slate-800">{document.fullName} ({document.email})</p>
                                    <a href={document.documentUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-semibold text-primary hover:underline">
                                        Open Document
                                    </a>
                                    {document.description && <p className="mt-1 text-xs text-slate-500">{document.description}</p>}
                                    <div className="mt-3 flex gap-2">
                                        <button
                                            onClick={() => runAction(
                                                `${actionPrefix}-approve`,
                                                () => approveFinancialAidDocument(document.id, configuredAdminPassword),
                                                () => setFinancialAidDocs((prev) => prev.filter((row) => row.id !== document.id)),
                                            )}
                                            disabled={activeActionKey.length > 0}
                                            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                                        >
                                            {activeActionKey === `${actionPrefix}-approve` ? 'Approving...' : 'Approve'}
                                        </button>
                                        <button
                                            onClick={() => runAction(
                                                `${actionPrefix}-reject`,
                                                () => rejectFinancialAidDocument(document.id, configuredAdminPassword),
                                                () => setFinancialAidDocs((prev) => prev.filter((row) => row.id !== document.id)),
                                            )}
                                            disabled={activeActionKey.length > 0}
                                            className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                                        >
                                            {activeActionKey === `${actionPrefix}-reject` ? 'Rejecting...' : 'Reject'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6">
                    <h2 className="text-lg font-bold text-secondary">Success Stories ({successStories.length})</h2>
                    <div className="mt-4 space-y-3">
                        {successStories.length === 0 && <p className="text-sm text-slate-500">No pending success stories.</p>}
                        {successStories.map((story) => {
                            const actionPrefix = `story-${story.id}`;

                            return (
                                <div key={story.id} className="rounded-xl border border-slate-200 p-4">
                                    <p className="text-sm font-semibold text-slate-800">{story.fullName} ({story.email})</p>
                                    <p className="mt-1 text-xs text-slate-500">Achievement: {story.achievement || 'N/A'} • Rating: {story.rating}</p>
                                    <p className="mt-2 text-sm text-slate-700">{story.content}</p>
                                    <div className="mt-3 flex gap-2">
                                        <button
                                            onClick={() => runAction(
                                                `${actionPrefix}-approve`,
                                                () => approveSuccessStory(story.id, configuredAdminPassword),
                                                () => setSuccessStories((prev) => prev.filter((row) => row.id !== story.id)),
                                            )}
                                            disabled={activeActionKey.length > 0}
                                            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                                        >
                                            {activeActionKey === `${actionPrefix}-approve` ? 'Approving...' : 'Approve'}
                                        </button>
                                        <button
                                            onClick={() => runAction(
                                                `${actionPrefix}-reject`,
                                                () => rejectSuccessStory(story.id, configuredAdminPassword),
                                                () => setSuccessStories((prev) => prev.filter((row) => row.id !== story.id)),
                                            )}
                                            disabled={activeActionKey.length > 0}
                                            className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                                        >
                                            {activeActionKey === `${actionPrefix}-reject` ? 'Rejecting...' : 'Reject'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>
        </div>
    );
}
