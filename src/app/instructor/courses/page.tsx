'use client';

import { useEffect, useState } from 'react';
import { CourseCard } from '@/components/courses/CourseCard';
import { createClient } from '@/utils/supabase/client';

interface InstructorCourse {
  id: string;
  title: string;
  author: string;
  category: string;
  level: string;
  tag: string;
  image: string;
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInstructorCourses = async () => {
      setIsLoading(true);
      setError(null);
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError('Please log in to view your courses.');
        setIsLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('courses')
        .select('id, title, category, level, price, instructor_id')
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
        setIsLoading(false);
        return;
      }

      const instructorIds = [...new Set((data || []).map((course) => String(course.instructor_id || '')).filter(Boolean))];
      let instructorMap: Record<string, string> = {};

      if (instructorIds.length > 0) {
        const { data: usersBySupabaseId } = await supabase
          .from('Users')
          .select('id, SupabaseId, FullName, Email')
          .in('SupabaseId', instructorIds);

        const { data: usersByInternalId } = await supabase
          .from('Users')
          .select('id, SupabaseId, FullName, Email')
          .in('id', instructorIds);

        const mergedUsers = [...(usersBySupabaseId || []), ...(usersByInternalId || [])];

        if (mergedUsers.length > 0) {
          instructorMap = mergedUsers.reduce((acc: any, item: any) => {
            const displayName = item.FullName?.trim()
              || (item.Email ? String(item.Email).split('@')[0] : '')
              || 'Instructor';

            if (item.SupabaseId) {
              acc[String(item.SupabaseId)] = displayName;
            }
            if (item.id) {
              acc[String(item.id)] = displayName;
            }
            return acc;
          }, {});
        }
      }

      setCourses(
        (data || []).map((course) => ({
          id: String(course.id),
          title: String(course.title || ''),
          author: instructorMap[String(course.instructor_id || '')] || 'Instructor',
          category: String(course.category || 'General'),
          level: String(course.level || 'All Levels'),
          tag: Number(course.price ?? 0) === 0 ? 'FREE' : 'PAID',
          image: 'bg-gradient-to-br from-secondary to-sky',
        })),
      );
      setIsLoading(false);
    };

    loadInstructorCourses();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <section className="bg-[#0F1720] py-16 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold sm:text-5xl">Courses</h1>
          <p className="text-lg text-gray-100">Browse all uploaded courses, review their details, and open lesson video content.</p>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500">
              Loading your courses...
            </div>
          )}

          {!isLoading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {!isLoading && !error && courses.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
              No courses yet.
            </div>
          )}

          {!isLoading && !error && courses.length > 0 && (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  id={course.id}
                  title={course.title}
                  author={course.author}
                  category={course.category}
                  level={course.level}
                  tag={course.tag}
                  image={course.image}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
