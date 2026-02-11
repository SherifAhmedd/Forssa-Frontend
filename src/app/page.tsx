import { Hero } from '@/components/home/Hero';
import { Stats } from '@/components/home/Stats';
import { Categories } from '@/components/home/Categories';
import { FeaturedCourses } from '@/components/home/FeaturedCourses';
import { SuccessStories } from '@/components/home/SuccessStories';

export default function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
      <Stats />
      <Categories />
      <FeaturedCourses />
      <SuccessStories />
      {/* Footer is already in Layout */}
    </div>
  );
}
