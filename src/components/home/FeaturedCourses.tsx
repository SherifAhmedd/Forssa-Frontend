import Link from 'next/link';
import { LuArrowRight } from 'react-icons/lu';

const courses = [
    {
        id: 1,
        title: 'Complete Web Development Bootcamp',
        author: 'Sarah Ahmed',
        category: 'Web Development',
        level: 'Beginner',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-secondary to-sky',
    },
    {
        id: 2,
        title: 'Python for Data Science & Machine Learning',
        author: 'Omar Khaled',
        category: 'Data Science',
        level: 'Intermediate',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-primary to-sky',
    },
    {
        id: 3,
        title: 'UI/UX Design Fundamentals',
        author: 'Layla Hassan',
        category: 'UI/UX Design',
        level: 'Beginner',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-pink-500 to-orange-400',
    },
    {
        id: 4,
        title: 'Mobile App Development with React Native',
        author: 'Marcus Johnson',
        category: 'Mobile Apps',
        level: 'Intermediate',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-blue-600 to-cyan-400',
    },
    {
        id: 5,
        title: 'Digital Marketing & SEO Mastery',
        author: 'Amina Al-Rashid',
        category: 'Digital Marketing',
        level: 'Beginner',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-yellow-500 to-amber-400',
    },
    {
        id: 6,
        title: 'Cybersecurity Essentials',
        author: 'David Chen',
        category: 'Cybersecurity',
        level: 'Intermediate',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-red-600 to-red-400',
    },
];

export function FeaturedCourses() {
    return (
        <section id="courses" className="bg-white py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-12 flex items-end justify-between">
                    <div className="max-w-2xl">
                        <h2 className="mb-4 text-3xl font-bold text-secondary">Featured Courses</h2>
                        <p className="text-gray-500">Popular courses loved by our community</p>
                    </div>
                    <Link
                        href="#"
                        className="hidden items-center text-primary hover:text-primary-hover sm:flex"
                    >
                        See All Courses
                        <LuArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {courses.map((course) => (
                        <div
                            key={course.id}
                            className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:shadow-xl"
                        >
                            {/* Card Image */}
                            <div className={`relative h-64 w-full ${course.image}`}>
                                <div className="absolute left-4 top-4">
                                    <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase text-white">
                                        {course.tag}
                                    </span>
                                </div>
                                <div className="absolute right-4 top-4">
                                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-secondary shadow-sm">
                                        {course.level}
                                    </span>
                                </div>
                            </div>

                            {/* Card Content */}
                            <div className="p-6">
                                <div className="mb-2 text-sm font-medium text-primary">{course.category}</div>
                                <h3 className="mb-2 text-xl font-bold text-secondary">{course.title}</h3>
                                <p className="text-sm text-gray-500">{course.author}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-8 flex justify-center sm:hidden">
                    <Link
                        href="#"
                        className="flex items-center text-primary hover:text-primary-hover"
                    >
                        See All Courses
                        <LuArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
