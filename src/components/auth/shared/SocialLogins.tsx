'use client';

import { FcGoogle } from 'react-icons/fc';
import { FaMicrosoft } from 'react-icons/fa';

export default function SocialLogins() {
    return (
        <div className="mb-5 space-y-3">
            <button className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 py-2.5 font-medium text-slate-700 transition-all hover:bg-slate-50">
                <FcGoogle className="h-5 w-5" />
                <span className="text-sm">Continue with Google</span>
            </button>
            <button className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 py-2.5 font-medium text-slate-700 transition-all hover:bg-slate-50">
                <FaMicrosoft className="h-5 w-5 text-[#00a4ef]" />
                <span className="text-sm">Continue with Microsoft</span>
            </button>
        </div>
    );
}
