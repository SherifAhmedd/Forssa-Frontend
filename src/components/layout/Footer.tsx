import Link from 'next/link';
import { LuGraduationCap, LuFacebook, LuTwitter, LuInstagram, LuLinkedin } from 'react-icons/lu';

export function Footer() {
    return (
        <footer className="bg-secondary text-white">
            <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {/* Brand */}
                    <div className="space-y-4">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                                <LuGraduationCap className="h-5 w-5" />
                            </div>
                            <span className="text-xl font-bold">Forssa</span>
                        </Link>
                        <p className="text-sm text-gray-400">
                            Free education. Real skills. Equal opportunities for every learner.
                        </p>
                        <div className="flex space-x-4">
                            <a href="#" className="text-gray-400 hover:text-white">
                                <LuFacebook className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white">
                                <LuTwitter className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white">
                                <LuInstagram className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white">
                                <LuLinkedin className="h-5 w-5" />
                            </a>
                        </div>
                    </div>

                    {/* Learn */}
                    <div>
                        <h3 className="mb-4 text-lg font-semibold">Learn</h3>
                        <ul className="space-y-2 text-sm text-gray-400">
                            <li>
                                <Link href="#" className="hover:text-white">
                                    All Courses
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="hover:text-white">
                                    Categories
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="hover:text-white">
                                    My Learning
                                </Link>
                            </li>
                        </ul>
                    </div>


                    {/* Support */}
                    <div>
                        <h3 className="mb-4 text-lg font-semibold">Support</h3>
                        <ul className="space-y-2 text-sm text-gray-400">
                            <li>
                                <Link href="#" className="hover:text-white">
                                    Help Center
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="hover:text-white">
                                    Community
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="hover:text-white">
                                    Contact Us
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h3 className="mb-4 text-lg font-semibold">Company</h3>
                        <ul className="space-y-2 text-sm text-gray-400">
                            <li>
                                <Link href="#" className="hover:text-white">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="hover:text-white">
                                    Blog
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="hover:text-white">
                                    Careers
                                </Link>
                            </li>
                            {/* <li> */}
                                {/* <Link href="#" className="hover:text-white">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="hover:text-white">
                                    Terms of Service
                                </Link>
                            </li> */}
                        </ul>
                    </div>
                </div>
                <div className="mt-12 border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
                    <p>&copy; {new Date().getFullYear()} Forssa. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
