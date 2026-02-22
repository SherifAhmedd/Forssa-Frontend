'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { LuPlay, LuChevronLeft, LuMonitor, LuChevronRight, LuChevronDown, LuChevronUp, LuLock, LuInfo, LuDownload, LuPenLine, LuFolderOpen } from 'react-icons/lu';
import Link from 'next/link';

interface Lesson {
    id: string;
    title: string;
    video_url: string | null;
    position: number;
}

interface Module {
    id: string;
    title: string;
    lessons: Lesson[];
    isOpen: boolean;
}

export default function LearningPage() {
    const params = useParams();
    const [course, setCourse] = useState<any>(null);
    const [modules, setModules] = useState<Module[]>([]);
    const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFoundState, setNotFoundState] = useState(false);
    const [activeTab, setActiveTab] = useState<'overview' | 'resources' | 'notes'>('overview');
    const supabase = createClient();

    useEffect(() => {
        const loadContent = async () => {
            const courseId = String(params.id);

            const { data: courseData, error: courseError } = await supabase
                .from('courses')
                .select('*')
                .eq('id', courseId)
                .single();

            if (courseError || !courseData) {
                console.error('Course fetch error:', courseError);
                setNotFoundState(true);
                setLoading(false);
                return;
            }

            // Fetch instructor details separately to avoid join issues
            if (courseData.instructor_id) {
                let { data: userData } = await supabase
                    .from('Users')
                    .select('SupabaseId, FullName, Bio, AvatarUrl, Email')
                    .eq('SupabaseId', String(courseData.instructor_id))
                    .single();

                if (!userData) {
                    const { data: userByInternalId } = await supabase
                        .from('Users')
                        .select('SupabaseId, FullName, Bio, AvatarUrl, Email')
                        .eq('id', String(courseData.instructor_id))
                        .single();
                    userData = userByInternalId;
                }

                if (userData) {
                    const displayName = userData.FullName?.trim()
                        || (userData.Email ? userData.Email.split('@')[0] : null)
                        || 'Instructor';

                    courseData.instructor = {
                        id: userData.SupabaseId,
                        full_name: displayName,
                        bio: userData.Bio || '',
                        avatar_url: userData.AvatarUrl || ''
                    };
                }
            }

            setCourse(courseData);

            const { data: modulesData } = await supabase
                .from('modules')
                .select('*')
                .eq('course_id', courseId)
                .order('position', { ascending: true });

            const mappedModules = await Promise.all(
                (modulesData || []).map(async (mod, idx) => {
                    const { data: lessonsData } = await supabase
                        .from('lessons')
                        .select('*')
                        .eq('module_id', mod.id)
                        .order('position', { ascending: true });

                    return {
                        id: mod.id,
                        title: mod.title,
                        lessons: lessonsData || [],
                        isOpen: idx === 0
                    };
                })
            );

            setModules(mappedModules);

            // Set initial video
            if (mappedModules.length > 0 && mappedModules[0].lessons.length > 0) {
                setActiveLesson(mappedModules[0].lessons[0]);
            }

            setLoading(false);
        };

        loadContent();
    }, [params.id]);

    const toggleModule = (id: string) => {
        setModules(modules.map(m => m.id === id ? { ...m, isOpen: !m.isOpen } : m));
    };

    const allLessons = modules.flatMap(m => m.lessons);
    const currentIndex = allLessons.findIndex(l => l.id === activeLesson?.id);

    const handleNext = () => {
        if (currentIndex < allLessons.length - 1) {
            const nextLesson = allLessons[currentIndex + 1];
            setActiveLesson(nextLesson);
            // Auto open module
            const parentModule = modules.find(m => m.lessons.some(l => l.id === nextLesson.id));
            if (parentModule && !parentModule.isOpen) {
                toggleModule(parentModule.id);
            }
        }
    };

    const handlePrevious = () => {
        if (currentIndex > 0) {
            const prevLesson = allLessons[currentIndex - 1];
            setActiveLesson(prevLesson);
            // Auto open module
            const parentModule = modules.find(m => m.lessons.some(l => l.id === prevLesson.id));
            if (parentModule && !parentModule.isOpen) {
                toggleModule(parentModule.id);
            }
        }
    };

    if (notFoundState) return notFound();
    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">Loading your classroom...</div>;

    return (
        <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <Link href={`/student/courses/${params.id}`} className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-400 hover:text-slate-900">
                        <LuChevronLeft className="h-6 w-6" />
                    </Link>
                    <div>
                        <h1 className="text-slate-900 font-bold text-sm sm:text-base line-clamp-1">{course.title}</h1>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">Classroom Mode</p>
                        </div>
                    </div>
                </div>

                <Link href="/student/dashboard" className="hidden sm:flex items-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 py-2 rounded-xl text-sm font-bold transition-all">
                    Exit Classroom
                </Link>
            </header>

            <div className="flex flex-1 overflow-hidden flex-col lg:flex-row">
                {/* Sidebar Curriculum (Left) */}
                <aside className="w-full lg:w-96 bg-white flex flex-col overflow-hidden shrink-0 z-10 shadow-xl shadow-slate-200/50 border-r border-slate-100">
                    <div className="p-6 border-b border-slate-100">
                        <h3 className="text-slate-900 font-bold text-lg mb-1">Course Content</h3>
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                            <span className="text-emerald-600">Curriculum</span>
                            <span className="text-slate-400">{(modules.reduce((acc, m) => acc + m.lessons.length, 0))} Lessons</span>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar">
                        <div className="divide-y divide-slate-100">
                            {modules.map((module) => (
                                <div key={module.id} className="bg-white">
                                    <button
                                        onClick={() => toggleModule(module.id)}
                                        className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition-colors group"
                                    >
                                        <div className="pr-4">
                                            <h4 className="text-slate-900 font-bold text-sm mb-0.5 group-hover:text-emerald-600 transition-colors uppercase tracking-tight">{module.title}</h4>
                                            <p className="text-slate-400 text-[10px] uppercase font-black tracking-widest">{module.lessons.length} lessons</p>
                                        </div>
                                        {module.isOpen ? <LuChevronUp className="text-slate-400 h-4 w-4" /> : <LuChevronDown className="text-slate-400 h-4 w-4" />}
                                    </button>

                                    {module.isOpen && (
                                        <div className="bg-slate-50/50">
                                            {module.lessons.map((lesson) => (
                                                <button
                                                    key={lesson.id}
                                                    onClick={() => setActiveLesson(lesson)}
                                                    className={`w-full flex items-center gap-4 px-6 py-4 text-left transition-all relative ${activeLesson?.id === lesson.id
                                                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                                                        : 'text-slate-600 hover:bg-slate-100'
                                                        }`}
                                                >
                                                    <div className={`p-1.5 rounded-lg ${activeLesson?.id === lesson.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-500'
                                                        }`}>
                                                        <LuPlay className={`h-3 w-3 ${activeLesson?.id === lesson.id ? 'fill-white' : 'fill-slate-500'}`} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-bold line-clamp-1">{lesson.title}</p>
                                                        <p className={`text-[10px] font-black uppercase tracking-widest ${activeLesson?.id === lesson.id ? 'text-white/70' : 'text-slate-400'}`}>0:00 • Video</p>
                                                    </div>
                                                    {activeLesson?.id === lesson.id && (
                                                        <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-white/30"></div>
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Main Content Area (Right) */}
                <main className="flex-1 overflow-y-auto bg-white flex flex-col no-scrollbar">
                    {/* Video Section */}
                    <div className="aspect-video w-full max-h-[80vh] relative bg-black flex items-center justify-center shadow-2xl z-0">
                        {activeLesson?.video_url ? (
                            <video
                                key={activeLesson.video_url}
                                src={activeLesson.video_url}
                                controls
                                className="h-full w-full"
                                controlsList="nodownload"
                            />
                        ) : (
                            <div className="text-center p-12">
                                <LuMonitor className="h-16 w-16 text-slate-800 mx-auto mb-4" />
                                <p className="text-slate-500 font-medium">No video available for this lesson.</p>
                            </div>
                        )}
                    </div>

                    {/* Content Section */}
                    <div className="p-8 pb-20">
                        {/* Lesson Header & Progress */}
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 mb-10">
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="bg-emerald-600/10 text-emerald-600 px-2.5 py-1 rounded-lg text-[10px] uppercase font-black tracking-widest border border-emerald-600/20">
                                        Lesson {activeLesson?.position}
                                    </span>
                                    <span className="text-slate-400 text-xs font-bold">•</span>
                                    <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Video Content</span>
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">{activeLesson?.title}</h2>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={handlePrevious}
                                    disabled={currentIndex <= 0}
                                    className={`group flex-1 sm:flex-none border border-slate-200 hover:border-slate-300 bg-slate-50/50 text-slate-600 hover:text-slate-900 px-6 py-3 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${currentIndex <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <LuChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                                    Previous
                                </button>
                                <button
                                    onClick={handleNext}
                                    disabled={currentIndex >= allLessons.length - 1}
                                    className={`group flex-1 sm:flex-none bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-3 ${currentIndex >= allLessons.length - 1 ? 'opacity-50 cursor-not-allowed shadow-none' : ''}`}
                                >
                                    Next Lesson
                                    <LuChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                                </button>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex items-center gap-8 border-b border-slate-100 mb-8 overflow-x-auto no-scrollbar">
                            {[
                                { id: 'overview', label: 'Overview', icon: LuInfo },
                                { id: 'resources', label: 'Resources', icon: LuFolderOpen },
                                { id: 'notes', label: 'Notes', icon: LuPenLine }
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex items-center gap-2 py-4 text-sm font-black uppercase tracking-widest transition-all relative ${activeTab === tab.id
                                        ? 'text-emerald-500'
                                        : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    <tab.icon className="h-4 w-4" />
                                    {tab.label}
                                    {activeTab === tab.id && (
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full"></div>
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Tab Panels */}
                        <div className="min-h-[300px]">
                            {activeTab === 'overview' && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                                        <div className="lg:col-span-2 space-y-8">
                                            <div>
                                                <h3 className="text-slate-900 font-bold text-lg mb-4">About this lesson</h3>
                                                <p className="text-slate-600 leading-relaxed">
                                                    In this lesson, we dive deep into {activeLesson?.title}. You'll learn the core concepts and best practices to master this topic efficiently.
                                                </p>
                                            </div>
                                            {course?.description && (
                                                <div>
                                                    <h3 className="text-slate-900 font-bold text-lg mb-4">Course Description</h3>
                                                    <p className="text-slate-600 leading-relaxed line-clamp-4 hover:line-clamp-none transition-all cursor-pointer">
                                                        {course.description}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-6">
                                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
                                                <h4 className="text-slate-400 font-bold text-[10px] mb-4 uppercase tracking-[0.2em]">Instructor</h4>
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-400 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-500/10">
                                                        {course?.instructor?.full_name ? course.instructor.full_name.charAt(0) : 'I'}
                                                    </div>
                                                    <div>
                                                        <p className="text-slate-900 font-bold">{course?.instructor?.full_name || 'Instructor'}</p>
                                                        <p className="text-slate-500 text-xs font-medium">Course Instructor</p>
                                                    </div>
                                                </div>
                                                {course?.instructor?.id && (
                                                    <Link
                                                        href={`/student/instructors/${course.instructor.id}`}
                                                        className="mt-3 inline-block text-xs font-bold uppercase tracking-widest text-primary hover:text-primary-hover"
                                                    >
                                                        View profile
                                                    </Link>
                                                )}
                                                {course?.instructor?.bio && (
                                                    <p className="text-slate-500 text-xs mt-4 leading-relaxed line-clamp-2 italic">
                                                        "{course.instructor.bio}"
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'resources' && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-emerald-500/30 transition-all group flex items-center justify-between">
                                            <div className="flex items-center gap-4 text-slate-600">
                                                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 group-hover:scale-110 transition-transform">
                                                    <LuFolderOpen className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 mb-0.5">Lesson Handbook</p>
                                                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">PDF • 2.4 MB</p>
                                                </div>
                                            </div>
                                            <button className="p-2 text-slate-400 hover:text-emerald-500 transition-colors">
                                                <LuDownload className="h-5 w-5" />
                                            </button>
                                        </div>

                                        <div className="p-5 rounded-2xl bg-slate-50/50 border border-slate-200/50 flex items-center gap-4 grayscale opacity-60">
                                            <div className="p-3 rounded-xl bg-slate-100 text-slate-400">
                                                <LuLock className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-400 mb-0.5">Exercise Files</p>
                                                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Available Soon</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'notes' && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8 text-center">
                                        <div className="h-16 w-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                                            <LuPenLine className="h-8 w-8 text-slate-200" />
                                        </div>
                                        <h3 className="text-slate-900 font-bold text-lg mb-2">My Study Notes</h3>
                                        <p className="text-slate-500 max-w-sm mx-auto mb-8 text-sm">
                                            Take notes while you watch. They will be saved to your profile for future review.
                                        </p>
                                        <button className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all">
                                            Start Taking Notes
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
