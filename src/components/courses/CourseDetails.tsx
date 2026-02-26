'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import {
    LuStar, LuUsers, LuClock,
    LuCircleCheck, LuChevronDown, LuChevronUp,
    LuLayoutGrid, LuGraduationCap, LuFileText, LuLock, LuPlay
} from 'react-icons/lu';
import { Course } from '@/data/courses';
import { createClient } from '@/utils/supabase/client';
import { formatCourseDuration, getLessonDurationSeconds } from '@/utils/courseDuration';
import { FollowButton } from '@/components/follows/FollowButton';
import { useFollowsData } from '../../hooks/useFollowsData';
import { confirmEnrollment, createPaymentIntent } from '@/lib/enrollmentsApi';

interface CourseDetailsProps {
    course: Course;
}

interface CheckoutFormProps {
    onPaymentConfirmed: (paymentIntentId: string) => Promise<void>;
    isDisabled: boolean;
}

function CheckoutForm({ onPaymentConfirmed, isDisabled }: CheckoutFormProps) {
    const stripe = useStripe();
    const elements = useElements();
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!stripe || !elements || isDisabled || isSubmitting) {
            return;
        }

        setFormError('');
        setIsSubmitting(true);

        try {
            const result = await stripe.confirmPayment({
                elements,
                confirmParams: {
                    return_url: window.location.href,
                },
                redirect: 'if_required',
            });

            if (result.error) {
                setFormError(result.error.message || 'Payment failed. Please try again.');
                return;
            }

            const paymentIntentId = result.paymentIntent?.id;
            const paymentStatus = (result.paymentIntent?.status || '').toLowerCase();

            if (!paymentIntentId || (paymentStatus !== 'succeeded' && paymentStatus !== 'processing')) {
                setFormError('Payment is not completed yet. Please try again.');
                return;
            }

            await onPaymentConfirmed(paymentIntentId);
        } catch (error) {
            setFormError(error instanceof Error ? error.message : 'Unable to process payment.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <PaymentElement />
            <button
                type="submit"
                disabled={!stripe || !elements || isDisabled || isSubmitting}
                className="w-full bg-secondary text-white font-semibold py-3 rounded-xl hover:opacity-95 transition-opacity disabled:opacity-60"
            >
                {isSubmitting ? 'Processing payment...' : 'Pay & Enroll'}
            </button>
            {formError && (
                <p className="text-xs text-rose-600">{formError}</p>
            )}
        </form>
    );
}

export function CourseDetails({ course }: CourseDetailsProps) {
    const [openSections, setOpenSections] = useState<number[]>([0]);
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [isCheckingEnrollment, setIsCheckingEnrollment] = useState(true);
    const [isEnrolling, setIsEnrolling] = useState(false);
    const [isInstructor, setIsInstructor] = useState(false);
    const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
    const [instructorFollowTargetId, setInstructorFollowTargetId] = useState('');
    const [instructorSupabaseId, setInstructorSupabaseId] = useState('');
    const [followError, setFollowError] = useState('');
    const [enrollmentError, setEnrollmentError] = useState('');
    const [paymentClientSecret, setPaymentClientSecret] = useState('');
    const [paymentPublishableKey, setPaymentPublishableKey] = useState('');
    const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);
    const router = useRouter();
    const pathname = usePathname() || '';
    const isInstructorRoute = pathname.startsWith('/instructor');
    const supabase = useMemo(() => createClient(), []);
    const { following, refreshAll: refreshFollows } = useFollowsData();
    const stripePromise = useMemo(
        () => (paymentPublishableKey ? loadStripe(paymentPublishableKey) : null),
        [paymentPublishableKey],
    );

    const resetPaymentStep = () => {
        setPaymentClientSecret('');
        setPaymentPublishableKey('');
    };

    const courseWithLegacyInstructor = course as Course & { instructor_id?: string };
    const legacyInstructorId = courseWithLegacyInstructor.instructor_id;

    useEffect(() => {
        let isMounted = true;

        if (isInstructorRoute) {
            setIsInstructor(true);
            setIsEnrolled(true);
            setIsCheckingEnrollment(false);
            return () => { isMounted = false; };
        }

        const timeoutId = setTimeout(() => {
            if (isMounted) {
                console.warn('Enrollment check timed out.');
                setIsCheckingEnrollment(false);
            }
        }, 3000);

        const checkStatus = async () => {
            if (!course?.id) {
                if (isMounted) setIsCheckingEnrollment(false);
                return;
            }

            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) {
                    if (isMounted) setIsCheckingEnrollment(false);
                    return;
                }

                // 1. Get internal user data
                const { data: userData } = await supabase
                    .from('Users')
                    .select('id, SupabaseId')
                    .eq('SupabaseId', user.id)
                    .maybeSingle();

                // 2. Comprehensive Ownership Check
                const authId = user.id.toLowerCase().trim();
                const internalId = userData?.id?.toLowerCase().trim();

                // Check every possible location for instructor ID
                const rawInstructorId = course.instructorId || legacyInstructorId || '';
                const creatorId = String(rawInstructorId).toLowerCase().trim();

                const isOwner = creatorId !== '' && (creatorId === authId || (internalId && creatorId === internalId));

                if (isOwner) {
                    if (isMounted) {
                        setIsInstructor(true);
                        setIsEnrolled(true);
                        setIsCheckingEnrollment(false);
                    }
                    return;
                }

                // 3. Enrollment Check for Students
                if (userData?.id && userData.id !== "0") {
                    const { data: enrollment } = await supabase
                        .from('enrollments')
                        .select('id')
                        .eq('student_id', userData.id)
                        .eq('course_id', String(course.id))
                        .maybeSingle();

                    if (enrollment && isMounted) {
                        setIsEnrolled(true);

                        // 4. Fetch progress for enrolled students
                        const { data: progressData } = await supabase
                            .from('lesson_progress')
                            .select('lesson_id')
                            .eq('user_id', userData.id)
                            .eq('is_completed', true);

                        if (progressData && isMounted) {
                            setCompletedLessons(new Set(progressData.map(p => p.lesson_id)));
                        }
                    }
                }
            } catch (err) {
                console.error('Ownership check failed:', err);
            } finally {
                if (isMounted) setIsCheckingEnrollment(false);
                clearTimeout(timeoutId);
            }
        };

        checkStatus();
        return () => { isMounted = false; clearTimeout(timeoutId); };
    }, [course.id, course.instructorId, legacyInstructorId, isInstructorRoute, supabase]);

    useEffect(() => {
        let isMounted = true;

        const resolveInstructorFollowId = async () => {
            const rawInstructorId = String(course.instructorId || legacyInstructorId || '').trim();
            if (!rawInstructorId) {
                if (isMounted) {
                    setInstructorFollowTargetId('');
                    setInstructorSupabaseId('');
                }
                return;
            }

            const bySupabaseId = await supabase
                .from('Users')
                .select('id, SupabaseId')
                .eq('SupabaseId', rawInstructorId)
                .maybeSingle();

            let resolvedRecord = bySupabaseId.data;
            if (!resolvedRecord) {
                const byInternalId = await supabase
                    .from('Users')
                    .select('id, SupabaseId')
                    .eq('id', rawInstructorId)
                    .maybeSingle();
                resolvedRecord = byInternalId.data;
            }

            if (isMounted) {
                setInstructorFollowTargetId(String(resolvedRecord?.id || rawInstructorId));
                setInstructorSupabaseId(String(resolvedRecord?.SupabaseId || ''));
            }
        };

        resolveInstructorFollowId();
        return () => { isMounted = false; };
    }, [course.instructorId, legacyInstructorId, supabase]);

    const firstLessonVideoUrl = course.modules
        .flatMap((moduleItem) => moduleItem.lessons)
        .map((lessonItem) => lessonItem.videoUrl)
        .find((videoUrl) => typeof videoUrl === 'string' && videoUrl.trim().length > 0);

    const handleEnroll = async () => {
        if (isInstructorRoute) {
            if (firstLessonVideoUrl) {
                window.open(firstLessonVideoUrl, '_blank', 'noopener,noreferrer');
                return;
            }

            const curriculumSection = document.getElementById('course-curriculum');
            curriculumSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
        }

        // Absolute bypass for instructor or already enrolled
        if (isInstructor || isEnrolled) {
            router.push(`/student/courses/${course.id}/learn`);
            return;
        }

        setEnrollmentError('');
        setIsEnrolling(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push('/login');
                return;
            }

            const enrollmentPayload = await createPaymentIntent(String(course.id));
            if (!enrollmentPayload) {
                throw new Error('Unable to start enrollment.');
            }

            if (!enrollmentPayload.requiresPayment) {
                setIsEnrolled(true);
                resetPaymentStep();
                router.push(`/student/courses/${course.id}/learn`);
                return;
            }

            if (!enrollmentPayload.clientSecret || !enrollmentPayload.publishableKey) {
                throw new Error('Payment setup is incomplete. Please try again.');
            }

            setPaymentClientSecret(enrollmentPayload.clientSecret);
            setPaymentPublishableKey(enrollmentPayload.publishableKey);
        } catch (error) {
            setEnrollmentError(error instanceof Error ? error.message : 'Enrollment failed. Please try again.');
        } finally {
            setIsEnrolling(false);
        }
    };

    const handlePaymentConfirmed = async (paymentIntentId: string) => {
        setEnrollmentError('');
        setIsConfirmingPayment(true);

        try {
            const payload = await confirmEnrollment(String(course.id), paymentIntentId);
            if (!payload?.enrolled) {
                throw new Error('Enrollment confirmation failed.');
            }

            setIsEnrolled(true);
            resetPaymentStep();
            router.push(`/student/courses/${course.id}/learn`);
        } catch (error) {
            setEnrollmentError(error instanceof Error ? error.message : 'Enrollment confirmation failed.');
        } finally {
            setIsConfirmingPayment(false);
        }
    };

    const toggleSection = (idx: number) => {
        if (openSections.includes(idx)) {
            setOpenSections(openSections.filter(i => i !== idx));
        } else {
            setOpenSections([...openSections, idx]);
        }
    };

    const computedDurationFromLessons = formatCourseDuration(
        course.modules.reduce((courseAcc, moduleItem) => {
            return courseAcc + moduleItem.lessons.reduce((moduleAcc, lessonItem) => {
                return moduleAcc + getLessonDurationSeconds(lessonItem as unknown as Record<string, unknown>);
            }, 0);
        }, 0),
    );

    const displayDuration = course.duration || computedDurationFromLessons;
    const instructorProfileBasePath = isInstructorRoute ? '/instructor/instructors' : '/student/instructors';
    const instructorBio = String(course.authorBio || '').trim();
    const isFollowingInstructor = following.some((item) => (
        item.userId === instructorFollowTargetId
        || (instructorSupabaseId && item.supabaseId === instructorSupabaseId)
    ));
    const getModuleDuration = (module: Course['modules'][number]) => {
        if (module.duration) return module.duration;

        const moduleSeconds = module.lessons.reduce((moduleAcc, lessonItem) => {
            return moduleAcc + getLessonDurationSeconds(lessonItem as unknown as Record<string, unknown>);
        }, 0);

        return formatCourseDuration(moduleSeconds);
    };

    return (
        <div className="min-h-screen bg-slate-50 relative">
            {/* Hero Section with Dynamic Background */}
            <div className={`absolute top-0 left-0 right-0 h-[480px] ${course.image} z-0`}>
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"></div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-28 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                    {/* Main Content (Left) */}
                    <div className="lg:col-span-2 space-y-12">
                        {/* Hero Text Section */}
                        <div className="text-white">
                            <span className="bg-emerald-500 text-white text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest mb-4 inline-block">
                                {course.category}
                            </span>
                            <h1 className="text-4xl sm:text-5xl font-bold mb-6">{course.title}</h1>
                            <p className="text-white/90 text-lg mb-8 max-w-2xl">
                                {course.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-white/80">
                                <div className="flex items-center gap-1">
                                    <LuStar className="text-yellow-400 fill-yellow-400 h-4 w-4" />
                                    <span>{course.rating || 4.8} rating</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <LuUsers className="h-4 w-4" />
                                    <span>{(course.studentCount || 0).toLocaleString()} students</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <LuClock className="h-4 w-4" />
                                    <span>{displayDuration}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <LuLayoutGrid className="h-4 w-4" />
                                    <span>{course.modules.reduce((acc, m) => acc + m.lessons.length + (m.quizzes?.length || 0), 0)} items</span>
                                </div>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-white/70 font-medium">
                                <span>
                                    Created by <span className="text-emerald-400 underline cursor-pointer font-bold">{course.author}</span>
                                </span>
                            </div>
                        </div>

                        {/* Curriculum Section */}
                        <section id="course-curriculum" className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-bold text-secondary">Course Curriculum</h2>
                                <span className="text-sm font-medium text-slate-500">
                                    {course.modules.length} Modules • {course.modules.reduce((acc, m) => acc + m.lessons.length + (m.quizzes?.length || 0), 0)} Items
                                </span>
                            </div>

                            <div className="space-y-4">
                                {course.modules.length > 0 ? (
                                    course.modules.map((module, idx) => (
                                        <div key={module.id} className="border border-slate-100 rounded-xl overflow-hidden bg-white shadow-sm">
                                            <button
                                                onClick={() => toggleSection(idx)}
                                                className="w-full flex items-center justify-between p-5 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                                            >
                                                <div className="flex items-center gap-4 text-left">
                                                    <span className="font-bold text-secondary">{module.title}</span>
                                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                        {module.lessons.length + (module.quizzes?.length || 0)} items • {getModuleDuration(module)}
                                                    </span>
                                                </div>
                                                {openSections.includes(idx) ? <LuChevronUp className="text-slate-400" /> : <LuChevronDown className="text-slate-400" />}
                                            </button>

                                            {openSections.includes(idx) && (
                                                <div className="border-t border-slate-50 py-2">
                                                    {module.lessons.map((lesson) => (
                                                        <div key={lesson.id} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors cursor-pointer group">
                                                            <div className="flex items-center gap-3">
                                                                {completedLessons.has(String(lesson.id)) ? (
                                                                    <LuCircleCheck className="h-5 w-5 text-emerald-500" />
                                                                ) : (isInstructor || isEnrolled) ? (
                                                                    <LuPlay className="h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" />
                                                                ) : (
                                                                    <LuLock className="h-4 w-4 text-slate-300" />
                                                                )}
                                                                <span className={`text-[15px] font-medium transition-colors ${completedLessons.has(String(lesson.id)) ? 'text-emerald-600' : 'text-slate-700'}`}>
                                                                    {lesson.title}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-4">
                                                                <span className="text-[13px] font-medium text-slate-400">{lesson.duration}</span>
                                                                {!isEnrolled && !isInstructor && (
                                                                    <LuLock className="h-4 w-4 text-slate-300" />
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {module.quizzes?.map((quiz) => (
                                                        <div key={quiz.id} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors cursor-pointer group border-t border-slate-50/50">
                                                            <div className="flex items-center gap-3">
                                                                {(isInstructor || isEnrolled) ? (
                                                                    <LuFileText className="h-5 w-5 text-primary/50 group-hover:text-primary transition-colors" />
                                                                ) : (
                                                                    <LuLock className="h-4 w-4 text-slate-300" />
                                                                )}
                                                                <span className="text-[15px] font-bold text-slate-700">
                                                                    {quiz.title} (Quiz)
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-4">
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-primary/40">Quiz Item</span>
                                                                {!isEnrolled && !isInstructor && (
                                                                    <LuLock className="h-4 w-4 text-slate-300" />
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="rounded-xl border border-dashed border-slate-200 p-12 text-center text-slate-500 bg-slate-50/50">
                                        <LuClock className="h-10 w-10 mx-auto mb-4 opacity-20" />
                                        <p className="font-medium italic">Course content is being updated. Check back soon!</p>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Instructor Section */}
                        <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                            <h2 className="text-2xl font-bold text-secondary mb-8">Instructor</h2>
                            <div className="flex items-center gap-5">
                                {course.authorAvatar ? (
                                    <img
                                        src={course.authorAvatar}
                                        alt={course.author}
                                        className="h-20 w-20 rounded-full object-cover shadow-lg shadow-emerald-500/20"
                                    />
                                ) : (
                                    <div className="h-20 w-20 rounded-full bg-emerald-500 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-emerald-500/20">
                                        {course.author.split(' ').map(n => n[0]).join('')}
                                    </div>
                                )}
                                <div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h3 className="text-xl font-bold text-secondary">{course.author}</h3>
                                        {!isInstructorRoute && instructorFollowTargetId && (
                                            <FollowButton
                                                targetUserId={instructorFollowTargetId}
                                                isFollowing={isFollowingInstructor}
                                                onMutationSuccess={refreshFollows}
                                                onError={setFollowError}
                                            />
                                        )}
                                    </div>
                                    <p className="text-slate-500 font-medium">{course.instructorPosition || 'Instructor'} • {(course.instructorTotalStudents || 0).toLocaleString()} students</p>
                                    <p className="text-sm text-slate-400 mt-1 max-w-md">
                                        {instructorBio || 'This instructor has not added a bio yet.'}
                                    </p>
                                    {followError && (
                                        <p className="mt-2 text-xs text-rose-500">{followError}</p>
                                    )}
                                    {course.instructorId && (
                                        <Link
                                            href={`${instructorProfileBasePath}/${course.instructorId}`}
                                            className="mt-2 inline-block text-sm font-semibold text-primary hover:text-primary-hover"
                                        >
                                            View profile
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Sticky Sidebar (Right) */}
                    <div className="relative">
                        <div className="lg:sticky lg:top-24 bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100">
                            {/* Visual Preview */}
                            <div className={`relative h-56 ${course.image} flex items-center justify-center group cursor-pointer`}>
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all"></div>
                                <div className="relative z-10 h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-all">
                                    <LuPlay className="h-6 w-6 text-primary ml-1" />
                                </div>
                            </div>

                            <div className="p-8 space-y-4">
                                <div className="mb-4">
                                    {(course.price ?? 0) === 0 ? (
                                        <span className="text-3xl font-black text-secondary">Free</span>
                                    ) : (
                                        <span className="text-3xl font-black text-secondary">${course.price}</span>
                                    )}
                                </div>

                                <button
                                    onClick={handleEnroll}
                                    disabled={isCheckingEnrollment || isEnrolling || isConfirmingPayment}
                                    className="w-full bg-emerald-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
                                >
                                    {isInstructorRoute ? (
                                        "View Content"
                                    ) : isCheckingEnrollment ? (
                                        "Checking..."
                                    ) : isEnrolling ? (
                                        "Enrolling..."
                                    ) : isConfirmingPayment ? (
                                        "Finalizing..."
                                    ) : isInstructor ? (
                                        "Check Course"
                                    ) : isEnrolled ? (
                                        "Go to Course"
                                    ) : (course.price ?? 0) === 0 ? (
                                        "Enroll Free Now"
                                    ) : (
                                        "Buy Now"
                                    )}
                                </button>

                                {!isInstructor && !isEnrolled && paymentClientSecret && stripePromise && (
                                    <Elements
                                        stripe={stripePromise}
                                        options={{
                                            clientSecret: paymentClientSecret,
                                        }}
                                    >
                                        <CheckoutForm
                                            onPaymentConfirmed={handlePaymentConfirmed}
                                            isDisabled={isEnrolling || isConfirmingPayment}
                                        />
                                    </Elements>
                                )}

                                {enrollmentError && (
                                    <p className="text-xs text-rose-600">{enrollmentError}</p>
                                )}

                                <div className="pt-6 space-y-4 border-t border-slate-50">
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <LuCircleCheck className="h-5 w-5 text-emerald-500 shrink-0" />
                                        <span className="text-sm font-semibold">Full lifetime access</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <LuGraduationCap className="h-5 w-5 text-emerald-500 shrink-0" />
                                        <span className="text-sm font-semibold">Certificate of completion</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <LuFileText className="h-5 w-5 text-emerald-500 shrink-0" />
                                        <span className="text-sm font-semibold">Multiple downloadable resources</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div >
        </div >
    );
}
