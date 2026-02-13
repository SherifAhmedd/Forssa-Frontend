'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { LuGraduationCap, LuMenu, LuX } from 'react-icons/lu';

export function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('home');
    const pathname = usePathname();

    const isInstructorPage = pathname.includes('/instructor/dashboard') || pathname.includes('/courses') || pathname.includes('/instructor/profile') || pathname.includes('/instructor/courses/create');

    const navLinks = isInstructorPage
        ? [
            { id: 'dashboard', href: '/instructor/dashboard', label: 'Dashboard' },
            { id: 'courses', href: '/courses', label: 'Courses' },
        ]
        : [
            { id: 'home', href: '/', label: 'Home' },
            { id: 'courses', href: '#courses', label: 'Courses' },
            { id: 'success-stories', href: '#success-stories', label: 'Success Stories' },
        ];

    // Setup Intersection Observer for scroll-based highlighting
    useEffect(() => {
        // Only run on home page
        if (pathname !== '/') return;

        const observerOptions = {
            root: null,
            rootMargin: '-50% 0px -50% 0px',
            threshold: 0,
        };

        const observerCallback = (entries: IntersectionObserverEntry[]) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActiveSection(entry.target.id);
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);

        // Observe all sections
        const sections = document.querySelectorAll('section[id]');
        sections.forEach((section) => observer.observe(section));

        return () => {
            sections.forEach((section) => observer.unobserve(section));
        };
    }, [pathname]);

    const isActive = (id: string) => {
        if (pathname === '/') {
            return activeSection === id;
        }
        if (isInstructorPage) {
            // Simple active state for dashboard pages
            if (id === 'dashboard' && pathname === '/instructor/dashboard') return true;
            if (id === 'courses' && pathname === '/courses') return true;
            return false;
        }
        return pathname === id || pathname.startsWith(id);
    };

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        if (href.startsWith('#')) {
            e.preventDefault();
            const sectionId = href.substring(1);
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
                setIsMenuOpen(false);
            }
        }
    };

    return (
        <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex h-20 items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
                                <LuGraduationCap className="h-6 w-6" />
                            </div>
                            <span className="text-2xl font-bold text-primary">Forssa</span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:block">
                        <div className="flex items-center space-x-8">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.id}
                                    href={link.href}
                                    onClick={(e) => handleNavClick(e, link.href)}
                                    className={`rounded-md px-3 py-2 text-base font-medium transition-all ${isActive(link.id)
                                        ? 'bg-accent text-primary'
                                        : 'text-gray-500 hover:text-gray-900'
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Auth Buttons */}
                    <div className="hidden md:block">
                        {!isInstructorPage && (
                            <div className="flex items-center space-x-4">
                                <Link href="/login" className="text-base font-medium text-gray-700 hover:text-gray-900">
                                    Log in
                                </Link>
                                <Link
                                    href="/signup"
                                    className="rounded-md bg-primary px-4 py-2 text-base font-medium text-white transition-colors hover:bg-primary-hover"
                                >
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="flex md:hidden">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
                        >
                            <span className="sr-only">Open main menu</span>
                            {isMenuOpen ? (
                                <LuX className="block h-6 w-6" aria-hidden="true" />
                            ) : (
                                <LuMenu className="block h-6 w-6" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden">
                    <div className="space-y-1 px-2 pb-3 pt-2">
                        {navLinks.map((link) => (
                            <Link
                                key={link.id}
                                href={link.href}
                                onClick={(e) => handleNavClick(e, link.href)}
                                className={`block rounded-md px-3 py-2 text-base font-medium transition-all ${isActive(link.id)
                                    ? 'bg-accent text-primary'
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                    {!isInstructorPage && (
                        <div className="border-t border-gray-200 pb-3 pt-4">
                            <div className="space-y-1 px-2">
                                <Link
                                    href="/login"
                                    className="block rounded-md px-3 py-2 text-base font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/signup"
                                    className="block rounded-md bg-primary px-3 py-2 text-base font-medium text-white hover:bg-primary-hover"
                                >
                                    Sign up
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
}
