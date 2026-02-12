import Link from 'next/link';
import { LuArrowRight } from 'react-icons/lu';

export function Hero() {
    return (
        <section
            id="home"
            className="relative flex flex-col items-center justify-center px-4 py-8 text-center sm:px-6 lg:px-8 min-h-screen bg-cover bg-center bg-no-repeat overflow-hidden"
            style={{
                backgroundImage: 'url(/images/hero-elearning.png)',
                backgroundAttachment: 'fixed',
            }}
        >
            {/* Overlay for better text readability */}
            <div className="absolute inset-0 bg-black/30"></div>

            {/* Content - shifted upwards */}
            <div className="relative z-10 -translate-y-12 sm:-translate-y-30">
                <h1 className="mb-6 max-w-4xl text-5xl font-bold tracking-tight text-white sm:text-6xl">
                    Learn Skills, Become an Expert, Land Your Dream Job
                </h1>
                <p className="mb-10 max-w-2xl mx-auto text-xl text-gray-100 text-center">
                    {/* Learn valuable, in-demand skills through flexible pricing, with free access provided to students who cannot afford course fees. 
                Become job-ready and unlock exclusive career and internship opportunities
                with our partners. */}
                </p>

                <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg"
                >
                    Create Account
                    <LuArrowRight className="h-5 w-5" />
                </Link>
            </div>
        </section>
    );
}
