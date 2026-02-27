'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LuGraduationCap, LuMenu, LuX, LuUser, LuSettings, LuLogOut } from 'react-icons/lu';
import { createBrowserClient } from '@supabase/ssr';

export function Navbar() {
    const [userRole, setUserRole] = useState<'guest' | 'student' | 'admin'>('guest');
    const [accountInfo, setAccountInfo] = useState({
        name: '',
        email: '',
        role: '',
    });
    const isMounted = true;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('home');
    const pathname = usePathname();
    const router = useRouter();

    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const handleSignOut = async () => {
        setIsProfileOpen(false);
        setIsMenuOpen(false);
        await supabase.auth.signOut();
        localStorage.removeItem('userRole');
        router.push('/login');
        router.refresh();
    };

    const isInstructorPage = pathname.startsWith('/instructor');
    const isAdminPage = pathname.startsWith('/admin');

    // Load role from localStorage on mount and sync with URL
    useEffect(() => {
        const checkRole = async () => {
            const savedRole = localStorage.getItem('userRole') as 'guest' | 'student' | 'admin';

            // Priority 1: URL path
            if (pathname.includes('/admin')) {
                if (savedRole !== 'admin') {
                    localStorage.setItem('userRole', 'admin');
                }
                setUserRole('admin');
            }
            else if (pathname.includes('/student')) {
                if (savedRole !== 'student') {
                    localStorage.setItem('userRole', 'student');
                }
                setUserRole('student');
            }
            // Priority 2: Force guest role on clean home page URL
            else if (pathname === '/') {
                if (savedRole !== 'guest') {
                    localStorage.setItem('userRole', 'guest');
                }
                setUserRole('guest');
            }
            // Priority 3: Fallback to localStorage for other pages
            else if (savedRole) {
                setUserRole(savedRole);
            }

            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setAccountInfo({
                    name: user.user_metadata?.full_name || user.email?.split('@')[0] || '',
                    email: user.email || '',
                    role: isAdminPage ? 'admin' : (user.user_metadata?.role || ''),
                });
            } else {
                setAccountInfo({ name: '', email: '', role: '' });
            }
        };

        checkRole();

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (isProfileOpen && !target.closest('.profile-dropdown-container')) {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        // Listen for storage changes
        window.addEventListener('storage', checkRole);
        return () => {
            window.removeEventListener('storage', checkRole);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [pathname, isProfileOpen]);

    const navLinks = isAdminPage
        ? [
            { id: 'moderation', href: '/admin/moderation', label: 'Moderation' },
        ]
        : isInstructorPage
        ? [
            { id: 'home', href: '/instructor/home', label: 'Home' },
            { id: 'dashboard', href: '/instructor/dashboard', label: 'Dashboard' },
            { id: 'courses', href: '/instructor/courses', label: 'Courses' },
        ]
        : userRole === 'student'
            ? [
                { id: 'home', href: '/student/home', label: 'Home' },
                { id: 'dashboard', href: '/student/dashboard', label: 'Dashboard' },
                { id: 'courses', href: '/student/courses', label: 'Courses' },
            ]
            : [
                { id: 'home', href: '/', label: 'Home' },
                { id: 'courses', href: '#courses', label: 'Courses' },
                { id: 'success-stories', href: '#success-stories', label: 'Success Stories' },
            ];

    // Setup Intersection Observer for scroll-based highlighting
    useEffect(() => {
        if (pathname !== '/' || userRole === 'student' || userRole === 'admin' || isInstructorPage || isAdminPage || !isMounted) {
            return;
        }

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
        const sections = document.querySelectorAll('section[id]');
        sections.forEach((section) => observer.observe(section));

        return () => {
            sections.forEach((section) => observer.unobserve(section));
        };
    }, [pathname, userRole, isMounted, isInstructorPage, isAdminPage]);

    const isActive = (id: string, href: string) => {
        if (href.startsWith('#')) {
            if (pathname !== '/' || userRole === 'student' || userRole === 'admin' || isInstructorPage || isAdminPage) return false;
            return activeSection === id;
        }

        if (href === '/') {
            if (pathname === '/' && userRole !== 'student' && userRole !== 'admin' && !isInstructorPage && !isAdminPage) {
                return activeSection === 'home';
            }
            return pathname === '/';
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        if (href.startsWith('#')) {
            e.preventDefault();
            const sectionId = href.substring(1);
            if (pathname !== '/') {
                router.push(`/${href}`);
                return;
            }
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
                setIsMenuOpen(false);
            }
        }
    };

    const renderAuthSection = () => {
        if (!isMounted) return null;

        if (userRole === 'guest' && !isInstructorPage && !isAdminPage) {
            return (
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
            );
        }

        const userName = accountInfo.name || (isAdminPage ? 'Admin' : (isInstructorPage ? 'Instructor' : 'Student'));
        const userEmail = accountInfo.email;
        const avatarLetter = userName.charAt(0).toUpperCase();
        const roleLabel = accountInfo.role
            ? `${accountInfo.role.charAt(0).toUpperCase()}${accountInfo.role.slice(1)}`
            : (isAdminPage ? 'Admin' : (isInstructorPage ? 'Instructor' : 'Student'));

        const profileLinks = isAdminPage
            ? [
                { label: 'Edit Profile', href: '/admin/profile/edit', icon: LuUser },
            ]
            : isInstructorPage
            ? [
                { label: 'Profile', href: '/instructor/profile', icon: LuUser },
                { label: 'Edit Profile', href: '/instructor/profile/edit', icon: LuSettings },
            ]
            : [
                { label: 'Profile', href: '/student/profile', icon: LuUser },
                { label: 'Edit Profile', href: '/student/profile/edit', icon: LuSettings },
            ];

        return (
            <div className="relative profile-dropdown-container">
                <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="group flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white font-bold transition-all hover:ring-4 hover:ring-primary/20 active:opacity-90 shadow-md border-2 border-white"
                >
                    {avatarLetter}
                </button>

                {isProfileOpen && (
                    <div className="absolute right-0 mt-3 w-64 origin-top-right rounded-2xl bg-white py-2 shadow-2xl ring-1 ring-black/5 focus:outline-none z-[60] border border-slate-100 animate-in fade-in zoom-in slide-in-from-top-2 duration-200">
                        {/* User Header */}
                        <div className="px-4 py-3 border-b border-slate-50 mb-2 bg-slate-50/50 rounded-t-2xl">
                            <p className="text-sm font-bold text-slate-900 truncate">{userName}</p>
                            <p className="text-xs text-slate-500 truncate">{userEmail}</p>
                            <div className="mt-2 inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                                {roleLabel}
                            </div>
                        </div>

                        {/* Links */}
                        <div className="px-1">
                            {profileLinks.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.href}
                                    onClick={() => setIsProfileOpen(false)}
                                    className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold transition-all rounded-xl mx-1 text-slate-600 hover:bg-slate-50 hover:text-primary"
                                >
                                    <div className="p-1.5 rounded-lg bg-slate-100 group-hover:bg-primary/10">
                                        <link.icon className="h-4 w-4" />
                                    </div>
                                    {link.label}
                                </Link>
                            ))}
                            {/* Sign Out button — separate so it calls supabase.auth.signOut() */}
                            <button
                                onClick={handleSignOut}
                                className="flex w-full items-center gap-3 px-3 py-2.5 text-sm font-semibold transition-all rounded-xl mx-1 text-red-600 hover:bg-red-50"
                            >
                                <div className="p-1.5 rounded-lg bg-red-50">
                                    <LuLogOut className="h-4 w-4" />
                                </div>
                                Sign Out
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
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
                                    className={`rounded-md px-3 py-2 text-base font-medium transition-all ${isActive(link.id, link.href)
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
                        {renderAuthSection()}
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
                                className={`block rounded-md px-3 py-2 text-base font-medium transition-all ${isActive(link.id, link.href)
                                    ? 'bg-accent text-primary'
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                    <div className="border-t border-gray-200 pb-3 pt-4">
                        <div className="space-y-1 px-2">
                            {isMounted && userRole === 'guest' && !isInstructorPage && !isAdminPage ? (
                                <>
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
                                </>
                            ) : isMounted && (
                                <>
                                    <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                        {isAdminPage ? 'Admin' : (isInstructorPage ? 'Instructor' : 'Student')} Account
                                    </div>
                                    {/* For instructor and student: Profile + Edit Profile */}
                                    {isAdminPage ? (
                                        <Link
                                            href="/admin/profile/edit"
                                            onClick={() => setIsMenuOpen(false)}
                                            className="block rounded-md px-3 py-2 text-base font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                        >
                                            <div className="flex items-center gap-2">
                                                <LuUser className="h-5 w-5" />
                                                Edit Profile
                                            </div>
                                        </Link>
                                    ) : isInstructorPage ? (
                                        <>
                                            <Link
                                                href="/instructor/profile"
                                                onClick={() => setIsMenuOpen(false)}
                                                className="block rounded-md px-3 py-2 text-base font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <LuUser className="h-5 w-5" />
                                                    Profile
                                                </div>
                                            </Link>
                                            <Link
                                                href="/instructor/profile/edit"
                                                onClick={() => setIsMenuOpen(false)}
                                                className="block rounded-md px-3 py-2 text-base font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <LuSettings className="h-5 w-5" />
                                                    Edit Profile
                                                </div>
                                            </Link>
                                        </>
                                    ) : (
                                        <>
                                            <Link
                                                href="/student/profile"
                                                onClick={() => setIsMenuOpen(false)}
                                                className="block rounded-md px-3 py-2 text-base font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <LuUser className="h-5 w-5" />
                                                    Profile
                                                </div>
                                            </Link>
                                            <Link
                                                href="/student/profile/edit"
                                                onClick={() => setIsMenuOpen(false)}
                                                className="block rounded-md px-3 py-2 text-base font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <LuSettings className="h-5 w-5" />
                                                    Edit Profile
                                                </div>
                                            </Link>
                                        </>
                                    )}

                                    <button
                                        onClick={handleSignOut}
                                        className="flex w-full items-center rounded-md px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
                                    >
                                        <div className="flex items-center gap-2">
                                            <LuLogOut className="h-5 w-5" />
                                            Sign Out
                                        </div>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
