'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
    LuStar, LuUsers, LuClock, LuCirclePlay,
    LuCircleCheck, LuChevronDown, LuChevronUp,
    LuDownload, LuLayoutGrid, LuGraduationCap, LuFileText
} from 'react-icons/lu';

const curriculum = [
    {
        title: 'Getting Started',
        lessonsCount: 3,
        lessons: [
            { id: 1, title: 'Welcome & Course Overview', duration: '5:30', completed: true, type: 'video' },
            { id: 2, title: 'Setting Up Your Environment', duration: '12:45', completed: true, type: 'video' },
            { id: 3, title: 'Your First Project', duration: '18:20', completed: false, type: 'video' },
        ]
    },
    {
        title: 'HTML & CSS Fundamentals',
        lessonsCount: 4,
        lessons: [
            { id: 4, title: 'HTML Structure & Elements', duration: '22:10', completed: false, type: 'video' },
            { id: 5, title: 'CSS Styling Basics', duration: '25:30', completed: false, type: 'video' },
            { id: 6, title: 'Responsive Design', duration: '20:15', completed: false, type: 'video' },
            { id: 7, title: 'Quiz: HTML & CSS', duration: '15 min', completed: false, type: 'quiz' },
        ]
    },
    {
        title: 'JavaScript Essentials',
        lessonsCount: 3,
        lessons: [
            { id: 8, title: 'Functions & Scope', duration: '24:15', completed: false, type: 'video' },
            { id: 9, title: 'DOM Manipulation', duration: '28:30', completed: false, type: 'video' },
        ]
    }
];

export function CourseDetails() {
    const [openSections, setOpenSections] = useState<number[]>([0, 1]);

    const toggleSection = (idx: number) => {
        if (openSections.includes(idx)) {
            setOpenSections(openSections.filter(i => i !== idx));
        } else {
            setOpenSections([...openSections, idx]);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 relative">
            {/* Dark background for the Hero area */}
            <div className="absolute top-0 left-0 right-0 h-[480px] bg-[#0F172A] z-0"></div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-28 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                    {/* Main Content (Left) */}
                    <div className="lg:col-span-2 space-y-12">
                        {/* Hero Text Section */}
                        <div className="text-white">
                            <span className="bg-emerald-500 text-white text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest mb-4 inline-block">
                                Web Development
                            </span>
                            <h1 className="text-4xl sm:text-5xl font-bold mb-6">Complete Web Development Bootcamp</h1>
                            <p className="text-slate-300 text-lg mb-8 max-w-2xl">
                                Learn HTML, CSS, JavaScript, React, Node.js and more from scratch. Build real projects and become job-ready.
                            </p>

                            <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-slate-300">
                                <div className="flex items-center gap-1">
                                    <LuStar className="text-yellow-400 fill-yellow-400 h-4 w-4" />
                                    <span>4.8 rating</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <LuUsers className="h-4 w-4" />
                                    <span>15,420 students</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <LuClock className="h-4 w-4" />
                                    <span>42h</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <LuLayoutGrid className="h-4 w-4" />
                                    <span>128 lessons</span>
                                </div>
                            </div>

                            <div className="mt-8 text-sm text-slate-400 font-medium">
                                Created by <span className="text-emerald-400 underline cursor-pointer">Sarah Ahmed</span>
                            </div>
                        </div>

                        {/* Curriculum Section */}
                        <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                            <h2 className="text-2xl font-bold text-secondary mb-8">Course Curriculum</h2>
                            <div className="space-y-4">
                                {curriculum.map((section, idx) => (
                                    <div key={idx} className="border border-slate-100 rounded-xl overflow-hidden bg-white shadow-sm">
                                        <button
                                            onClick={() => toggleSection(idx)}
                                            className="w-full flex items-center justify-between p-5 bg-white hover:bg-slate-50 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                <span className="font-bold text-secondary">{section.title}</span>
                                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                    {section.lessonsCount} lessons
                                                </span>
                                            </div>
                                            {openSections.includes(idx) ? <LuChevronUp className="text-slate-400" /> : <LuChevronDown className="text-slate-400" />}
                                        </button>

                                        {openSections.includes(idx) && (
                                            <div className="border-t border-slate-50 py-2">
                                                {section.lessons.map((lesson) => (
                                                    <div key={lesson.id} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors cursor-pointer group">
                                                        <div className="flex items-center gap-3">
                                                            {lesson.completed ? (
                                                                <LuCircleCheck className="h-5 w-5 text-emerald-500" />
                                                            ) : lesson.type === 'quiz' ? (
                                                                <LuFileText className="h-5 w-5 text-slate-400" />
                                                            ) : (
                                                                <LuCirclePlay className="h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" />
                                                            )}
                                                            <span className={`text-[15px] font-medium ${lesson.completed ? 'text-slate-500' : 'text-slate-700'}`}>
                                                                {lesson.title}
                                                            </span>
                                                        </div>
                                                        <span className="text-[13px] font-medium text-slate-400">{lesson.duration}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Instructor Section */}
                        <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                            <h2 className="text-2xl font-bold text-secondary mb-8">Instructor</h2>
                            <div className="flex items-center gap-5">
                                <div className="h-20 w-20 rounded-full bg-emerald-500 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-emerald-500/20">
                                    SA
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-secondary">Sarah Ahmed</h3>
                                    <p className="text-slate-500 font-medium">Expert Instructor • 15,420 students</p>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Sticky Sidebar (Right) */}
                    <div className="relative">
                        <div className="lg:sticky lg:top-24 bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
                            {/* Image Preview placeholder */}
                            <div className="relative h-60 bg-gradient-to-br from-[#1E293B] to-[#0F172A] flex items-center justify-center">
                                <div className="absolute inset-0 bg-black/5"></div>
                            </div>

                            <div className="p-8 space-y-4">
                                <button className="w-full bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                                    Enroll Free
                                </button>

                                <button className="w-full bg-white text-secondary border border-slate-200 font-bold py-4 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                                    <LuDownload className="h-5 w-5" />
                                    Download for Offline
                                </button>

                                <div className="pt-4 space-y-4">
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <LuCircleCheck className="h-5 w-5 text-emerald-500 shrink-0" />
                                        <span className="text-sm font-semibold">Full lifetime access</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <LuGraduationCap className="h-5 w-5 text-emerald-500 shrink-0" />
                                        <span className="text-sm font-semibold">Certificate of completion</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <LuFileText className="h-5 w-5 text-emerald-500 shrink-0" />
                                        <span className="text-sm font-semibold">Text transcripts available</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
