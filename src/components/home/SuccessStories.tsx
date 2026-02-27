'use client';

import { LuStar, LuBriefcase, LuAward, LuTrendingUp } from 'react-icons/lu';
import { useEffect, useState } from 'react';

interface Story {
    id: string;
    userFullName: string;
    userAvatarUrl: string;
    content: string;
    rating: number;
    achievement: string;
    initials: string;
    bg: string;
}

const colors = ['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-emerald-500', 'bg-amber-500'];

export function SuccessStories() {
    const [stories, setStories] = useState<Story[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStories = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL;
                const response = await fetch(`${apiUrl}/api/SuccessStories`);
                if (response.ok) {
                    const result = await response.json();
                    const mappedStories = (result.data || []).map((s: any, index: number) => ({
                        id: s.id,
                        userFullName: s.userFullName || 'Forssa Learner',
                        userAvatarUrl: s.userAvatarUrl,
                        content: s.content,
                        rating: s.rating,
                        achievement: s.achievement || 'Career Growth',
                        initials: (s.userFullName || 'FL').split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2),
                        bg: colors[index % colors.length]
                    }));
                    setStories(mappedStories);
                }
            } catch (error) {
                console.error('Error fetching success stories:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStories();
    }, []);

    if (loading) {
        return (
            <section className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="container mx-auto text-center">
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="h-8 w-64 bg-slate-200 rounded mb-4"></div>
                        <div className="h-4 w-96 bg-slate-100 rounded mb-12"></div>
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 w-full">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="h-64 bg-slate-50 rounded-2xl"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (stories.length === 0) return null;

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
                    {stories.map((story) => (
                        <div
                            key={story.id}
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
                                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${story.bg} text-white shadow-lg`}>
                                    <LuTrendingUp className="h-6 w-6" />
                                </div>
                                <div className="mt-4">
                                    <p className="text-xs font-semibold text-primary uppercase tracking-wider">{story.achievement}</p>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex flex-1 flex-col p-6">
                                <p className="mb-6 flex-1 text-base font-medium italic leading-relaxed text-gray-700 line-clamp-4">
                                    "{story.content}"
                                </p>

                                {/* Footer with user info */}
                                <div className="flex items-center gap-4 border-t border-gray-100 pt-4">
                                    {story.userAvatarUrl ? (
                                        <img src={story.userAvatarUrl} alt={story.userFullName} className="h-10 w-10 rounded-full object-cover" />
                                    ) : (
                                        <div
                                            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${story.bg} text-sm font-bold text-white`}
                                        >
                                            {story.initials}
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-secondary text-sm truncate">{story.userFullName}</h4>
                                        <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Graduated Student</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-12 rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 p-8 text-center border border-primary/20">
                    <h3 className="mb-2 text-xl font-bold text-secondary">Ready to write your own success story?</h3>
                    <p className="mb-6 text-gray-600">Complete courses to earn points and share your experience with the community</p>
                    <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg">
                        Start Learning Today
                    </button>
                </div>
            </div>
        </section>
    );
}
