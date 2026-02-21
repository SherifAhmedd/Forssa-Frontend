'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { CourseDetails } from '@/components/courses/CourseDetails';
import { createClient } from '@/utils/supabase/client';
import { Course } from '@/data/courses';

const supabase = createClient();

export default function CourseDetailedPage() {
    const params = useParams();
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFoundState, setNotFoundState] = useState(false);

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
                fullName: 'Forssa Instructor',
                bio: '',
                avatarUrl: ''
            };

            if (courseData.instructor_id) {
                const { data: userData } = await supabase
                    .from('Users')
                    .select('SupabaseId, FullName, Bio, AvatarUrl, Email')
                    .eq('SupabaseId', courseData.instructor_id)
                    .single();

                if (userData) {
                    // Use FullName if set, otherwise fall back to the part before @ in email
                    const displayName = userData.FullName
                        || (userData.Email ? userData.Email.split('@')[0] : null)
                        || 'Forssa Instructor';
                    instructorInfo = {
                        fullName: displayName,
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
                        .select('id, title, position')
                        .eq('module_id', moduleRow.id)
                        .order('position', { ascending: true });

                    return {
                        id: String(moduleRow.id),
                        title: String(moduleRow.title || `Module ${moduleIndex + 1}`),
                        lessons: (lessonsData || []).map((lessonRow, lessonIndex) => ({
                            id: String(lessonRow.id),
                            title: String(lessonRow.title || `Lesson ${lessonIndex + 1}`),
                            duration: '00:00',
                        })),
                    };
                }),
            );

            const mappedCourse: Course = {
                id: String(courseData.id),
                title: String(courseData.title || ''),
                author: instructorInfo.fullName,
                authorBio: instructorInfo.bio,
                authorAvatar: instructorInfo.avatarUrl,
                price: Number(courseData.price ?? 0),
                rating: 4.8,
                studentCount: 15420,
                duration: '42h',
                category: 'General',
                level: 'All Levels',
                tag: Number(courseData.price ?? 0) === 0 ? 'FREE' : 'PAID',
                image: 'bg-gradient-to-br from-secondary to-sky',
                description: String(courseData.description || ''),
                modules: mappedModules,
                instructorId: (courseData as any).instructor_id || (courseData as any).Instructor_id || undefined,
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
