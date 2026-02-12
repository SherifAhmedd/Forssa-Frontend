'use client';

import { useRef, ChangeEvent } from 'react';
import { FaLightbulb } from 'react-icons/fa';
import { LuUpload, LuFileText, LuX } from 'react-icons/lu';

interface FinancialAidSectionProps {
    requestsAid: boolean;
    setRequestsAid: (value: boolean) => void;
    file: File | null;
    setFile: (file: File | null) => void;
}

export default function FinancialAidSection({
    requestsAid,
    setRequestsAid,
    file,
    setFile
}: FinancialAidSectionProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const removeFile = () => {
        setFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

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
                            <p>1. Please upload a document to prove eligibility.</p>
                            <p>2. Our team will review your request within 24-48 hours.</p>
                            <p>3. You will receive an email once your access is approved.</p>
                        </div>
                    </div>

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept=".pdf,.jpg,.png"
                    />

                    {!file ? (
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-white py-2.5 transition-all hover:border-primary hover:bg-primary/5 group"
                        >
                            <LuUpload className="h-4 w-4 text-slate-400 group-hover:text-primary" />
                            <span className="text-xs font-bold text-slate-700">Upload document</span>
                        </button>
                    ) : (
                        <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 p-2 pr-1">
                            <div className="flex items-center gap-2 overflow-hidden">
                                <LuFileText className="h-4 w-4 shrink-0 text-primary" />
                                <p className="truncate text-xs font-bold text-slate-800">{file.name}</p>
                            </div>
                            <button
                                type="button"
                                onClick={removeFile}
                                className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 hover:text-red-500 transition-all"
                            >
                                <LuX className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
