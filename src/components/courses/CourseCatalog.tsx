'use client';

import React, { useState } from 'react';
import { LuSearch } from 'react-icons/lu';
import { CourseCard } from './CourseCard';
import { categories, levels } from '@/data/courses';
import { createClient } from '@/utils/supabase/client';

interface CatalogCourse {
    id: string;
    title: string;
    description: string;
    author: string;
    category: string;
    level: string;
    image: string;
    price?: number;
}

export function CourseCatalog() {
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedLevel, setSelectedLevel] = useState('All Levels');
    const [searchQuery, setSearchQuery] = useState('');
    const [userRole, setUserRole] = useState<'guest' | 'student'>('guest');
    const [courses, setCourses] = useState<CatalogCourse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [accountName, setAccountName] = useState('Student');

    React.useEffect(() => {
        const savedRole = localStorage.getItem('userRole') as 'guest' | 'student';
        if (savedRole) setUserRole(savedRole);

        const loadCourses = async () => {
            setIsLoading(true);
            setError(null);
            const supabase = createClient();

            const { data: { user } } = await supabase.auth.getUser();
            let isFinancialAidApproved = false;

            if (user) {
                const resolvedName = user.user_metadata?.full_name
                    || user.email?.split('@')[0]
                    || 'Student';
                setAccountName(String(resolvedName));

                const { data: userDataRecord } = await supabase
                    .from('Users')
                    .select('id')
                    .eq('SupabaseId', user.id)
                    .maybeSingle();

                if (userDataRecord) {
                    const { data: financialAidData } = await supabase
                        .from('FinancialAidDocuments')
                        .select('Status')
                        .eq('UserId', userDataRecord.id)
                        .order('CreatedAt', { ascending: false })
                        .limit(1)
                        .maybeSingle();

                    if (financialAidData?.Status === 'Approved') {
                        isFinancialAidApproved = true;
                    }
                }
            }

            const { data, error: fetchError } = await supabase
                .from('courses')
                .select('id, title, description, instructor_id, price, category, level')
                .order('created_at', { ascending: false });

            if (fetchError) {
                setError(fetchError.message);
                setIsLoading(false);
                return;
            }


            const instructorIds = [...new Set((data || []).map(c => String(c.instructor_id || '')).filter(Boolean))];
            let instructorMap: Record<string, string> = {};

            if (instructorIds.length > 0) {
                const { data: usersBySupabaseId } = await supabase
                    .from('Users')
                    .select('id, SupabaseId, FullName, Email')
                    .in('SupabaseId', instructorIds);

                const { data: usersByInternalId } = await supabase
                    .from('Users')
                    .select('id, SupabaseId, FullName, Email')
                    .in('id', instructorIds);

                const mergedUsers = [...(usersBySupabaseId || []), ...(usersByInternalId || [])];

                if (mergedUsers.length > 0) {
                    instructorMap = mergedUsers.reduce((acc: any, user: any) => {
                        const displayName = user.FullName?.trim()
                            || (user.Email ? String(user.Email).split('@')[0] : '')
                            || 'Instructor';

                        if (user.SupabaseId) {
                            acc[String(user.SupabaseId)] = displayName;
                        }
                        if (user.id) {
                            acc[String(user.id)] = displayName;
                        }
                        return acc;
                    }, {});
                }
            }

            setCourses(
                (data || []).map((course) => ({
                    id: String(course.id),
                    title: String(course.title || ''),
                    author: instructorMap[String(course.instructor_id || '')] || 'Instructor',
                    description: String(course.description || ''),
                    category: String(course.category || 'General'),
                    level: String(course.level || 'All Levels'),
                    price: isFinancialAidApproved ? 0 : Number(course.price ?? 0),
                    image: 'bg-gradient-to-br from-secondary to-sky',
                })),
            );
            setIsLoading(false);
        };

        loadCourses();
    }, []);

    const isStudent = userRole === 'student';

    const filteredCourses = courses.filter((course) => {
        const categoryMatches =
            selectedCategory === 'all' ||
            course.category.toLowerCase().includes(selectedCategory.replace('-', ' '));

        const levelMatches = selectedLevel === 'All Levels' || course.level === selectedLevel;

        const searchMatches =
            course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.category.toLowerCase().includes(searchQuery.toLowerCase());

        return categoryMatches && levelMatches && searchMatches;
    });

    return (
        <div className="flex flex-col min-h-screen bg-white">
            {/* Header Section */}
            <section className="bg-[#0F1720] py-16 text-white">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3 mb-4">
                        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                            {isStudent ? 'My Learning Journey' : 'Course Catalog'}
                        </h1>
                    </div>
                    <p className="mb-8 text-lg text-slate-400">
                        {isStudent
                            ? `Welcome back, ${accountName}! Continue where you left off or explore new courses.`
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
                        <span className="text-sm font-medium text-slate-500">{filteredCourses.length} courses found</span>
                    </div>

                    {/* Course Grid */}
                    {isLoading && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500">
                            Loading courses...
                        </div>
                    )}

                    {!isLoading && error && (
                        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">
                            {error}
                        </div>
                    )}

                    {!isLoading && !error && filteredCourses.length === 0 && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                            No courses found.
                        </div>
                    )}

                    {!isLoading && !error && filteredCourses.length > 0 && (
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {filteredCourses.map((course) => (
                                <CourseCard
                                    key={course.id}
                                    id={course.id}
                                    title={course.title}
                                    author={course.author}
                                    category={course.category}
                                    level={course.level}
                                    tag={course.price === 0 ? 'FREE' : 'PAID'}
                                    image={course.image}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
