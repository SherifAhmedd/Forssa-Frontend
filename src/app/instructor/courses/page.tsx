import { FeaturedCourses } from '@/components/home/FeaturedCourses';

export default function CoursesPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <section className="bg-gradient-to-r from-primary to-primary-hover py-16 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold sm:text-5xl mb-4">All Courses</h1>
          <p className="text-lg text-gray-100">Explore our comprehensive collection of free courses and start your learning journey today.</p>
        </div>
      </section>
      <FeaturedCourses />
    </div>
  );
}
