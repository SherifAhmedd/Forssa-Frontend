'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

interface LayoutWrapperProps {
    children: ReactNode;
}

export function LayoutWrapper({ children }: LayoutWrapperProps) {
    const pathname = usePathname();

    // Hide the children (usually Navbar/Footer) on the login and signup pages
    if (pathname === '/login' || pathname === '/signup') {
        return null;
    }

    return <>{children}</>;
}
