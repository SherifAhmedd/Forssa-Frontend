'use client';

import { FaLightbulb } from 'react-icons/fa';
import { LuLink, LuFileText } from 'react-icons/lu';

interface FinancialAidSectionProps {
    requestsAid: boolean;
    setRequestsAid: (value: boolean) => void;
    documentUrl: string;
    setDocumentUrl: (value: string) => void;
    description: string;
    setDescription: (value: string) => void;
}

export default function FinancialAidSection({
    requestsAid,
    setRequestsAid,
    documentUrl,
    setDocumentUrl,
    description,
    setDescription,
}: FinancialAidSectionProps) {
    return (
        <div className="space-y-3 pt-1">
            <label className="flex items-center gap-3 cursor-pointer group">
                <input
                    type="checkbox"
                    checked={requestsAid}
                    onChange={(e) => setRequestsAid(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer transition-all"
                />
                <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-800 group-hover:text-primary transition-colors">Apply for Financial Aid</span>
                </div>
            </label>

            {requestsAid && (
                <div className="space-y-3 rounded-xl bg-slate-50 p-4 border border-slate-100 animate-in fade-in slide-in-from-top-1 duration-300">
                    <div className="flex gap-3 text-xs leading-5 text-slate-600 mb-1">
                        <FaLightbulb className="h-5 w-5 shrink-0 text-amber-500 mt-0.5" />
                        <div className="space-y-1">
                            <p className="font-semibold text-slate-800">Verification Process:</p>
                            <p>1. Add a public document URL to prove eligibility.</p>
                            <p>2. Our team will review your request within 24-48 hours.</p>
                            <p>3. You will receive an email once your access is approved.</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Document URL</label>
                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                            <LuLink className="h-4 w-4 text-slate-400" />
                            <input
                                type="url"
                                placeholder="https://..."
                                value={documentUrl}
                                onChange={(event) => setDocumentUrl(event.target.value)}
                                className="w-full bg-transparent text-sm outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Description (optional)</label>
                        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                            <div className="mb-1 flex items-center gap-2">
                                <LuFileText className="h-4 w-4 text-slate-400" />
                            </div>
                            <textarea
                                rows={3}
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                placeholder="Briefly describe the document"
                                className="w-full resize-none bg-transparent text-sm outline-none"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
