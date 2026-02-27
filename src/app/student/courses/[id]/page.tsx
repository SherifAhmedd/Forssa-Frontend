'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { CourseDetails } from '@/components/courses/CourseDetails';
import { createClient } from '@/utils/supabase/client';
import { Course } from '@/data/courses';
import { formatCourseDuration, formatLessonDuration, getLessonDurationSeconds } from '@/utils/courseDuration';

const supabase = createClient();

export default function CourseDetailedPage() {
    const params = useParams();
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFoundState, setNotFoundState] = useState(false);

    const getVideoDurationSeconds = (videoUrl: string) => new Promise<number>((resolve) => {
        if (!videoUrl) {
            resolve(0);
            return;
        }

        const video = document.createElement('video');
        const timeoutId = window.setTimeout(() => {
            cleanup();
            resolve(0);
        }, 8000);

        const cleanup = () => {
            window.clearTimeout(timeoutId);
            video.removeAttribute('src');
            video.load();
        };

        video.preload = 'metadata';
        video.onloadedmetadata = () => {
            const seconds = Number.isFinite(video.duration) ? Math.max(0, Math.round(video.duration)) : 0;
            cleanup();
            resolve(seconds);
        };
        video.onerror = () => {
            cleanup();
            resolve(0);
        };
        video.src = videoUrl;
    });

    useEffect(() => {
        const loadCourse = async () => {
            const courseId = String(params.id);

            const { data: courseData, error } = await supabase
                .from('courses')
                .select('id, title, description, instructor_id, price')
                .eq('id', courseId)
                .single();

            if (error || !courseData) {
                setNotFoundState(true);
                setLoading(false);
                return;
            }

            // Fetch instructor details
            let instructorInfo = {
                fullName: 'Instructor',
                bio: '',
                avatarUrl: '',
                instructorPosition: 'Instructor'
            };

            if (courseData.instructor_id) {
                let { data: userData } = await supabase
                    .from('Users')
                    .select('SupabaseId, FullName, Bio, AvatarUrl, Email, InstructorPosition')
                    .eq('SupabaseId', String(courseData.instructor_id))
                    .single();

                if (!userData) {
                    const { data: userByInternalId } = await supabase
                        .from('Users')
                        .select('SupabaseId, FullName, Bio, AvatarUrl, Email, InstructorPosition')
                        .eq('id', String(courseData.instructor_id))
                        .single();
                    userData = userByInternalId;
                }

                if (userData) {
                    const displayName = userData.FullName?.trim()
                        || (userData.Email ? userData.Email.split('@')[0] : null)
                        || 'Instructor';
                    instructorInfo = {
                        fullName: displayName,
                        bio: userData.Bio || '',
                        avatarUrl: userData.AvatarUrl || '',
                        instructorPosition: userData.InstructorPosition || 'Instructor'
                    };
                }
            }
            const { data: modulesData } = await supabase
                .from('modules')
                .select('id, title, position')
                .eq('course_id', courseId)
                .order('position', { ascending: true });

            const mappedModules = await Promise.all(
                (modulesData || []).map(async (moduleRow, moduleIndex) => {
                    // Fetch lessons
                    const { data: lessonsData } = await supabase
                        .from('lessons')
                        .select('*')
                        .eq('module_id', moduleRow.id)
                        .order('position', { ascending: true });

                    // Fetch quizzes
                    const { data: quizzesData } = await supabase
                        .from('quizzes')
                        .select('id, title, position')
                        .eq('module_id', moduleRow.id)
                        .order('position', { ascending: true });

                    const normalizedLessons = await Promise.all(
                        (lessonsData || []).map(async (lessonRow, lessonIndex) => {
                            let seconds = getLessonDurationSeconds(lessonRow as Record<string, any>);

                            if (seconds <= 0 && typeof lessonRow.video_url === 'string' && lessonRow.video_url.trim().length > 0) {
                                seconds = await getVideoDurationSeconds(lessonRow.video_url);
                            }

                            return {
                                id: String(lessonRow.id),
                                title: String(lessonRow.title || `Lesson ${lessonIndex + 1}`),
                                duration: formatLessonDuration(seconds),
                                seconds,
                            };
                        }),
                    );

                    return {
                        id: String(moduleRow.id),
                        title: String(moduleRow.title || `Module ${moduleIndex + 1}`),
                        lessons: normalizedLessons.map(({ seconds, ...lesson }) => lesson),
                        quizzes: (quizzesData || []).map(q => ({
                            id: String(q.id),
                            title: String(q.title),
                            position: Number(q.position)
                        })),
                        moduleSeconds: normalizedLessons.reduce((acc, lesson) => acc + lesson.seconds, 0),
                        duration: formatCourseDuration(
                            normalizedLessons.reduce((acc, lesson) => acc + lesson.seconds, 0),
                        ),
                    };
                }),
            );

            const totalCourseSeconds = mappedModules.reduce(
                (courseAcc, moduleItem) => courseAcc + (moduleItem as any).moduleSeconds,
                0,
            );

            // Fetch real enrollment count for this specific course
            const { count: realEnrollmentCount } = await supabase
                .from('enrollments')
                .select('*', { count: 'exact', head: true })
                .eq('course_id', courseId);

            // Fetch instructor total students count using Supabase
            let instructorTotalStudents = 0;
            if (courseData.instructor_id) {
                const { data: instructorCourses } = await supabase
                    .from('courses')
                    .select('id')
                    .eq('instructor_id', courseData.instructor_id);

                if (instructorCourses && instructorCourses.length > 0) {
                    const courseIds = instructorCourses.map(c => c.id);
                    const { count } = await supabase
                        .from('enrollments')
                        .select('*', { count: 'exact', head: true })
                        .in('course_id', courseIds);
                    instructorTotalStudents = count || 0;
                }
            }

            const mappedCourse: Course = {
                id: String(courseData.id),
                title: String(courseData.title || ''),
                author: instructorInfo.fullName,
                authorBio: instructorInfo.bio,
                authorAvatar: instructorInfo.avatarUrl,
                price: Number(courseData.price ?? 0),
                rating: 0,
                studentCount: realEnrollmentCount || 0,
                instructorTotalStudents: instructorTotalStudents,
                instructorPosition: instructorInfo.instructorPosition || 'Instructor',
                duration: formatCourseDuration(totalCourseSeconds),
                category: 'General',
                level: 'All Levels',
                tag: Number(courseData.price ?? 0) === 0 ? 'FREE' : 'PAID',
                image: 'bg-gradient-to-br from-secondary to-sky',
                description: String(courseData.description || ''),
                modules: mappedModules,
                instructorId: (courseData as any).instructor_id || (courseData as any).Instructor_id || undefined,
            };

            // Check Financial Aid Status
            // Check Financial Aid Status
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.access_token) {
                try {
                    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                    const aidRes = await fetch(`${apiUrl}/api/financial-aid/status`, {
                        headers: { 'Authorization': `Bearer ${session.access_token}` },
                    });
                    if (aidRes.ok) {
                        const aidData = await aidRes.json();
                        if (aidData.data?.isApproved) {
                            mappedCourse.price = 0;
                            mappedCourse.tag = 'FREE';
                        }
                    }
                } catch (e) {
                    console.error('Financial Aid check error:', e);
                }
            }

            setCourse(mappedCourse);
            setLoading(false);
        };

        loadCourse();
    }, [params.id]);

    if (notFoundState) {
        notFound();
    }

    if (loading || !course) {
        return <div className="p-6 text-sm text-slate-500">Loading course...</div>;
    }

    return <CourseDetails course={course} />;
}
