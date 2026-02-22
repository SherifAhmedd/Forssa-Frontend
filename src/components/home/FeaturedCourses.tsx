'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LuArrowRight } from 'react-icons/lu';
import { CourseCard } from '@/components/courses/CourseCard';
import { createClient } from '@/utils/supabase/client';

export function FeaturedCourses() {
    const [courses, setCourses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    const prefix = pathname.startsWith('/instructor') ? '/instructor' : '/student';

    useEffect(() => {
        const loadFeaturedCourses = async () => {
            const supabase = createClient();
            const { data, error } = await supabase
                .from('courses')
                .select('id, title, instructor_id, price, category, level')
                .limit(6)
                .order('created_at', { ascending: false });

            if (!error && data) {
                // Fetch instructor names
                const instructorIds = [...new Set(data.map(c => String(c.instructor_id || '')).filter(Boolean))];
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

                setCourses(data.map(c => ({
                    id: c.id,
                    title: c.title,
                    author: instructorMap[String(c.instructor_id || '')] || 'Instructor',
                    category: String(c.category || 'General'),
                    level: String(c.level || 'All Levels'),
                    tag: Number(c.price ?? 0) === 0 ? 'FREE' : 'PAID',
                    image: 'bg-gradient-to-br from-secondary to-sky'
                })));
            }
            setIsLoading(false);
        };

        loadFeaturedCourses();
    }, []);

    return (
        <section id="courses" className="bg-white py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-12 flex items-end justify-between">
                    <div className="max-w-2xl">
                        <h2 className="mb-4 text-3xl font-bold text-secondary">Featured Courses</h2>
                        <p className="text-gray-500">Popular courses loved by our community</p>
                    </div>
                    <Link
                        href={`${prefix}/courses`}
                        className="hidden items-center text-primary hover:text-primary-hover sm:flex"
                    >
                        See All Courses
                        <LuArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {isLoading ? (
                        <div className="col-span-full py-12 text-center text-slate-400">Loading courses...</div>
                    ) : courses.length > 0 ? (
                        courses.map((course) => (
                            <CourseCard key={course.id} {...course} />
                        ))
                    ) : (
                        <div className="col-span-full py-12 text-center text-slate-400">No courses available yet.</div>
                    )}
                </div>
                <div className="mt-8 flex justify-center sm:hidden">
                    <Link
                        href={`${prefix}/courses`}
                        className="flex items-center text-primary hover:text-primary-hover"
                    >
                        See All Courses
                        <LuArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
