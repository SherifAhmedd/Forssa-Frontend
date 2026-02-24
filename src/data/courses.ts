import { LuGlobe, LuSmartphone, LuDatabase, LuPalette, LuTrendingUp, LuBriefcase, LuCpu, LuLock } from 'react-icons/lu';

export interface Course {
    id: number | string;
    title: string;
    author: string;
    authorBio?: string;
    authorAvatar?: string;
    price?: number;
    rating?: number;
    studentCount?: number;
    duration?: string;
    category: string;
    level: string;
    tag: string;
    image: string;
    description: string;
    modules: Module[];
    instructorId?: string;
    instructorTotalStudents?: number;
    instructorPosition?: string;
}

export interface Module {
    id: number | string;
    title: string;
    lessons: Lesson[];
    quizzes?: Quiz[];
    duration?: string;
}

export interface Quiz {
    id: number | string;
    title: string;
    position?: number;
}

export interface Lesson {
    id: number | string;
    title: string;
    duration: string;
    videoUrl?: string;
}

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
