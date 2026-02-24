'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { LuBookOpen, LuUsers, LuClock, LuStar, LuTrendingUp, LuSettings, LuLogOut, LuPlus, LuTrash2 } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=Instructor&background=EEF2FF&color=312E81';

export default function InstructorDashboard() {
    const [totalCoursesCount, setTotalCoursesCount] = useState(0);
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalRevenue: 0,
        totalReviews: 0,
    });
    const [myCourses, setMyCourses] = useState<Array<{
        id: string;
        title: string;
        category: string;
        status: string;
        image: string;
    }>>([]);
    const [instructor, setInstructor] = useState({
        name: 'Instructor',
        email: '',
        role: 'Instructor',
        avatar: DEFAULT_AVATAR,
        bio: '',
    });
    const [isLoadingStats, setIsLoadingStats] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const loadDashboardData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const metadata = user.user_metadata || {};
            const role = metadata.role
                ? `${String(metadata.role).charAt(0).toUpperCase()}${String(metadata.role).slice(1)}`
                : 'Instructor';

            setInstructor((prev) => ({
                ...prev,
                name: metadata.full_name || user.email?.split('@')[0] || 'Instructor',
                email: user.email || '',
                role,
                avatar: metadata.avatar_url || prev.avatar,
                bio: metadata.bio || '',
            }));

            // Fetch Stats directly from Supabase for better performance
            try {
                // 1. Total Courses
                const { data: instructorCourses, error: coursesStatsError } = await supabase
                    .from('courses')
                    .select('id, price')
                    .eq('instructor_id', user.id);

                if (!coursesStatsError && instructorCourses) {
                    const courseCount = instructorCourses.length;
                    const courseIds = instructorCourses.map(c => c.id);

                    // 2. Total Students
                    const { count: studentCount, error: enrollError } = await supabase
                        .from('enrollments')
                        .select('*', { count: 'exact', head: true })
                        .in('course_id', courseIds);

                    // 3. Total Revenue
                    // Since Join isn't directly supported in a simple way for summing in client-side Supabase without RPC,
                    // we'll fetch the enrollments and sum up based on the course prices we already have.
                    // Or more efficiently, fetch course_id from enrollments.
                    const { data: enrollmentsData } = await supabase
                        .from('enrollments')
                        .select('course_id')
                        .in('course_id', courseIds);

                    let revenue = 0;
                    if (enrollmentsData) {
                        const priceMap = new Map(instructorCourses.map(c => [c.id, Number(c.price || 0)]));
                        revenue = enrollmentsData.reduce((acc, curr) => acc + (priceMap.get(curr.course_id) || 0), 0);
                    }

                    setStats({
                        totalStudents: studentCount || 0,
                        totalRevenue: revenue,
                        totalReviews: 0, // Placeholder
                    });
                    setTotalCoursesCount(courseCount);
                }
            } catch (error) {
                console.error('Error calculating instructor stats:', error);
            } finally {
                setIsLoadingStats(false);
            }


            const { data: coursesData, error: coursesError } = await supabase
                .from('courses')
                .select('id, title, category, thumbnail_url')
                .eq('instructor_id', user.id)
                .order('created_at', { ascending: false })
                .limit(3);

            if (!coursesError) {
                setMyCourses(
                    (coursesData || []).map((course) => ({
                        id: String(course.id),
                        title: String(course.title || ''),
                        category: String(course.category || 'General'),
                        status: 'Active',
                        image: course.thumbnail_url
                            ? String(course.thumbnail_url)
                            : 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
                    })),
                );
            }
        };

        loadDashboardData();
    }, [supabase.auth]);

    const handleDeleteCourse = async (courseId: string | number) => {
        if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
            return;
        }

        try {
            setIsLoadingStats(true);

            // Get the JWT token from Supabase for authentication
            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;

            const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/Courses/${courseId}`;
            console.log('Attempting to delete course at:', apiUrl);

            const response = await fetch(apiUrl, {
                method: 'DELETE',
                headers: {
                    'Authorization': token ? `Bearer ${token}` : '',
                }
            });

            if (!response.ok) {
                let errorMsg = 'Failed to delete course through backend';
                try {
                    const errorData = await response.json();
                    errorMsg = errorData.message || errorMsg;
                } catch (e) {
                    console.error('Could not parse error response:', e);
                }
                throw new Error(errorMsg);
            }

            setMyCourses(myCourses.filter(c => c.id !== String(courseId)));
            setTotalCoursesCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Delete course error:', err);
            alert(`Failed to delete course: ${err instanceof Error ? err.message : 'Unknown error'}`);
        } finally {
            setIsLoadingStats(false);
        }
    };

    const statsList = [
        {
            label: "Total Students",
            value: stats.totalStudents.toLocaleString(),
            icon: LuUsers,
            color: "bg-blue-100 text-blue-600"
        },
        {
            label: "Total Courses",
            value: String(totalCoursesCount),
            icon: LuBookOpen,
            color: "bg-purple-100 text-purple-600"
        },
        {
            label: "Total Reviews",
            value: stats.totalReviews > 0 ? stats.totalReviews.toFixed(1) : "0",
            icon: LuStar,
            color: "bg-yellow-100 text-yellow-600"
        },
        {
            label: "Total Revenue",
            value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(stats.totalRevenue),
            icon: LuTrendingUp,
            color: "bg-green-100 text-green-600"
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50">

            <main className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Left Column - Dashboard Content */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Welcome Section */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                                <p className="text-slate-500">Welcome back, {instructor.name}!</p>
                            </div>
                            <Link
                                href="/instructor/courses/create"
                                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.02]"
                            >
                                <LuPlus className="h-5 w-5" />
                                <span>Create New Course</span>
                            </Link>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            {statsList.map((stat, index) => (
                                <div key={index} className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100 transition-all hover:shadow-md">
                                    <div className={`mb-3 inline-flex rounded-xl p-3 ${stat.color}`}>
                                        <stat.icon className="h-6 w-6" />
                                    </div>
                                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Courses Section */}
                        <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100">
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-xl font-bold text-slate-900">My Courses</h2>
                                <Link href="/instructor/courses" className="text-sm font-semibold text-primary hover:text-primary-hover">
                                    View All
                                </Link>
                            </div>
                            <div className="space-y-4">
                                {myCourses.length === 0 && (
                                    <div className="rounded-xl border border-slate-100 p-4 text-sm font-medium text-slate-500">
                                        No courses yet. Create your first course.
                                    </div>
                                )}
                                {myCourses.map((course) => (
                                    <div key={course.id} className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition-all hover:border-slate-200 hover:shadow-sm">
                                        <div className="h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                                            <Image
                                                src={course.image}
                                                alt={course.title}
                                                width={96}
                                                height={64}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-slate-900">{course.title}</h3>
                                            <div className="mt-1 flex items-center gap-3 text-sm text-slate-500">
                                                <span>{course.category}</span>
                                            </div>
                                        </div>
                                        <div className={`rounded-full px-3 py-1 text-xs font-semibold ${course.status === 'Active'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-slate-100 text-slate-600'
                                            }`}>
                                            {course.status}
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleDeleteCourse(course.id);
                                            }}
                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete Course"
                                        >
                                            <LuTrash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Profile Section */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-6">
                            {/* Profile Card */}
                            <div className="overflow-hidden rounded-3xl bg-white text-center shadow-lg border border-slate-100">
                                <div className="h-32 bg-gradient-to-br from-primary to-primary-hover"></div>
                                <div className="px-6 pb-6">
                                    <div className="relative -mt-16 mb-4 inline-block">
                                        <div className="absolute inset-0 rounded-full bg-white opacity-20 blur-sm"></div>
                                        <Image
                                            src={instructor.avatar}
                                            alt={instructor.name}
                                            width={128}
                                            height={128}
                                            className="relative h-32 w-32 rounded-full border-4 border-white shadow-md object-cover"
                                        />
                                    </div>
                                    <h2 className="text-xl font-bold text-slate-900">{instructor.name}</h2>
                                    <p className="text-sm font-medium text-primary">{instructor.role}</p>

                                    <p className="mt-4 text-sm text-slate-500 leading-relaxed">
                                        {instructor.bio}
                                    </p>

                                    {/* Email */}
                                    {instructor.email && (
                                        <p className="mt-3 text-xs text-slate-400 font-medium truncate">
                                            {instructor.email}
                                        </p>
                                    )}

                                    <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6">
                                        <div className="text-center">
                                            <span className="block text-xl font-bold text-slate-900">{totalCoursesCount}</span>
                                            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Courses</span>
                                        </div>
                                        <div className="text-center">
                                            <span className="block text-xl font-bold text-slate-900">4.8</span>
                                            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Rating</span>
                                        </div>
                                    </div>


                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </main>

        </div>
    );
}
