'use client';

import React, { useState } from 'react';
import { LuSearch } from 'react-icons/lu';
import { CourseCard } from './CourseCard';
import { courses as initialCourses, categories, levels } from '@/data/courses';

export function CourseCatalog() {
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedLevel, setSelectedLevel] = useState('All Levels');
    const [searchQuery, setSearchQuery] = useState('');
    const [userRole, setUserRole] = useState<'guest' | 'student'>('guest');

    React.useEffect(() => {
        const savedRole = localStorage.getItem('userRole') as 'guest' | 'student';
        if (savedRole) setUserRole(savedRole);
    }, []);

    const isStudent = userRole === 'student';

    return (
        <div className="flex flex-col min-h-screen bg-white">
            {/* Header Section */}
            <section className="bg-[#0F172A] py-16 text-white">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-4">
                        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                            {isStudent ? 'My Learning Journey' : 'Course Catalog'}
                        </h1>
                        {isStudent && (
                            <span className="bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mt-2">
                                Student Mode
                            </span>
                        )}
                    </div>
                    <p className="mb-8 text-lg text-slate-400">
                        {isStudent
                            ? 'Welcome back, Student! Continue where you left off or explore new courses.'
                            : 'All courses are 100% free. Browse and start learning today.'}
                    </p>

                    <div className="relative max-w-xl">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <LuSearch className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full rounded-xl border-none bg-white py-4 pl-11 pr-4 text-secondary placeholder:text-slate-400 focus:ring-2 focus:ring-primary"
                            placeholder="Search courses, topics, or instructors..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </section>

            {/* Filters & Grid Section */}
            <section className="py-12">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Category Filter */}
                    <div className="mb-10">
                        <h3 className="mb-4 text-sm font-semibold text-slate-500 uppercase tracking-wider">Category</h3>
                        <div className="flex flex-wrap gap-3">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${selectedCategory === cat.id
                                        ? 'bg-primary text-white'
                                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                        }`}
                                >
                                    {cat.icon && <cat.icon className="h-4 w-4" />}
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Level Filter */}
                    <div className="mb-10">
                        <h3 className="mb-4 text-sm font-semibold text-slate-500 uppercase tracking-wider">Level</h3>
                        <div className="flex flex-wrap gap-3">
                            {levels.map((level) => (
                                <button
                                    key={level}
                                    onClick={() => setSelectedLevel(level)}
                                    className={`rounded-full px-5 py-2 text-sm font-medium transition-all ${selectedLevel === level
                                        ? 'bg-primary text-white'
                                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                        }`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-8 flex items-center justify-between border-b border-gray-100 pb-4">
                        <span className="text-sm font-medium text-slate-500">6 courses found</span>
                    </div>

                    {/* Course Grid */}
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {initialCourses.map((course) => (
                            <CourseCard key={course.id} {...course} />
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
