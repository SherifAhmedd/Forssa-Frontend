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
}

export interface Module {
    id: number | string;
    title: string;
    lessons: Lesson[];
}

export interface Lesson {
    id: number | string;
    title: string;
    duration: string;
    videoUrl?: string;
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
        description: 'Learn full-stack web development from scratch. This comprehensive course covers HTML, CSS, JavaScript, React, Node.js, and more.',
        modules: [
            {
                id: 1,
                title: 'Introduction to Web Development',
                lessons: [
                    { id: 1, title: 'How the Internet Works', duration: '10:00' },
                    { id: 2, title: 'Setting up your Environment', duration: '15:00' },
                ]
            },
            {
                id: 2,
                title: 'HTML 5 Mastery',
                lessons: [
                    { id: 3, title: 'HTML Structure', duration: '20:00' },
                    { id: 4, title: 'Semantic HTML', duration: '25:00' },
                ]
            }
        ]
    },
    {
        id: 2,
        title: 'Python for Data Science & Machine Learning',
        author: 'Omar Khaled',
        category: 'Data Science',
        level: 'Intermediate',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-primary to-sky',
        description: 'Master Python for data science and machine learning. Learn to use NumPy, Pandas, Matplotlib, Scikit-Learn, and more.',
        modules: [
            {
                id: 1,
                title: 'Python Crash Course',
                lessons: [
                    { id: 1, title: 'Python Basics', duration: '30:00' },
                    { id: 2, title: 'Data Structures', duration: '45:00' },
                ]
            }
        ]
    },
    {
        id: 3,
        title: 'UI/UX Design Fundamentals',
        author: 'Layla Hassan',
        category: 'UI/UX Design',
        level: 'Beginner',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-pink-500 to-orange-400',
        description: 'Learn the principles of UI/UX design. Master color theory, typography, spacing, and create stunning user interfaces.',
        modules: []
    },
    {
        id: 4,
        title: 'Mobile App Development with React Native',
        author: 'Marcus Johnson',
        category: 'Mobile Apps',
        level: 'Intermediate',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-blue-600 to-cyan-400',
        description: 'Build native mobile apps for iOS and Android using React Native. Learn navigation, state management, and device features.',
        modules: []
    },
    {
        id: 5,
        title: 'Digital Marketing & SEO Mastery',
        author: 'Amina Al-Rashid',
        category: 'Digital Marketing',
        level: 'Beginner',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-yellow-500 to-amber-400',
        description: 'Master digital marketing strategies and SEO techniques to grow your business and reach a wider audience.',
        modules: []
    },
    {
        id: 6,
        title: 'Cybersecurity Essentials',
        author: 'David Chen',
        category: 'Cybersecurity',
        level: 'Intermediate',
        tag: 'FREE',
        image: 'bg-gradient-to-br from-red-600 to-red-400',
        description: 'Learn the fundamentals of cybersecurity. Understand common threats, vulnerabilities, and how to secure systems.',
        modules: []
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
