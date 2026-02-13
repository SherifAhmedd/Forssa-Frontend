'use client';

import { useState } from 'react';
import { courses } from '@/data/courses';
import Link from 'next/link';
import { LuSearch, LuArrowRight } from 'react-icons/lu';

export default function CoursesPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const categories = ['All', 'Web Development', 'Data Science', 'UI/UX Design', 'Mobile Apps', 'Digital Marketing', 'Cybersecurity'];

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.author.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <main className="min-h-screen bg-slate-50">
            {/* Header Section */}
            <div className="relative overflow-hidden bg-slate-900 py-20">
                <div className="absolute inset-0 bg-gradient-to-r from-primary to-indigo-600 opacity-90"></div>
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center mix-blend-overlay opacity-20"></div>
                <div className="container relative mx-auto px-4 text-center sm:px-6 lg:px-8">
                    <h1 className="text-4xl font-bold text-white sm:text-5xl">Explore Our Courses</h1>
                    <p className="mt-4 text-xl text-blue-100">Discover the best courses to advance your career.</p>
                </div>
            </div>

            {/* Search and Filter Section */}
            <div className="container mx-auto -mt-10 px-4 sm:px-6 lg:px-8">
                <div className="relative z-10 mx-auto max-w-5xl">
                    {/* Search Bar - Floating Card */}
                    <div className="mb-8 rounded-2xl bg-white p-2 shadow-2xl shadow-indigo-500/10">
                        <div className="relative flex items-center">
                            <div className="flex h-12 w-12 flex-none items-center justify-center rounded-xl text-primary">
                                <LuSearch className="h-6 w-6" />
                            </div>
                            <input
                                type="text"
                                placeholder="What do you want to learn today?"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-14 w-full border-none bg-transparent text-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0"
                            />
                            <button className="mr-2 hidden rounded-xl bg-primary px-6 py-2.5 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.02] sm:block">
                                Search
                            </button>
                        </div>
                    </div>

                    {/* Categories - Scrollable & Modern */}
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${selectedCategory === category
                                    ? 'bg-primary text-white shadow-lg shadow-primary/25 ring-2 ring-primary ring-offset-2'
                                    : 'bg-white text-slate-600 shadow-sm hover:bg-slate-50 hover:shadow-md hover:-translate-y-0.5'
                                    }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Courses Grid */}
            <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {filteredCourses.length > 0 ? (
                        filteredCourses.map((course) => (
                            <div
                                key={course.id}
                                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:shadow-xl"
                            >
                                {/* Card Image */}
                                <div className={`relative h-64 w-full ${course.image}`}>
                                    <div className="absolute right-4 top-4">
                                        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-secondary shadow-sm">
                                            {course.level}
                                        </span>
                                    </div>
                                </div>

                                {/* Card Content */}
                                <div className="p-6">
                                    <div className="mb-2 text-sm font-medium text-primary">{course.category}</div>
                                    <h3 className="mb-2 text-xl font-bold text-secondary">{course.title}</h3>
                                    <p className="mb-4 text-sm text-gray-500">{course.author}</p>
                                    <Link
                                        href={`/courses/${course.id}`}
                                        className="flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.02]"
                                    >
                                        View Course
                                    </Link>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-12 text-center">
                            <div className="mb-4 text-6xl">🔍</div>
                            <h3 className="text-xl font-bold text-slate-900">No courses found</h3>
                            <p className="text-slate-500">Try adjusting your search or category filter.</p>
                            <button
                                onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                                className="mt-4 font-semibold text-primary hover:text-primary-hover"
                            >
                                Clear all filters
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
