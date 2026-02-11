
import { LuStar, LuBriefcase, LuAward, LuTrendingUp } from 'react-icons/lu';

const stories = [
    {
        quote:
            '"Forssa helped me transition from teaching to tech. The free courses gave me everything I needed to land my dream job."',
        name: 'Fatima Al-Zahra',
        role: 'Frontend Developer at TechCorp',
        initials: 'FA',
        bg: 'bg-blue-500',
        rating: 5,
        achievement: 'Career Transition',
        icon: LuBriefcase,
    },
    {
        quote:
            '"I learned data science while working my day job. The offline mode was a lifesaver during my commute."',
        name: 'Youssef Nabil',
        role: 'Data Analyst at DataFlow',
        initials: 'YN',
        bg: 'bg-purple-500',
        rating: 5,
        achievement: 'Skill Mastery',
        icon: LuTrendingUp,
    },
    {
        quote:
            '"The project-based learning approach helped me build a portfolio that actually got me hired. 100% free!"',
        name: 'Mariam Adel',
        role: 'UX Designer at DesignHub',
        initials: 'MA',
        bg: 'bg-pink-500',
        rating: 5,
        achievement: 'Portfolio Success',
        icon: LuAward,
    },
    {
        quote:
            '"After completing the Full-Stack Developer course, Forssa\'s job portal connected me with multiple tech companies. Got hired within 2 weeks!"',
        name: 'Ahmed Hassan',
        role: 'Full-Stack Developer at InnovateTech',
        initials: 'AH',
        bg: 'bg-emerald-500',
        rating: 5,
        achievement: 'Job Placement',
        icon: LuBriefcase,
    },
];

export function SuccessStories() {
    return (
        <section id="success-stories" className="bg-gradient-to-b from-gray-50 to-white py-20 px-4 sm:px-6 lg:px-8">
            <div className="container mx-auto">
                <div className="mb-4 text-center">
                    <span className="inline-block rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
                        Real Stories
                    </span>
                </div>
                <h2 className="mb-4 text-center text-3xl font-bold text-secondary sm:text-4xl">Student Success Stories</h2>
                <p className="mx-auto mb-12 max-w-2xl text-center text-gray-600">
                    Join thousands of learners who transformed their careers with Forssa. From career changes to job placements, see how our courses made a real impact.
                </p>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {stories.map((story, index) => {
                        const IconComponent = story.icon;
                        return (
                            <div
                                key={index}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md transition-all hover:shadow-2xl hover:-translate-y-2"
                            >
                                {/* Header with icon and badge */}
                                <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 p-6">
                                    <div className="absolute right-4 top-4">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-primary">
                                            <LuStar className="h-3 w-3 fill-current" />
                                            {story.rating}
                                        </span>
                                    </div>
                                    <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${story.bg} text-white shadow-lg`}>
                                        <IconComponent className="h-7 w-7" />
                                    </div>
                                    <div className="mt-4">
                                        <p className="text-xs font-semibold text-primary uppercase tracking-wider">{story.achievement}</p>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="flex flex-1 flex-col p-6">
                                    <p className="mb-6 flex-1 text-base font-medium italic leading-relaxed text-gray-700 line-clamp-4">
                                        {story.quote}
                                    </p>

                                    {/* Footer with user info */}
                                    <div className="flex items-center gap-4 border-t border-gray-100 pt-4">
                                        <div
                                            className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full ${story.bg} text-lg font-bold text-white`}
                                        >
                                            {story.initials}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-secondary text-sm">{story.name}</h4>
                                            <p className="text-xs text-gray-600 truncate">{story.role}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-12 rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 p-8 text-center border border-primary/20">
                    <h3 className="mb-2 text-xl font-bold text-secondary">Ready to write your own success story?</h3>
                    <p className="mb-6 text-gray-600">Join our job portal after completing your course to connect with top companies</p>
                    <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg">
                        Start Learning Today
                    </button>
                </div>
            </div>
        </section>
    );
}
