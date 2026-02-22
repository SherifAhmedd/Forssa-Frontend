'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LuFlame, LuBookOpen, LuMedal, LuClock, LuTarget, LuArrowRight } from 'react-icons/lu';
import { CourseCard } from '@/components/courses/CourseCard';
import { createClient } from '@/utils/supabase/client';

interface DashboardCourse {
    id: string;
    title: string;
    author: string;
    category: string;
    level: string;
    tag: string;
    image: string;
}

export default function DashboardPage() {
    const [studentName, setStudentName] = useState('Student');
    const [continueCourses, setContinueCourses] = useState<DashboardCourse[]>([]);
    const [loadingCourses, setLoadingCourses] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const loadUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setStudentName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student');
            }
        };

        const loadCourses = async () => {
            setLoadingCourses(true);

            const { data: coursesData } = await supabase
                .from('courses')
                .select('id, title, description, instructor_id, price, category, level')
                .order('created_at', { ascending: false })
                .limit(3);

            if (coursesData && coursesData.length > 0) {
                const mapped: DashboardCourse[] = await Promise.all(
                    coursesData.map(async (c) => {
                        // Fetch instructor name
                        let authorName = 'Instructor';
                        if (c.instructor_id) {
                            let { data: userData } = await supabase
                                .from('Users')
                                .select('FullName, Email')
                                .eq('SupabaseId', c.instructor_id)
                                .single();

                            if (!userData) {
                                const { data: userByInternalId } = await supabase
                                    .from('Users')
                                    .select('FullName, Email')
                                    .eq('id', String(c.instructor_id))
                                    .single();
                                userData = userByInternalId;
                            }

                            if (userData) {
                                authorName = userData.FullName?.trim()
                                    || (userData.Email ? userData.Email.split('@')[0] : null)
                                    || 'Instructor';
                            }
                        }

                        return {
                            id: c.id,
                            title: c.title || 'Untitled Course',
                            author: authorName,
                            category: c.category || 'General',
                            level: c.level || 'All Levels',
                            tag: Number(c.price ?? 0) === 0 ? 'FREE' : 'PAID',
                            image: 'bg-gradient-to-br from-secondary to-sky',
                        };
                    })
                );
                setContinueCourses(mapped);
            }

            setLoadingCourses(false);
        };

        loadUser();
        loadCourses();
    }, [supabase]);

    const stats = [
        { label: 'Study Streak', value: '12 days', icon: LuFlame, color: 'text-orange-500', bg: 'bg-orange-50', dots: true },
        { label: 'Courses', value: '3', icon: LuBookOpen, color: 'text-green-500', bg: 'bg-green-50' },
        { label: 'Certificates', value: '2', icon: LuMedal, color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'Hours Learned', value: '48h', icon: LuClock, color: 'text-secondary', bg: 'bg-slate-100' },
    ];

    return (
        <div className="flex min-h-screen flex-col bg-slate-50/50">
            {/* Header */}
            <section className="bg-white py-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-4xl font-bold text-secondary">Dashboard</h1>
                    <p className="text-slate-500 mt-1 text-lg">Welcome back, {studentName}!</p>
                </div>
            </section>

            <section className="py-8">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {stats.map((stat, idx) => (
                            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className={`p-2 rounded-lg ${stat.bg}`}>
                                        <stat.icon className={`h-5 w-5 ${stat.color}`} />
                                    </div>
                                    <span className="text-sm font-semibold text-slate-400">{stat.label}</span>
                                </div>
                                <div className="text-3xl font-bold text-secondary mb-2">{stat.value}</div>
                                {stat.dots && (
                                    <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5, 6].map((i) => (
                                            <div key={i} className={`h-2 w-2 rounded-full ${i <= 5 ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Learning Path Section */}
                    <div className="bg-[#F0FDF4] p-8 rounded-2xl border border-emerald-100 mb-12">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-emerald-500 p-2 rounded-full">
                                    <LuTarget className="h-5 w-5 text-white" />
                                </div>
                                <h2 className="text-xl font-bold text-secondary">Your Learning Path</h2>
                            </div>
                            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">In Progress</span>
                        </div>

                        <p className="text-slate-600 mb-6 font-medium">Web Development: Start from zero → Job ready</p>

                        <div className="w-full bg-secondary h-2.5 rounded-full overflow-hidden mb-3">
                            <div className="bg-emerald-500 h-full w-[45%]" />
                        </div>

                        <div className="text-sm font-semibold text-slate-400">
                            45% complete • 4 of 8 milestones reached
                        </div>
                    </div>

                    {/* Continue Learning Grid */}
                    <div className="mb-8 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-secondary">Continue Learning</h2>
                        <Link href="/student/courses" className="text-primary font-bold hover:text-primary-hover flex items-center gap-1 group">
                            Browse More <LuArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>

                    {loadingCourses ? (
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 mb-12">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
                            ))}
                        </div>
                    ) : continueCourses.length === 0 ? (
                        <div className="mb-12 rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
                            <LuBookOpen className="mx-auto mb-4 h-10 w-10 text-slate-300" />
                            <p className="font-semibold text-slate-500">No courses available yet.</p>
                            <Link href="/student/courses" className="mt-3 inline-block text-sm font-bold text-primary hover:text-primary-hover">
                                Browse the catalog →
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 mb-12">
                            {continueCourses.map((course) => (
                                <CourseCard key={course.id} {...course} />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

