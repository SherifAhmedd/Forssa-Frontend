'use client';

import { courses } from '@/data/courses';
import { notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import { LuPlay, LuClock, LuBookOpen, LuUser, LuCheck } from 'react-icons/lu';
// ... later in the file
<LuCheck className="h-5 w-5" />

import { useState } from 'react';
import { LuChevronDown, LuChevronUp, LuLock } from 'react-icons/lu';

export default function CourseDetailPage() {
    const params = useParams();
    const courseId = Number(params.courseId);
    const course = courses.find((c) => c.id === courseId);

    if (!course) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero Section */}
            <div className={`relative py-20 ${course.image} text-white`}>
                <div className="absolute inset-0 bg-black/30"></div>
                <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-4xl">
                        <div className="mb-4 inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-sm font-medium backdrop-blur-sm">
                            {course.category}
                        </div>
                        <h1 className="mb-4 text-4xl font-bold sm:text-5xl">{course.title}</h1>
                        <p className="mb-8 text-xl text-white/90">{course.description}</p>

                        <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
                            <div className="flex items-center gap-2">
                                <LuUser className="h-5 w-5" />
                                {course.author}
                            </div>
                            <div className="flex items-center gap-2">
                                <LuBookOpen className="h-5 w-5" />
                                {course.modules.length} Modules
                            </div>
                            <div className="flex items-center gap-2">
                                <LuCheck className="h-5 w-5" />
                                {course.level}
                            </div>
                        </div>

                        <div className="mt-8 flex gap-4">
                            <button className="rounded-xl bg-white px-8 py-3.5 font-bold text-primary shadow-lg transition-transform hover:scale-105">
                                Start Learning Now
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        <div className="mb-8 rounded-2xl bg-white p-8 shadow-sm">
                            <h2 className="mb-4 text-2xl font-bold text-slate-900">About This Course</h2>
                            <p className="leading-relaxed text-slate-600">{course.description}</p>
                            <p className="mt-4 leading-relaxed text-slate-600">
                                This course is designed to take you from beginner to advanced. You will learn through practical examples and hands-on projects.
                            </p>
                        </div>

                        <div className="rounded-2xl bg-white p-8 shadow-sm">
                            <h2 className="mb-6 text-2xl font-bold text-slate-900">Course Content</h2>
                            <div className="space-y-4">
                                {course.modules.length > 0 ? (
                                    course.modules.map((module) => (
                                        <ModuleItem key={module.id} module={module} />
                                    ))
                                ) : (
                                    <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-slate-500">
                                        <p>Course content is being updated. Check back soon!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-sm">
                            <h3 className="mb-4 text-lg font-bold text-slate-900">What you'll learn</h3>
                            <ul className="space-y-3">
                                <li className="flex items-start gap-3 text-slate-600">
                                    <LuCheck className="mt-1 h-5 w-5 shrink-0 text-primary" />
                                    <span>Master contents of {course.title}</span>
                                </li>
                                <li className="flex items-start gap-3 text-slate-600">
                                    <LuCheck className="mt-1 h-5 w-5 shrink-0 text-primary" />
                                    <span>Build real-world projects</span>
                                </li>
                                <li className="flex items-start gap-3 text-slate-600">
                                    <LuCheck className="mt-1 h-5 w-5 shrink-0 text-primary" />
                                    <span>Get certified upon completion</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ModuleItem({ module }: { module: any }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="rounded-xl border border-slate-200 overflow-hidden">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex w-full items-center justify-between bg-slate-50 px-6 py-4 text-left font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
            >
                <div className="flex items-center gap-3">
                    {isOpen ? <LuChevronUp className="h-5 w-5 text-slate-500" /> : <LuChevronDown className="h-5 w-5 text-slate-500" />}
                    <span>{module.title}</span>
                </div>
                <span className="text-sm text-slate-500">{module.lessons.length} Lessons</span>
            </button>

            {isOpen && (
                <div className="divide-y divide-slate-100 bg-white">
                    {module.lessons.map((lesson: any) => (
                        <div key={lesson.id} className="flex items-center justify-between px-6 py-3 hover:bg-slate-50">
                            <div className="flex items-center gap-3 text-slate-700">
                                <LuPlay className="h-5 w-5 text-primary" />
                                <span className="text-sm font-medium">{lesson.title}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <LuClock className="h-4 w-4" />
                                <span>{lesson.duration}</span>
                                <LuLock className="ml-2 h-4 w-4 text-slate-400" />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
