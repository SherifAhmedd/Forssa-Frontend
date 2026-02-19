'use client';

import { useEffect, useState } from 'react';
import { CourseCard } from '@/components/courses/CourseCard';
import { createClient } from '@/utils/supabase/client';

interface InstructorCourse {
  id: string;
  title: string;
  category: string;
  level: string;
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
        .select('id, title, category, level, thumbnail_url')
        .eq('instructor_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
        setIsLoading(false);
        return;
      }

      setCourses(
        (data || []).map((course) => ({
          id: String(course.id),
          title: String(course.title || ''),
          category: String(course.category || 'General'),
          level: String(course.level || 'All Levels'),
          image: course.thumbnail_url
            ? String(course.thumbnail_url)
            : 'bg-gradient-to-br from-secondary to-sky',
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
          <h1 className="mb-4 text-4xl font-bold sm:text-5xl">My Courses</h1>
          <p className="text-lg text-gray-100">Manage courses you created.</p>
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
                  author="You"
                  category={course.category}
                  level={course.level}
                  tag="MINE"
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
