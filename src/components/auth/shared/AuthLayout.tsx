'use client';

import { ReactNode } from 'react';
import { LuGraduationCap } from 'react-icons/lu';

interface AuthLayoutProps {
    children: ReactNode;
    title: string;
    subtitle: string;
    leftTitle: string;
    leftSubtitle: string;
    maxWidth?: string;
    rightPanelPadding?: string;
}

export default function AuthLayout({
    children,
    title,
    subtitle,
    leftTitle,
    leftSubtitle,
    maxWidth = 'max-w-md',
    rightPanelPadding = 'p-4 lg:p-8'
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-screen">
            {/* Left Panel - Hero Branding (Desktop only) */}
            <div className="hidden w-1/2 flex-col items-center justify-center bg-gradient-to-br from-[#0c1425] via-[#101d32] to-[#2d525d] p-12 lg:flex">
                <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20">
                    <LuGraduationCap className="h-10 w-10 text-white" />
                </div>
                <h1 className="mb-4 text-4xl font-bold text-white tracking-tight">{leftTitle}</h1>
                <p className="text-center text-lg text-slate-400">
                    {leftSubtitle}
                </p>
            </div>

            {/* Right Panel - Form Container */}
            <div className={`flex w-full flex-col items-center justify-center bg-white ${rightPanelPadding} lg:w-1/2`}>
                <div className={`w-full ${maxWidth} my-0`}>
                    <div className="mb-4 text-left">
                        <h2 className="mb-0 text-3xl font-bold text-secondary text-center lg:text-left">{title}</h2>
                        <p className="text-sm text-slate-500 text-center lg:text-left">{subtitle}</p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
