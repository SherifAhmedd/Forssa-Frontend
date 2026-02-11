import Link from 'next/link';
import {
    LuCode,
    LuSmartphone,
    LuChartBar,
    LuPalette,
    LuTrendingUp,
    LuBriefcase,
    LuCpu,
    LuShield,
    LuArrowRight,
} from 'react-icons/lu';

const categories = [
    { icon: LuCode, name: 'Web Development', courses: 24, color: 'text-sky', bg: 'bg-sky/10' },
    { icon: LuSmartphone, name: 'Mobile Apps', courses: 12, color: 'text-primary', bg: 'bg-primary/10' },
    { icon: LuChartBar, name: 'Data Science', courses: 18, color: 'text-secondary', bg: 'bg-secondary/10' },
    { icon: LuPalette, name: 'UI/UX Design', courses: 15, color: 'text-pink-500', bg: 'bg-pink-50' },
    { icon: LuTrendingUp, name: 'Digital Marketing', courses: 9, color: 'text-yellow-600', bg: 'bg-sand/20' },
    { icon: LuBriefcase, name: 'Business', courses: 11, color: 'text-secondary-lighter', bg: 'bg-secondary-lighter/5' },
    { icon: LuCpu, name: 'AI & ML', courses: 14, color: 'text-primary-hover', bg: 'bg-primary-hover/5' },
    { icon: LuShield, name: 'Cybersecurity', courses: 7, color: 'text-red-500', bg: 'bg-red-50' },
];

export function Categories() {
    return (
        <section id="courses" className="bg-gray-50 py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-12 flex items-end justify-between">
                    <div className="max-w-2xl">
                        <h2 className="mb-4 text-3xl font-bold text-secondary">Browse Categories</h2>
                        <p className="text-gray-500">Find courses in your area of interest</p>
                    </div>
                    <Link
                        href="#"
                        className="hidden items-center text-primary hover:text-primary-hover sm:flex"
                    >
                        View All
                        <LuArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {categories.map((category, index) => (
                        <Link
                            key={index}
                            href="#"
                            className="group flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-6 transition-all hover:shadow-lg"
                        >
                            <div
                                className={`flex h-12 w-12 items-center justify-center rounded-lg ${category.bg} ${category.color} transition-transform group-hover:scale-110`}
                            >
                                <category.icon className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 group-hover:text-primary">
                                    {category.name}
                                </h3>
                                <p className="text-sm text-gray-500">{category.courses} courses</p>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="mt-8 flex justify-center sm:hidden">
                    <Link
                        href="#"
                        className="flex items-center text-primary hover:text-primary-hover"
                    >
                        View All
                        <LuArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
