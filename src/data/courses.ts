import { LuGlobe, LuSmartphone, LuDatabase, LuPalette, LuTrendingUp, LuBriefcase, LuCpu, LuLock } from 'react-icons/lu';
import { IconType } from 'react-icons';

export interface Course {
    id: number;
    title: string;
    author: string;
    category: string;
    level: string;
    tag: string;
    image: string;
}

export const courses: Course[] = [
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

export const categories = [
    { id: 'all', label: 'All', icon: null },
    { id: 'web-dev', label: 'Web Development', icon: LuGlobe },
    { id: 'mobile-apps', label: 'Mobile Apps', icon: LuSmartphone },
    { id: 'data-science', label: 'Data Science', icon: LuDatabase },
    { id: 'ui-ux', label: 'UI/UX Design', icon: LuPalette },
    { id: 'digital-marketing', label: 'Digital Marketing', icon: LuTrendingUp },
    { id: 'business', label: 'Business', icon: LuBriefcase },
    { id: 'ai-ml', label: 'AI & ML', icon: LuCpu },
    { id: 'cybersecurity', label: 'Cybersecurity', icon: LuLock },
];

export const levels = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];
