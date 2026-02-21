'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { CourseDetails } from '@/components/courses/CourseDetails';
import { createClient } from '@/utils/supabase/client';
import { Course } from '@/data/courses';

export default function CourseDetailedPage() {
    const params = useParams();
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFoundState, setNotFoundState] = useState(false);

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
                fullName: 'Forssa Instructor',
                bio: '',
                avatarUrl: ''
            };

            if (courseData.instructor_id) {
                const { data: userData } = await supabase
                    .from('Users')
                    .select('SupabaseId, FullName, Bio, AvatarUrl')
                    .eq('SupabaseId', courseData.instructor_id)
                    .single();

                if (userData) {
                    instructorInfo = {
                        fullName: userData.FullName || 'Forssa Instructor',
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
                        .select('id, title, position, video_url')
                        .eq('module_id', moduleRow.id)
                        .order('position', { ascending: true });


                    return {
                        id: moduleIndex + 1,
                        title: String(moduleRow.title || `Module ${moduleIndex + 1}`),
                        lessons: (lessonsData || []).map((lessonRow, lessonIndex) => ({
                            id: lessonIndex + 1,
                            title: String(lessonRow.title || `Lesson ${lessonIndex + 1}`),
                            duration: '00:00',
                            videoUrl: lessonRow.video_url,
                        })),
                    };
                }),
            );


            const mappedCourse: Course = {
                id: 0,
                title: String(courseData.title || ''),
                author: instructorInfo.fullName,
                authorBio: instructorInfo.bio,
                authorAvatar: instructorInfo.avatarUrl,
                price: Number(courseData.price ?? 0),
                rating: 4.8,
                studentCount: 15420,
                duration: '42h',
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
