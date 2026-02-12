'use client';

import { InputHTMLAttributes } from 'react';

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    id: string;
}

export default function AuthInput({ label, id, ...props }: AuthInputProps) {
    return (
        <div>
            <label className="mb-1 block text-xs font-bold text-slate-800 uppercase tracking-wide" htmlFor={id}>
                {label}
            </label>
            <input
                id={id}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/10"
                {...props}
            />
        </div>
    );
}
