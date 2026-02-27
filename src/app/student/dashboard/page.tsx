'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LuFlame, LuBookOpen, LuMedal, LuClock, LuTarget, LuArrowRight } from 'react-icons/lu';
import { CourseCard } from '@/components/courses/CourseCard';
import { createClient } from '@/utils/supabase/client';
import { FinancialAidBanner } from '@/components/student/FinancialAidBanner';
import { SuccessStoryBanner } from '@/components/student/SuccessStoryBanner';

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
    const [stats, setStats] = useState([
        { label: 'Total Points', value: '0', icon: LuMedal, color: 'text-amber-500', bg: 'bg-amber-50' },
        { label: 'Study Streak', value: '0 days', icon: LuFlame, color: 'text-orange-500', bg: 'bg-orange-50', dots: true, activeDots: 0 },
        { label: 'Courses', value: '0', icon: LuBookOpen, color: 'text-green-500', bg: 'bg-green-50' },
        { label: 'Certificates', value: '0', icon: LuMedal, color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'Hours Learned', value: '0h', icon: LuClock, color: 'text-secondary', bg: 'bg-slate-100' },
    ]);
    const [learningPath, setLearningPath] = useState<{ course: any, progress: number, completedCount: number, totalCount: number } | null>(null);
    const [continueCourses, setContinueCourses] = useState<DashboardCourse[]>([]);
    const [financialAidStatus, setFinancialAidStatus] = useState({ approved: false, pending: false });
    const [canSubmitStory, setCanSubmitStory] = useState(false);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const loadDashboardData = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setLoading(false);
                return;
            }

            console.log('--- Dashboard Debug ---');
            console.log('Supabase User ID:', user.id);

            // 0. Fetch internal user record
            const { data: userDataRecord, error: userError } = await supabase
                .from('Users')
                .select('id, FullName, Email')
                .eq('SupabaseId', user.id)
                .maybeSingle();

            if (userError || !userDataRecord) {
                console.error('Internal user not found for ID:', user.id, userError);
                // Fallback to student name from metadata if record not found
                setStudentName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student');
                setLoading(false);
                return;
            }

            const internalUserId = userDataRecord.id;
            console.log('Internal User ID:', internalUserId);
            const resolvedName = userDataRecord.FullName || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student';
            setStudentName(resolvedName);

            // 0.5 Fetch Financial Aid Status
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.access_token) {
                    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                    const aidRes = await fetch(`${apiUrl}/api/financial-aid/status`, {
                        headers: { 'Authorization': `Bearer ${session.access_token}` }
                    });
                    if (aidRes.ok) {
                        const aidData = await aidRes.json();
                        setFinancialAidStatus({
                            approved: aidData.data?.isApproved || false,
                            pending: aidData.data?.isPending || false
                        });
                    }
                }
            } catch (e) {
                console.error('Financial Aid check error:', e);
            }

            // 0.6 Fetch Success Story Eligibility
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.access_token) {
                    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                    const storyRes = await fetch(`${apiUrl}/api/SuccessStories/can-submit`, {
                        headers: { 'Authorization': `Bearer ${session.access_token}` }
                    });
                    if (storyRes.ok) {
                        const storyData = await storyRes.json();
                        setCanSubmitStory(storyData.data?.canSubmit || false);
                    }
                }
            } catch (e) {
                console.error('Success story check error:', e);
            }

            // 1. Fetch Enrollments
            const { data: enrollments, error: enrollError } = await supabase
                .from('enrollments')
                .select('course_id, created_at')
                .eq('student_id', internalUserId);

            if (enrollError) console.error('Enrollment fetch error:', enrollError);
            console.log('Enrollments found:', enrollments?.length || 0);

            const enrolledCourseIds = (enrollments || []).map(e => e.course_id);

            // 2. Fetch Progress
            const { data: progress, error: progressError } = await supabase
                .from('lesson_progress')
                .select('lesson_id, completed_at')
                .eq('user_id', internalUserId)
                .eq('is_completed', true);

            if (progressError) console.error('Progress fetch error:', progressError);
            console.log('Lessons completed:', progress?.length || 0);

            const completedLessonIds = new Set((progress || []).map(p => p.lesson_id));

            // 3. Fetch Enrolled Courses detail
            if (enrolledCourseIds.length > 0) {
                const { data: coursesData } = await supabase
                    .from('courses')
                    .select('id, title, instructor_id, price, category, level')
                    .in('id', enrolledCourseIds);

                if (coursesData) {
                    const mapped: DashboardCourse[] = await Promise.all(
                        coursesData.map(async (c) => {
                            let authorName = 'Instructor';
                            const { data: userData } = await supabase
                                .from('Users')
                                .select('FullName, Email')
                                .or(`SupabaseId.eq.${c.instructor_id},id.eq.${c.instructor_id}`)
                                .maybeSingle();

                            if (userData) {
                                authorName = userData.FullName?.trim() || userData.Email?.split('@')[0] || 'Instructor';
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

                    // Calculate Learning Path (Last Enrolled)
                    const lastEnrollment = enrollments?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
                    if (lastEnrollment) {
                        const currentLearningCourse = coursesData.find(c => c.id === lastEnrollment.course_id);
                        if (currentLearningCourse) {
                            // Get all lessons for this course to calculate progress
                            const { data: modules } = await supabase.from('modules').select('id').eq('course_id', currentLearningCourse.id);
                            const moduleIds = (modules || []).map(m => m.id);
                            const { data: allLessons } = await supabase.from('lessons').select('id').in('module_id', moduleIds);

                            const totalLessonsForCourse = allLessons?.length || 0;
                            const completedLessonsForCourse = (progress || []).filter(p => allLessons?.some(l => l.id === p.lesson_id)).length;
                            const progressPercent = totalLessonsForCourse > 0 ? Math.round((completedLessonsForCourse / totalLessonsForCourse) * 100) : 0;

                            setLearningPath({
                                course: currentLearningCourse,
                                progress: progressPercent,
                                completedCount: completedLessonsForCourse,
                                totalCount: totalLessonsForCourse
                            });
                        }
                    }
                }

                // 4. Calculate Certificates (Directly from Supabase for better performance)
                let certificateCount = 0;
                try {
                    if (enrolledCourseIds.length > 0) {
                        // Get all modules and lessons for all enrolled courses
                        const { data: allModules } = await supabase.from('modules').select('id, course_id').in('course_id', enrolledCourseIds);
                        const moduleIds = (allModules || []).map(m => m.id);

                        if (moduleIds.length > 0) {
                            const { data: allLessons } = await supabase.from('lessons').select('id, module_id').in('module_id', moduleIds);


                            // Group lessons by course
                            const courseLessonGroups: Record<string, string[]> = {};
                            (allModules || []).forEach(m => {
                                if (!courseLessonGroups[m.course_id]) courseLessonGroups[m.course_id] = [];
                            });

                            (allLessons || []).forEach(l => {
                                const mod = (allModules || []).find(m => m.id === l.module_id);
                                if (mod) {
                                    courseLessonGroups[mod.course_id].push(l.id);
                                }
                            });

                            // Count fully completed courses
                            Object.values(courseLessonGroups).forEach(lessonIds => {
                                if (lessonIds.length > 0 && lessonIds.every(id => completedLessonIds.has(id))) {
                                    certificateCount++;
                                }
                            });
                        }
                    }
                } catch (e) {
                    console.error('Certificate calculation error:', e);
                }

                // 5. Fetch Points from Backend
                let userPoints = 0;
                try {
                    const { data: { session } } = await supabase.auth.getSession();
                    if (session?.access_token) {
                        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                        const pointsResponse = await fetch(`${apiUrl}/api/UserProgress/points`, {
                            headers: { 'Authorization': `Bearer ${session.access_token}` }
                        });
                        if (pointsResponse.ok) {
                            const pointsData = await pointsResponse.json();
                            userPoints = pointsData.data?.points || 0;
                        }
                    }
                } catch (e) {
                    console.error('Points fetch error:', e);
                }

                // Hours Learned
                let totalMinutes = 0;
                if (completedLessonIds.size > 0) {
                    const { data: lessons } = await supabase.from('lessons').select('duration').in('id', Array.from(completedLessonIds));
                    (lessons || []).forEach(l => {
                        const parts = (l.duration || '0:00').split(':');
                        if (parts.length === 2) {
                            totalMinutes += parseInt(parts[0]) + (parseInt(parts[1]) / 60);
                        } else if (parts.length === 3) {
                            totalMinutes += (parseInt(parts[0]) * 60) + parseInt(parts[1]) + (parseInt(parts[2]) / 60);
                        }
                    });
                }
                const totalHours = Math.round(totalMinutes / 60);

                // Streak calculation (simple version)
                const completionDates = (progress || []).map(p => new Date(p.completed_at).toDateString());
                const uniqueDates = Array.from(new Set(completionDates)).length;

                setStats([
                    { label: 'Total Points', value: userPoints.toString(), icon: LuMedal, color: 'text-amber-500', bg: 'bg-amber-50' },
                    { label: 'Study Streak', value: `${uniqueDates} days`, icon: LuFlame, color: 'text-orange-500', bg: 'bg-orange-50', dots: true, activeDots: Math.min(uniqueDates, 6) },
                    { label: 'Courses', value: enrolledCourseIds.length.toString(), icon: LuBookOpen, color: 'text-green-500', bg: 'bg-green-50' },
                    { label: 'Certificates', value: certificateCount.toString(), icon: LuMedal, color: 'text-blue-500', bg: 'bg-blue-50' },
                    { label: 'Hours Learned', value: totalHours > 0 ? `${totalHours}h` : (totalMinutes >= 1 ? `${Math.round(totalMinutes)}m` : `${Math.round(totalMinutes * 60)}s`), icon: LuClock, color: 'text-secondary', bg: 'bg-slate-100' },
                ]);
            }

            setLoading(false);
        };

        loadDashboardData();
    }, [supabase]);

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
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                        {stats.map((stat: any, idx) => {
                            const isPoints = stat.label === 'Total Points';
                            const isAchiever = isPoints && parseInt(stat.value) >= 100;

                            return (
                                <div
                                    key={idx}
                                    className={`bg-white p-6 rounded-2xl border shadow-sm transition-all hover:shadow-md relative overflow-hidden ${isAchiever ? 'border-primary shadow-[0_0_20px_rgba(65,105,225,0.15)] bg-gradient-to-br from-white to-primary/5' : 'border-slate-100'}`}
                                >
                                    {isAchiever && (
                                        <div className="absolute top-0 right-0 tr-x-1/3 -tr-y-1/3 w-16 h-16 bg-primary opacity-10 rounded-full blur-xl"></div>
                                    )}

                                    <div className="flex items-center gap-3 mb-4">
                                        <div className={`p-2 rounded-lg ${stat.bg}`}>
                                            <stat.icon className={`h-5 w-5 ${stat.color}`} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-semibold text-slate-400">{stat.label}</span>
                                            {isAchiever && (
                                                <span className="text-[10px] font-black text-primary uppercase tracking-wider bg-primary/10 px-1.5 py-0.5 rounded w-fit">
                                                    Hero Mode
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className={`text-3xl font-bold mb-2 ${isAchiever ? 'text-primary' : 'text-secondary'}`}>{stat.value}</div>
                                    {stat.dots && (
                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                                <div key={i} className={`h-2 w-2 rounded-full ${i <= (stat.activeDots || 0) ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Learning Path Section */}
                    {learningPath && (
                        <div className="bg-[#F0FDF4] p-8 rounded-2xl border border-emerald-100 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="bg-emerald-500 p-2 rounded-full">
                                        <LuTarget className="h-5 w-5 text-white" />
                                    </div>
                                    <h2 className="text-xl font-bold text-secondary">Your Learning Path</h2>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${learningPath.progress === 100 ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                                    {learningPath.progress === 100 ? 'Completed' : 'In Progress'}
                                </span>
                            </div>

                            <p className="text-slate-600 mb-6 font-medium">{learningPath.course.title}</p>

                            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden mb-3">
                                <div
                                    className="bg-emerald-500 h-full transition-all duration-1000 ease-out"
                                    style={{ width: `${learningPath.progress}%` }}
                                />
                            </div>

                            <div className="text-sm font-semibold text-slate-400">
                                {learningPath.progress}% complete • {learningPath.completedCount} of {learningPath.totalCount} lessons reached
                            </div>
                        </div>
                    )}


                    {/* Continue Learning Grid */}
                    <div className="mb-8 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-secondary">Continue Learning</h2>
                        <Link href="/student/courses" className="text-primary font-bold hover:text-primary-hover flex items-center gap-1 group">
                            Browse More <LuArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 mb-12">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-64 rounded-2xl bg-white border border-slate-100 animate-pulse" />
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
