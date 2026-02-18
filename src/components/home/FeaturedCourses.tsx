import React from 'react';
import Link from 'next/link';
import { LuArrowRight } from 'react-icons/lu';
import { CourseCard } from '@/components/courses/CourseCard';
import { courses } from '@/data/courses';

export function FeaturedCourses() {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    const prefix = pathname.startsWith('/instructor') ? '/instructor' : '/student';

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
                    {courses.slice(0, 6).map((course) => (
                        <CourseCard key={course.id} {...course} />
                    ))}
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
