'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { CourseDetails } from '@/components/courses/CourseDetails';
import { createClient } from '@/utils/supabase/client';
import { Course } from '@/data/courses';
import { formatCourseDuration, formatLessonDuration, getLessonDurationSeconds } from '@/utils/courseDuration';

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
            const supabase = createClient();

            const { data: courseData, error } = await supabase
                .from('courses')
                .select('id, title, description, category, level, thumbnail_url, instructor_id, price')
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
                avatarUrl: ''
            };

            if (courseData.instructor_id) {
                let { data: userData } = await supabase
                    .from('Users')
                    .select('SupabaseId, FullName, Bio, AvatarUrl, Email')
                    .eq('SupabaseId', String(courseData.instructor_id))
                    .single();

                if (!userData) {
                    const { data: userByInternalId } = await supabase
                        .from('Users')
                        .select('SupabaseId, FullName, Bio, AvatarUrl, Email')
                        .eq('id', String(courseData.instructor_id))
                        .single();
                    userData = userByInternalId;
                }

                if (userData) {
                    instructorInfo = {
                        fullName: userData.FullName?.trim() || (userData.Email ? userData.Email.split('@')[0] : null) || 'Instructor',
                        bio: userData.Bio || '',
                        avatarUrl: userData.AvatarUrl || ''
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
                    const { data: lessonsData } = await supabase
                        .from('lessons')
                        .select('*')
                        .eq('module_id', moduleRow.id)
                        .order('position', { ascending: true });

                    const normalizedLessons = await Promise.all(
                        (lessonsData || []).map(async (lessonRow, lessonIndex) => {
                            let seconds = getLessonDurationSeconds(lessonRow as Record<string, any>);

                            if (seconds <= 0 && typeof lessonRow.video_url === 'string' && lessonRow.video_url.trim().length > 0) {
                                seconds = await getVideoDurationSeconds(lessonRow.video_url);
                            }

                            return {
                                id: lessonIndex + 1,
                                title: String(lessonRow.title || `Lesson ${lessonIndex + 1}`),
                                duration: formatLessonDuration(seconds),
                                videoUrl: lessonRow.video_url,
                                seconds,
                            };
                        }),
                    );

                    return {
                        id: moduleIndex + 1,
                        title: String(moduleRow.title || `Module ${moduleIndex + 1}`),
                        lessons: normalizedLessons.map(({ seconds, ...lesson }) => lesson),
                        moduleSeconds: normalizedLessons.reduce((acc, lesson) => acc + lesson.seconds, 0),
                    };
                }),
            );

            const totalCourseSeconds = mappedModules.reduce(
                (courseAcc, moduleItem) => courseAcc + (moduleItem as any).moduleSeconds,
                0,
            );

            const { count: realEnrollmentCount } = await supabase
                .from('enrollments')
                .select('*', { count: 'exact', head: true })
                .eq('course_id', courseId);


            const mappedCourse: Course = {
                id: String(courseData.id),
                title: String(courseData.title || ''),
                author: instructorInfo.fullName,
                authorBio: instructorInfo.bio,
                authorAvatar: instructorInfo.avatarUrl,
                instructorId: String(courseData.instructor_id || ''),
                price: Number(courseData.price ?? 0),
                rating: 4.8,
                studentCount: realEnrollmentCount || 0,
                duration: formatCourseDuration(totalCourseSeconds),
                category: String(courseData.category || 'General'),
                level: String(courseData.level || 'All Levels'),
                tag: Number(courseData.price ?? 0) === 0 ? 'FREE' : 'PAID',
                image: courseData.thumbnail_url
                    ? String(courseData.thumbnail_url)
                    : 'bg-gradient-to-br from-secondary to-sky',
                description: String(courseData.description || ''),
                modules: mappedModules,
            };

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
