'use client';

import { courses } from '@/data/courses';
import { notFound, useParams } from 'next/navigation';
import { CourseDetails } from '@/components/courses/CourseDetails';

export default function CourseDetailedPage() {
    const params = useParams();
    const id = Number(params.id);
    const course = courses.find((c) => c.id === id);

    if (!course) {
        notFound();
    }

    return <CourseDetails course={course} />;
}
