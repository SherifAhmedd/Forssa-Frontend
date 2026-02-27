'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

interface LayoutWrapperProps {
    children: ReactNode;
}

export function LayoutWrapper({ children }: LayoutWrapperProps) {
    const pathname = usePathname();

    // Hide the children (usually Navbar/Footer) on the login, signup, and learning pages
    if (
        pathname === '/login' ||
        pathname === '/signup' ||
        pathname === '/auth/role-selection' ||
        pathname === '/forgot-password' ||
        pathname === '/reset-password' ||
        pathname === '/instructor/pending' ||
        pathname?.endsWith('/learn')
    ) {
        return null;
    }

    return <>{children}</>;
}
