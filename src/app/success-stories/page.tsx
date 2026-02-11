import { SuccessStories } from '@/components/home/SuccessStories';

export default function SuccessStoriesPage() {
  return (
    <div className="flex flex-col">
      <section className="bg-gradient-to-r from-secondary to-emerald-700 py-16 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold sm:text-5xl mb-4">Success Stories</h1>
          <p className="text-lg text-gray-100">Be inspired by real students who transformed their careers with Forssa.</p>
        </div>
      </section>
      <SuccessStories />
    </div>
  );
}
