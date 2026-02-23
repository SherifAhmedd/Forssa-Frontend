'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { LuBookOpen, LuChevronLeft } from 'react-icons/lu';
import { createClient } from '@/utils/supabase/client';

interface InstructorProfile {
    id: string;
    fullName: string;
    instructorPosition: string;
    bio: string;
    avatarUrl: string;
    email: string;
}

interface InstructorCourse {
    id: string;
    title: string;
}

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=Instructor&background=EEF2FF&color=1E3A8A';

export default function StudentInstructorProfilePage() {
    const params = useParams();
    const supabase = createClient();

    const [loading, setLoading] = useState(true);
    const [notFoundState, setNotFoundState] = useState(false);
    const [instructor, setInstructor] = useState<InstructorProfile | null>(null);
    const [courses, setCourses] = useState<InstructorCourse[]>([]);

    useEffect(() => {
        const loadProfile = async () => {
            const instructorId = String(params.id || '');
            if (!instructorId) {
                setNotFoundState(true);
                setLoading(false);
                return;
            }

            let { data: userData, error: userError } = await supabase
                .from('Users')
                .select('SupabaseId, FullName, InstructorPosition, Bio, AvatarUrl, Email')
                .eq('SupabaseId', instructorId)
                .single();

            if (userError || !userData) {
                const byInternal = await supabase
                    .from('Users')
                    .select('SupabaseId, FullName, InstructorPosition, Bio, AvatarUrl, Email')
                    .eq('id', instructorId)
                    .single();
                userData = byInternal.data;
                userError = byInternal.error;
            }

            if (userError || !userData) {
                setNotFoundState(true);
                setLoading(false);
                return;
            }

            const displayName = userData.FullName?.trim()
                || (userData.Email ? userData.Email.split('@')[0] : null)
                || 'Instructor';

            setInstructor({
                id: String(userData.SupabaseId),
                fullName: String(displayName),
                instructorPosition: String(userData.InstructorPosition || '').trim(),
                bio: String(userData.Bio || ''),
                avatarUrl: String(userData.AvatarUrl || ''),
                email: String(userData.Email || ''),
            });

            const { data: coursesData } = await supabase
                .from('courses')
                .select('id, title')
                .eq('instructor_id', instructorId)
                .order('created_at', { ascending: false })
                .limit(6);

            setCourses(
                (coursesData || []).map((course) => ({
                    id: String(course.id),
                    title: String(course.title || 'Untitled Course'),
                })),
            );

            setLoading(false);
        };

        loadProfile();
    }, [params.id, supabase]);

    if (notFoundState) {
        return notFound();
    }

    if (loading || !instructor) {
        return <div className="p-6 text-sm text-slate-500">Loading instructor profile...</div>;
    }

    const avatar = instructor.avatarUrl || DEFAULT_AVATAR;

    return (
        <div className="min-h-screen bg-slate-50 py-10">
            <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
                <Link
                    href="/student/courses"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
                >
                    <LuChevronLeft className="h-4 w-4" />
                    Back to courses
                </Link>

                <section className="rounded-2xl border border-slate-100 bg-white p-6 sm:p-8 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                        <img
                            src={avatar}
                            alt={instructor.fullName}
                            className="h-20 w-20 rounded-full object-cover border border-slate-200"
                        />
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold text-secondary">{instructor.fullName}</h1>
                            <p className="text-sm font-medium text-primary">{instructor.instructorPosition || 'Instructor'}</p>
                            <p className="mt-3 text-slate-600 leading-relaxed">
                                {instructor.bio || 'No instructor bio available yet.'}
                            </p>
                        </div>
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-100 bg-white p-6 sm:p-8 shadow-sm">
                    <div className="mb-5 flex items-center gap-2">
                        <LuBookOpen className="h-5 w-5 text-primary" />
                        <h2 className="text-xl font-bold text-secondary">Courses by this instructor</h2>
                    </div>

                    {courses.length === 0 ? (
                        <p className="text-sm text-slate-500">No courses published yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {courses.map((course) => (
                                <Link
                                    key={course.id}
                                    href={`/student/courses/${course.id}`}
                                    className="block rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 hover:border-primary/30 hover:text-primary"
                                >
                                    {course.title}
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
