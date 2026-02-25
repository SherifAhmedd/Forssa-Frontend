'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { FollowUserItemDTO } from '../../types/follows';

interface FollowingListProps {
    items: FollowUserItemDTO[];
    isLoading: boolean;
    errorMessage: string;
    emptyMessage: string;
    renderAction?: (item: FollowUserItemDTO) => React.ReactNode;
}

export function FollowingList({ items, isLoading, errorMessage, emptyMessage, renderAction }: FollowingListProps) {
    const pathname = usePathname() || '';
    const prefix = pathname.startsWith('/instructor') ? '/instructor' : '/student';

    const getProfileHref = (item: FollowUserItemDTO) => {
        const targetId = item.userId || item.supabaseId;
        if (item.role === 'Instructor' && targetId) {
            return `${prefix}/instructors/${encodeURIComponent(targetId)}`;
        }

        if (item.role === 'Student' && targetId) {
            return `${prefix}/students/${encodeURIComponent(targetId)}`;
        }

        return `${prefix}/profile`;
    };

    return (
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-secondary">Following</h2>

            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map((index) => (
                        <div key={index} className="h-16 animate-pulse rounded-xl bg-slate-100" />
                    ))}
                </div>
            ) : errorMessage ? (
                <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">{errorMessage}</p>
            ) : items.length === 0 ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">{emptyMessage}</p>
            ) : (
                <div className="space-y-3">
                    {items.map((item) => (
                        <div key={`${item.userId}-${item.followedAt}`} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                            <div className="min-w-0">
                                <Link
                                    href={getProfileHref(item)}
                                    className="truncate text-sm font-bold text-slate-800 hover:text-primary"
                                >
                                    {item.fullName || item.username || 'User'}
                                </Link>
                                <p className="mt-1 text-xs font-medium text-slate-500">{item.role}</p>
                            </div>
                            {renderAction?.(item)}
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
