'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { LuBookOpen, LuUsers, LuClock, LuStar, LuTrendingUp, LuPlus, LuTrash2 } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=Instructor&background=EEF2FF&color=312E81';

interface FollowedStudentCertificateUpdate {
    id: string;
    studentId: string;
    studentName: string;
    courseId: string;
    courseTitle: string;
    completedAt: string | null;
}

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
    const [followedStudentUpdates, setFollowedStudentUpdates] = useState<FollowedStudentCertificateUpdate[]>([]);
    const [isFollowedStudentUpdatesLoading, setIsFollowedStudentUpdatesLoading] = useState(true);
    const supabase = createClient();

    const formatRelativeDate = (value: string | null) => {
        if (!value) return 'Recently';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return 'Recently';
        return date.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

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

            // Follow feed: students that this instructor follows -> newly earned certificates
            try {
                setIsFollowedStudentUpdatesLoading(true);

                const { data: currentUserRecord } = await supabase
                    .from('Users')
                    .select('id')
                    .eq('SupabaseId', user.id)
                    .maybeSingle();

                const currentUserInternalId = String(currentUserRecord?.id || '').trim();

                const followerFilters = [
                    `follower_id.eq.${user.id}`,
                    currentUserInternalId ? `follower_id.eq.${currentUserInternalId}` : '',
                ].filter(Boolean).join(',');

                if (!followerFilters) {
                    setFollowedStudentUpdates([]);
                } else {
                    const { data: followsData, error: followsError } = await supabase
                        .from('follows')
                        .select('following_id, created_at')
                        .or(followerFilters)
                        .order('created_at', { ascending: false });

                    if (followsError || !followsData?.length) {
                        setFollowedStudentUpdates([]);
                    } else {
                        const followedIds = Array.from(new Set(
                            followsData
                                .map((entry) => String(entry.following_id || '').trim())
                                .filter(Boolean)
                        ));

                        if (followedIds.length === 0) {
                            setFollowedStudentUpdates([]);
                        } else {
                            const [usersByInternalRes, usersBySupabaseRes] = await Promise.all([
                                supabase
                                    .from('Users')
                                    .select('id, SupabaseId, FullName, Email, Role')
                                    .in('id', followedIds),
                                supabase
                                    .from('Users')
                                    .select('id, SupabaseId, FullName, Email, Role')
                                    .in('SupabaseId', followedIds),
                            ]);

                            const mergedStudents = new Map<string, any>();
                            [...(usersByInternalRes.data || []), ...(usersBySupabaseRes.data || [])].forEach((record) => {
                                const roleValue = String(record.Role || '').toLowerCase();
                                if (roleValue && !roleValue.includes('student')) return;

                                const key = String(record.id || record.SupabaseId || '');
                                if (!key) return;
                                mergedStudents.set(key, record);
                            });

                            const studentRecords = Array.from(mergedStudents.values());
                            const studentInternalIds = Array.from(new Set(
                                studentRecords
                                    .map((record) => String(record.id || '').trim())
                                    .filter(Boolean)
                            ));

                            if (studentInternalIds.length === 0) {
                                setFollowedStudentUpdates([]);
                            } else {
                                const { data: enrollmentsData } = await supabase
                                    .from('enrollments')
                                    .select('student_id, course_id')
                                    .in('student_id', studentInternalIds);

                                const enrollments = enrollmentsData || [];
                                const enrolledCourseIds = Array.from(new Set(enrollments.map((row) => String(row.course_id)).filter(Boolean)));

                                if (enrolledCourseIds.length === 0) {
                                    setFollowedStudentUpdates([]);
                                } else {
                                    const { data: modulesData } = await supabase
                                        .from('modules')
                                        .select('id, course_id')
                                        .in('course_id', enrolledCourseIds);

                                    const modules = modulesData || [];
                                    const moduleIds = Array.from(new Set(modules.map((row) => String(row.id)).filter(Boolean)));

                                    if (moduleIds.length === 0) {
                                        setFollowedStudentUpdates([]);
                                    } else {
                                        const { data: lessonsData } = await supabase
                                            .from('lessons')
                                            .select('id, module_id')
                                            .in('module_id', moduleIds);

                                        const lessons = lessonsData || [];
                                        if (lessons.length === 0) {
                                            setFollowedStudentUpdates([]);
                                        } else {
                                            const lessonIds = lessons.map((row) => String(row.id)).filter(Boolean);
                                            const { data: progressData } = await supabase
                                                .from('lesson_progress')
                                                .select('user_id, lesson_id, completed_at, is_completed')
                                                .in('user_id', studentInternalIds)
                                                .in('lesson_id', lessonIds)
                                                .eq('is_completed', true);

                                            const progress = progressData || [];
                                            const moduleToCourse = new Map<string, string>();
                                            modules.forEach((row) => {
                                                moduleToCourse.set(String(row.id), String(row.course_id));
                                            });

                                            const courseLessons = new Map<string, string[]>();
                                            lessons.forEach((row) => {
                                                const courseId = moduleToCourse.get(String(row.module_id));
                                                if (!courseId) return;
                                                const current = courseLessons.get(courseId) || [];
                                                current.push(String(row.id));
                                                courseLessons.set(courseId, current);
                                            });

                                            const studentCourseProgress = new Map<string, { lessons: Set<string>; latest: string | null }>();
                                            progress.forEach((row) => {
                                                const studentId = String(row.user_id);
                                                const lessonId = String(row.lesson_id);
                                                const courseId = (() => {
                                                    const lesson = lessons.find((item) => String(item.id) === lessonId);
                                                    if (!lesson) return '';
                                                    return moduleToCourse.get(String(lesson.module_id)) || '';
                                                })();

                                                if (!courseId) return;

                                                const key = `${studentId}::${courseId}`;
                                                const current = studentCourseProgress.get(key) || { lessons: new Set<string>(), latest: null };
                                                current.lessons.add(lessonId);

                                                const completedAt = row.completed_at ? String(row.completed_at) : null;
                                                if (completedAt && (!current.latest || new Date(completedAt).getTime() > new Date(current.latest).getTime())) {
                                                    current.latest = completedAt;
                                                }

                                                studentCourseProgress.set(key, current);
                                            });

                                            const { data: coursesData } = await supabase
                                                .from('courses')
                                                .select('id, title')
                                                .in('id', enrolledCourseIds);

                                            const courseTitleMap = new Map<string, string>();
                                            (coursesData || []).forEach((row) => {
                                                courseTitleMap.set(String(row.id), String(row.title || 'Untitled Course'));
                                            });

                                            const studentNameMap = new Map<string, string>();
                                            studentRecords.forEach((record) => {
                                                const name = String(record.FullName || '').trim()
                                                    || String(record.Email || '').split('@')[0]
                                                    || 'Student';
                                                const internalId = String(record.id || '').trim();
                                                if (internalId) {
                                                    studentNameMap.set(internalId, name);
                                                }
                                            });

                                            const updates: FollowedStudentCertificateUpdate[] = [];
                                            enrollments.forEach((row) => {
                                                const studentId = String(row.student_id || '');
                                                const courseId = String(row.course_id || '');
                                                if (!studentId || !courseId) return;

                                                const courseLessonIds = courseLessons.get(courseId) || [];
                                                if (courseLessonIds.length === 0) return;

                                                const progressKey = `${studentId}::${courseId}`;
                                                const progressRecord = studentCourseProgress.get(progressKey);
                                                if (!progressRecord) return;

                                                const isComplete = courseLessonIds.every((lessonId) => progressRecord.lessons.has(lessonId));
                                                if (!isComplete) return;

                                                updates.push({
                                                    id: `${studentId}-${courseId}`,
                                                    studentId,
                                                    studentName: studentNameMap.get(studentId) || 'Student',
                                                    courseId,
                                                    courseTitle: courseTitleMap.get(courseId) || 'Untitled Course',
                                                    completedAt: progressRecord.latest,
                                                });
                                            });

                                            updates.sort((a, b) => {
                                                const aTime = a.completedAt ? new Date(a.completedAt).getTime() : 0;
                                                const bTime = b.completedAt ? new Date(b.completedAt).getTime() : 0;
                                                return bTime - aTime;
                                            });

                                            setFollowedStudentUpdates(updates.slice(0, 8));
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            } catch (error) {
                console.error('Failed to load followed students certificate updates:', error);
                setFollowedStudentUpdates([]);
            } finally {
                setIsFollowedStudentUpdatesLoading(false);
            }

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
                <div className="space-y-8">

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
            </main>

        </div>
    );
}
