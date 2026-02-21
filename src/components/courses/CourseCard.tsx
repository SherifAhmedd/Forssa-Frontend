'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LuTrash2 } from 'react-icons/lu';

interface CourseCardProps {
    id: number | string;
    title: string;
    author: string;
    category: string;
    level: string;
    tag: string;
    image: string;
}

export function CourseCard({ id, title, author, category, level, tag, image }: CourseCardProps) {
    const pathname = usePathname() || '';
    const prefix = pathname.startsWith('/instructor') ? '/instructor' : '/student';
    const isImageUrl = image.startsWith('http://') || image.startsWith('https://');

    return (
        <div className="relative group">
            <Link
                href={`${prefix}/courses/${id}`}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:shadow-xl block h-full"
            >
                {/* Card Image */}
                <div className={`relative h-56 w-full overflow-hidden ${isImageUrl ? 'bg-slate-100' : image}`}>
                    {isImageUrl && (
                        <img
                            src={image}
                            alt={title}
                            className="h-full w-full object-cover"
                        />
                    )}
                    {/* Badges */}
                    <div className="absolute left-4 top-4">
                        <span className="rounded-md bg-primary px-2 py-1 text-[10px] font-bold uppercase text-white tracking-wider">
                            {tag}
                        </span>
                    </div>
                    <div className="absolute right-4 top-4 flex gap-2">
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-secondary shadow-sm">
                            {level}
                        </span>
                    </div>
                </div>

                {/* Card Content */}
                <div className="p-5">
                    <div className="mb-1 text-xs font-medium text-slate-400 uppercase tracking-wider">{category}</div>
                    <h3 className="mb-2 text-lg font-bold text-secondary line-clamp-2 min-h-[3.5rem]">{title}</h3>
                    <p className="text-sm text-gray-500 font-medium">By {author}</p>
                </div>
            </Link>
        </div>
    );
}
