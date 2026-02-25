'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { LuPlay, LuChevronLeft, LuMonitor, LuChevronRight, LuChevronDown, LuChevronUp, LuLock, LuInfo, LuDownload, LuPenLine, LuFolderOpen, LuCircleCheck, LuAward, LuExternalLink, LuClipboardList, LuMenu, LuX, LuPanelLeftClose, LuPanelLeftOpen } from 'react-icons/lu';
import Link from 'next/link';
import { formatLessonDuration, getLessonDurationSeconds } from '@/utils/courseDuration';
import QuizPlayer from '@/components/quiz/QuizPlayer';

interface Lesson {
    id: string;
    title: string;
    video_url: string | null;
    position: number;
    duration?: string;
}

interface Module {
    id: string;
    title: string;
    lessons: Lesson[];
    isOpen: boolean;
    quizzes?: any[];
}

interface CurriculumItem {
    type: 'lesson' | 'quiz';
    id: string;
    moduleId: string;
    data: any;
}

export default function LearningPage() {
    const params = useParams();
    const [course, setCourse] = useState<any>(null);
    const [modules, setModules] = useState<Module[]>([]);
    const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
    const [activeQuizModuleId, setActiveQuizModuleId] = useState<string | null>(null);
    const [moduleQuizzes, setModuleQuizzes] = useState<Record<string, { id: string; title: string }>>({});
    const [loading, setLoading] = useState(true);
    const [notFoundState, setNotFoundState] = useState(false);
    const [activeTab, setActiveTab] = useState<'overview' | 'resources' | 'notes'>('overview');
    const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
    const [completedQuizzes, setCompletedQuizzes] = useState<Set<string>>(new Set());
    const [noteContent, setNoteContent] = useState('');
    const [isSavingNote, setIsSavingNote] = useState(false);
    const [isTogglingComplete, setIsTogglingComplete] = useState(false);
    const [certificateLoadingMode, setCertificateLoadingMode] = useState<'view' | 'download' | null>(null);
    const [certificateError, setCertificateError] = useState('');
    const [token, setToken] = useState<string | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isQuizAttemptComplete, setIsQuizAttemptComplete] = useState(false);
    const supabase = createClient();

    const totalLessons = modules.reduce((acc, moduleItem) => acc + moduleItem.lessons.length, 0);
    const totalQuizzes = Object.keys(moduleQuizzes).length;
    const totalItems = totalLessons + totalQuizzes;

    const completedLessonsCount = modules.flatMap((moduleItem) => moduleItem.lessons).filter((lessonItem) => completedLessons.has(lessonItem.id)).length;
    const completedQuizzesCount = Object.keys(moduleQuizzes).filter((modId) => completedQuizzes.has(moduleQuizzes[modId].id)).length;
    const totalCompleted = completedLessonsCount + completedQuizzesCount;

    const completionPercent = totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 0;
    const isCourseCompleted = totalItems > 0 && totalCompleted >= totalItems;

    const getVideoDurationSeconds = (videoUrl: string) => new Promise<number>((resolve) => {
        if (!videoUrl) {
            resolve(0);
            return;
        }

        const video = document.createElement('video');
        const timeoutId = window.setTimeout(() => {
            cleanup();
            resolve(0);
        }, 8000);

        const cleanup = () => {
            window.clearTimeout(timeoutId);
            video.removeAttribute('src');
            video.load();
        };

        video.preload = 'metadata';
        video.onloadedmetadata = () => {
            const seconds = Number.isFinite(video.duration) ? Math.max(0, Math.round(video.duration)) : 0;
            cleanup();
            resolve(seconds);
        };
        video.onerror = () => {
            cleanup();
            resolve(0);
        };
        video.src = videoUrl;
    });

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
                .select(`
                    *,
                    lessons (*),
                    quizzes (id, title, position)
                `)
                .eq('course_id', courseId)
                .order('position', { ascending: true });

            const quizMap: Record<string, { id: string; title: string }> = {};

            const mappedModules = await Promise.all(
                (modulesData || []).map(async (mod, idx) => {
                    const lessonsData = mod.lessons || [];

                    // Extract quiz if it exists
                    if (mod.quizzes && mod.quizzes.length > 0) {
                        quizMap[String(mod.id)] = {
                            id: mod.quizzes[0].id,
                            title: mod.quizzes[0].title
                        };
                    }

                    const normalizedLessons = await Promise.all(
                        (lessonsData || []).map(async (lessonRow: any, lessonIndex: number) => {
                            let seconds = getLessonDurationSeconds(lessonRow as Record<string, any>);

                            if (seconds <= 0 && typeof lessonRow.video_url === 'string' && lessonRow.video_url.trim().length > 0) {
                                seconds = await getVideoDurationSeconds(lessonRow.video_url);
                            }

                            return {
                                id: String(lessonRow.id),
                                title: String(lessonRow.title || `Lesson ${lessonIndex + 1}`),
                                video_url: lessonRow.video_url ? String(lessonRow.video_url) : null,
                                position: Number(lessonRow.position ?? lessonIndex + 1),
                                duration: formatLessonDuration(seconds),
                            };
                        }),
                    );

                    return {
                        id: String(mod.id),
                        title: String(mod.title || `Module ${idx + 1}`),
                        lessons: normalizedLessons,
                        isOpen: idx === 0
                    };
                })
            );

            setModules(mappedModules);
            setModuleQuizzes(quizMap);

            // Fetch progress and notes
            const { data: { session } } = await supabase.auth.getSession();
            setToken(session?.access_token || null);

            const user = session?.user;
            if (user) {
                // Fetch internal user ID
                const { data: userDataRecord } = await supabase
                    .from('Users')
                    .select('id')
                    .eq('SupabaseId', user.id)
                    .maybeSingle();

                const internalUserId = userDataRecord?.id || user.id;

                // Fetch completed lessons
                const { data: progressData } = await supabase
                    .from('lesson_progress')
                    .select('lesson_id')
                    .eq('user_id', internalUserId)
                    .eq('is_completed', true);

                if (progressData) {
                    setCompletedLessons(new Set(progressData.map(p => p.lesson_id)));
                }

                // Fetch passed quizzes
                const { data: quizSubmissions } = await supabase
                    .from('quiz_submissions')
                    .select('quiz_id')
                    .eq('user_id', internalUserId)
                    .eq('is_passed', true);

                if (quizSubmissions) {
                    setCompletedQuizzes(new Set(quizSubmissions.map(s => s.quiz_id)));
                }
            }

            // Set initial video
            if (mappedModules.length > 0 && mappedModules[0].lessons.length > 0) {
                const firstLesson = mappedModules[0].lessons[0];
                setActiveLesson(firstLesson);
                fetchNote(firstLesson.id);
            }

            setLoading(false);
        };

        loadContent();
    }, [params.id]);

    const toggleModule = (id: string) => {
        setModules(modules.map(m => m.id === id ? { ...m, isOpen: !m.isOpen } : m));
    };

    const curriculumItems: CurriculumItem[] = modules.flatMap(m => {
        const items: CurriculumItem[] = m.lessons.map(l => ({
            type: 'lesson',
            id: l.id,
            moduleId: m.id,
            data: l
        }));
        if (moduleQuizzes[m.id]) {
            items.push({
                type: 'quiz',
                id: moduleQuizzes[m.id].id,
                moduleId: m.id,
                data: moduleQuizzes[m.id]
            });
        }
        return items;
    });

    const activeItemIndex = curriculumItems.findIndex(item => {
        if (activeQuizModuleId) {
            return item.type === 'quiz' && item.moduleId === activeQuizModuleId;
        }
        return item.type === 'lesson' && item.id === activeLesson?.id;
    });

    const handleNext = () => {
        if (activeItemIndex < curriculumItems.length - 1) {
            const nextItem = curriculumItems[activeItemIndex + 1];
            setIsQuizAttemptComplete(false);
            if (nextItem.type === 'lesson') {
                setActiveLesson(nextItem.data);
                setActiveQuizModuleId(null);
                fetchNote(nextItem.data.id);
            } else {
                setActiveQuizModuleId(nextItem.moduleId);
                setActiveLesson(null);
                if (window.innerWidth < 1024) {
                    setIsSidebarOpen(false);
                }
            }

            // Auto open module
            const parentModule = modules.find(m => m.id === nextItem.moduleId);
            if (parentModule && !parentModule.isOpen) {
                toggleModule(parentModule.id);
            }
        }
    };

    const handlePrevious = () => {
        if (activeItemIndex > 0) {
            const prevItem = curriculumItems[activeItemIndex - 1];
            setIsQuizAttemptComplete(false);
            if (prevItem.type === 'lesson') {
                setActiveLesson(prevItem.data);
                setActiveQuizModuleId(null);
                fetchNote(prevItem.data.id);
            } else {
                setActiveQuizModuleId(prevItem.moduleId);
                setActiveLesson(null);
            }

            // Auto open module
            const parentModule = modules.find(m => m.id === prevItem.moduleId);
            if (parentModule && !parentModule.isOpen) {
                toggleModule(parentModule.id);
            }
        }
    };

    const fetchNote = async (lessonId: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch internal user ID
        const { data: userDataRecord } = await supabase
            .from('Users')
            .select('id')
            .eq('SupabaseId', user.id)
            .maybeSingle();

        const internalUserId = userDataRecord?.id || user.id;

        const { data: noteData } = await supabase
            .from('lesson_notes')
            .select('content')
            .eq('user_id', internalUserId)
            .eq('lesson_id', lessonId)
            .maybeSingle();

        setNoteContent(noteData?.content || '');
    };

    const handleSaveNote = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !activeLesson) return;

        setIsSavingNote(true);

        // Fetch internal user ID
        const { data: userDataRecord } = await supabase
            .from('Users')
            .select('id')
            .eq('SupabaseId', user.id)
            .maybeSingle();

        const internalUserId = userDataRecord?.id || user.id;

        const { error } = await supabase
            .from('lesson_notes')
            .upsert({
                user_id: internalUserId,
                lesson_id: activeLesson.id,
                content: noteContent,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id,lesson_id' });

        if (error) console.error('Save note error:', error.message);
        setIsSavingNote(false);
    };

    const markLessonComplete = async (lessonId: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch internal user ID
        const { data: userDataRecord } = await supabase
            .from('Users')
            .select('id')
            .eq('SupabaseId', user.id)
            .maybeSingle();

        const internalUserId = userDataRecord?.id || user.id;

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/UserProgress/complete-lesson/${lessonId}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const newCompleted = new Set(completedLessons);
                newCompleted.add(lessonId);
                setCompletedLessons(newCompleted);
            }
        } catch (error) {
            console.error('Check backend lesson completion error:', error);
        }
    };

    const handleToggleComplete = async (lessonId: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        setIsTogglingComplete(true);

        const { data: userDataRecord } = await supabase
            .from('Users')
            .select('id')
            .eq('SupabaseId', user.id)
            .maybeSingle();

        const internalUserId = userDataRecord?.id || user.id;
        const isCurrentlyCompleted = completedLessons.has(lessonId);

        if (isCurrentlyCompleted) {
            const { error } = await supabase
                .from('lesson_progress')
                .delete()
                .eq('user_id', internalUserId)
                .eq('lesson_id', lessonId);

            if (!error) {
                const newCompleted = new Set(completedLessons);
                newCompleted.delete(lessonId);
                setCompletedLessons(newCompleted);
            }
        } else {
            await markLessonComplete(lessonId);
        }
        setIsTogglingComplete(false);
    };

    const handleLessonClick = (lesson: Lesson) => {
        setActiveLesson(lesson);
        setActiveQuizModuleId(null);
        fetchNote(lesson.id);
        if (window.innerWidth < 1024) {
            setIsSidebarOpen(false);
        }
    };


    const extractCertificateUrl = (payload: any, mode: 'view' | 'download') => {
        const source = payload || {};
        const nested = [source.data, source.result, source.payload].filter(Boolean);

        const candidates = mode === 'view'
            ? [source.viewUrl, source.view_url, source.url, source.certificateUrl, source.certificate_url]
            : [source.downloadUrl, source.download_url, source.url, source.certificateUrl, source.certificate_url];

        nested.forEach((item) => {
            candidates.push(
                item?.viewUrl,
                item?.view_url,
                item?.downloadUrl,
                item?.download_url,
                item?.url,
                item?.certificateUrl,
                item?.certificate_url,
            );
        });

        const matched = candidates.find((value) => typeof value === 'string' && /^https?:\/\//i.test(value.trim()));
        return matched ? String(matched).trim() : null;
    };

    const extractBase64Certificate = (payload: any): { base64: string; mimeType: string } | null => {
        const source = payload || {};
        const nested = [source.data, source.result, source.payload].filter(Boolean);

        const base64Candidates = [
            source.base64,
            source.fileBase64,
            source.file_base64,
            source.fileContent,
            source.file_content,
            source.fileContents,
            source.file_contents,
            ...nested.flatMap((item: any) => [
                item?.base64,
                item?.fileBase64,
                item?.file_base64,
                item?.fileContent,
                item?.file_content,
                item?.fileContents,
                item?.file_contents,
            ]),
        ];

        const contentTypeCandidates = [
            source.contentType,
            source.content_type,
            source.mimeType,
            source.mime_type,
            ...nested.flatMap((item: any) => [item?.contentType, item?.content_type, item?.mimeType, item?.mime_type]),
        ];

        const rawBase64 = base64Candidates.find((value) => typeof value === 'string' && value.trim().length > 0);
        if (!rawBase64) return null;

        const matchedMime = contentTypeCandidates.find((value) => typeof value === 'string' && value.trim().length > 0);
        return {
            base64: String(rawBase64).trim(),
            mimeType: matchedMime ? String(matchedMime).trim() : 'application/pdf',
        };
    };

    const handleCertificateAction = async (mode: 'view' | 'download') => {
        if (!isCourseCompleted || !course?.id) return;

        setCertificateLoadingMode(mode);
        setCertificateError('');

        // Pre-open window for view mode to bypass async popup blocking
        let viewWindow: Window | null = null;
        if (mode === 'view') {
            viewWindow = window.open('', '_blank');
            if (viewWindow) {
                viewWindow.document.write('<div style="font-family: sans-serif; height: 100vh; display: flex; align-items: center; justify-content: center; color: #64748b;">Generating your certificate...</div>');
            }
        }

        try {
            const proxyUrl = `/api/certificates/${encodeURIComponent(String(course.id))}?mode=${mode}`;

            const response = await fetch(proxyUrl, {
                method: 'GET',
                credentials: 'include',
            });

            if (!response.ok) {
                if (viewWindow) viewWindow.close();
                const errorPayload = await response.json().catch(() => null);
                const upstreamBody = String(errorPayload?.upstream?.body || '').trim();
                const upstreamStatus = errorPayload?.upstream?.status;
                const upstreamEndpoint = errorPayload?.upstream?.endpoint;

                if (upstreamBody) {
                    setCertificateError(
                        `${errorPayload?.message || 'Certificate request failed.'}${upstreamStatus ? ` (upstream ${upstreamStatus})` : ''}: ${upstreamBody}`,
                    );
                } else if (upstreamEndpoint) {
                    setCertificateError(
                        `${errorPayload?.message || 'Certificate request failed.'}${upstreamStatus ? ` (upstream ${upstreamStatus})` : ''} at ${upstreamEndpoint}`,
                    );
                } else {
                    setCertificateError(errorPayload?.message || 'Unable to download certificate right now.');
                }
                return;
            }

            const contentType = response.headers.get('content-type') || '';
            if (contentType.includes('application/pdf') || contentType.includes('application/octet-stream')) {
                const blob = await response.blob();
                const blobUrl = URL.createObjectURL(blob);

                if (mode === 'view' && viewWindow) {
                    viewWindow.location.href = blobUrl;
                } else if (mode === 'view') {
                    window.open(blobUrl, '_blank');
                } else {
                    const link = document.createElement('a');
                    link.href = blobUrl;
                    link.download = `${String(course?.title || 'certificate').replace(/\s+/g, '-').toLowerCase()}-certificate.pdf`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
                return;
            }

            const rawBody = await response.text();
            const trimmedBody = rawBody.trim();

            if (trimmedBody.startsWith('<!doctype html') || trimmedBody.startsWith('<html')) {
                const htmlBlob = new Blob([rawBody], { type: 'text/html' });
                const htmlBlobUrl = URL.createObjectURL(htmlBlob);

                if (mode === 'view' && viewWindow) {
                    viewWindow.location.href = htmlBlobUrl;
                } else if (mode === 'view') {
                    window.open(htmlBlobUrl, '_blank');
                } else {
                    const link = document.createElement('a');
                    link.href = htmlBlobUrl;
                    link.download = `${String(course?.title || 'certificate').replace(/\s+/g, '-').toLowerCase()}-certificate.html`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }

                return;
            }

            const parsedPayload = (() => {
                try {
                    return JSON.parse(rawBody);
                } catch {
                    return null;
                }
            })();

            if (!parsedPayload && /^https?:\/\//i.test(trimmedBody)) {
                if (mode === 'view' && viewWindow) {
                    viewWindow.location.href = trimmedBody;
                } else {
                    window.open(trimmedBody, '_blank');
                }
                return;
            }

            const payload = parsedPayload || null;
            const fallbackUrl = extractCertificateUrl(payload, mode);
            if (fallbackUrl) {
                if (mode === 'view' && viewWindow) {
                    viewWindow.location.href = fallbackUrl;
                } else {
                    window.open(fallbackUrl, '_blank');
                }
                return;
            }

            const base64Certificate = extractBase64Certificate(payload);
            if (base64Certificate) {
                const cleaned = base64Certificate.base64.includes(',')
                    ? base64Certificate.base64.split(',')[1]
                    : base64Certificate.base64;
                const binary = atob(cleaned);
                const bytes = new Uint8Array(binary.length);
                for (let index = 0; index < binary.length; index += 1) {
                    bytes[index] = binary.charCodeAt(index);
                }
                const blob = new Blob([bytes], { type: base64Certificate.mimeType || 'application/pdf' });
                const bUrl = URL.createObjectURL(blob);

                if (mode === 'view' && viewWindow) {
                    viewWindow.location.href = bUrl;
                } else if (mode === 'view') {
                    window.open(bUrl, '_blank');
                } else {
                    const link = document.createElement('a');
                    link.href = bUrl;
                    link.download = `${String(course?.title || 'certificate').replace(/\s+/g, '-').toLowerCase()}-certificate.pdf`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
                return;
            }

            if (viewWindow) viewWindow.close();
            setCertificateError(payload?.message || rawBody || 'Certificate response was invalid.');
        } catch (error) {
            if (viewWindow) viewWindow.close();
            console.error('Certificate action failed:', error);
            setCertificateError('Unable to load certificate right now.');
        } finally {
            setCertificateLoadingMode(null);
        }
    };

    if (notFoundState) return notFound();

    if (loading) {
        return <LearningPageSkeleton />;
    }

    return (
        <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-500 hover:text-primary lg:flex hidden"
                        title={isSidebarOpen ? "Close Sidebar" : "Open Sidebar"}
                    >
                        {isSidebarOpen ? <LuPanelLeftClose className="h-6 w-6" /> : <LuPanelLeftOpen className="h-6 w-6" />}
                    </button>
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-500 hover:text-primary lg:hidden flex"
                    >
                        {isSidebarOpen ? <LuX className="h-6 w-6" /> : <LuMenu className="h-6 w-6" />}
                    </button>
                    <Link href={`/student/courses/${params.id}`} className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-400 hover:text-slate-900">
                        <LuChevronLeft className="h-6 w-6" />
                    </Link>
                    <div>
                        <h1 className="text-slate-900 font-bold text-sm sm:text-base line-clamp-1">{course?.title}</h1>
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

            <div className="flex flex-1 overflow-hidden relative flex-col lg:flex-row">
                {/* Sidebar Curriculum (Left) */}
                <aside className={`
                    fixed inset-0 z-40 bg-white lg:relative lg:flex lg:flex-col lg:shrink-0 lg:shadow-xl lg:shadow-slate-200/50 lg:border-r lg:border-slate-100 transition-all duration-300 ease-in-out
                    ${isSidebarOpen ? 'translate-x-0 w-full lg:w-96' : '-translate-x-full lg:translate-x-0 lg:w-0 overflow-hidden'}
                `}>
                    <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                        <div>
                            <h3 className="text-slate-900 font-bold text-lg mb-1">Course Content</h3>
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                                <span className="text-emerald-600">Curriculum</span>
                                <span className="text-slate-400">{totalItems} {totalItems === 1 ? 'Item' : 'Items'}</span>
                            </div>
                        </div>
                        <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 hover:bg-slate-50 rounded-lg text-slate-400">
                            <LuX className="h-6 w-6" />
                        </button>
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
                                            <p className="text-slate-400 text-[10px] uppercase font-black tracking-widest">
                                                {module.lessons.length + (moduleQuizzes[module.id] ? 1 : 0)} items
                                            </p>
                                        </div>
                                        {module.isOpen ? <LuChevronUp className="text-slate-400 h-4 w-4" /> : <LuChevronDown className="text-slate-400 h-4 w-4" />}
                                    </button>

                                    {module.isOpen && (
                                        <div className="bg-slate-50/50">
                                            {module.lessons.map((lesson) => (
                                                <button
                                                    key={lesson.id}
                                                    onClick={() => handleLessonClick(lesson)}
                                                    className={`w-full flex items-center gap-4 px-6 py-4 text-left transition-all relative ${activeLesson?.id === lesson.id && !activeQuizModuleId
                                                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                                                        : 'text-slate-600 hover:bg-slate-100'
                                                        }`}
                                                >
                                                    <div className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${completedLessons.has(lesson.id)
                                                        ? 'bg-emerald-500 text-white'
                                                        : activeLesson?.id === lesson.id && !activeQuizModuleId
                                                            ? 'bg-white/20 text-white/40'
                                                            : 'bg-slate-100 text-slate-300'
                                                        }`}
                                                    >
                                                        <LuCircleCheck className={`h-4 w-4 ${completedLessons.has(lesson.id) ? 'animate-in zoom-in duration-300' : ''}`} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-bold line-clamp-1">{lesson.title}</p>
                                                        <p className={`text-[10px] font-black uppercase tracking-widest ${activeLesson?.id === lesson.id && !activeQuizModuleId ? 'text-white/70' : 'text-slate-400'}`}>{lesson.duration || '0:00'} • Video</p>
                                                    </div>
                                                    {activeLesson?.id === lesson.id && !activeQuizModuleId && (
                                                        <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-white/30"></div>
                                                    )}
                                                </button>
                                            ))}
                                            {/* Quiz item for this module */}
                                            {moduleQuizzes[module.id] && (
                                                <button
                                                    onClick={() => {
                                                        setActiveQuizModuleId(module.id);
                                                        setActiveLesson(null);
                                                        setIsSidebarOpen(false);
                                                        setIsQuizAttemptComplete(false);
                                                    }}
                                                    className={`w-full flex items-center gap-4 px-6 py-4 text-left transition-all relative ${activeQuizModuleId === module.id
                                                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                                                        : 'text-slate-600 hover:bg-slate-100'
                                                        }`}
                                                >
                                                    <div className={`p-1.5 rounded-lg flex items-center justify-center transition-all ${completedQuizzes.has(moduleQuizzes[module.id].id)
                                                        ? 'bg-emerald-500 text-white'
                                                        : activeQuizModuleId === module.id
                                                            ? 'bg-white/20 text-white'
                                                            : 'bg-slate-100 text-slate-300'
                                                        }`}
                                                    >
                                                        {completedQuizzes.has(moduleQuizzes[module.id].id)
                                                            ? <LuCircleCheck className="h-4 w-4 animate-in zoom-in duration-300" />
                                                            : <LuClipboardList className="h-4 w-4" />
                                                        }
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-bold line-clamp-1">{moduleQuizzes[module.id].title}</p>
                                                        <p className={`text-[10px] font-black uppercase tracking-widest ${activeQuizModuleId === module.id ? 'text-white/70' : 'text-slate-400'}`}>Quiz • Test Knowledge</p>
                                                    </div>
                                                    {activeQuizModuleId === module.id && (
                                                        <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/30"></div>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Main Content Area (Right) */}
                <main className="flex-1 overflow-y-auto bg-white flex flex-col no-scrollbar">
                    {/* Quiz Player - shown when a quiz is active */}
                    {activeQuizModuleId && moduleQuizzes[activeQuizModuleId] ? (
                        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-50">
                            <div className="max-w-4xl mx-auto mb-8">
                                <QuizPlayer
                                    quizId={moduleQuizzes[activeQuizModuleId].id}
                                    token={token}
                                    onComplete={(result) => {
                                        setIsQuizAttemptComplete(true);
                                        if (result.isPassed) {
                                            const newCompleted = new Set(completedQuizzes);
                                            newCompleted.add(moduleQuizzes[activeQuizModuleId].id);
                                            setCompletedQuizzes(newCompleted);
                                        }
                                    }}
                                />

                                {/* Quiz Navigation */}
                                {isQuizAttemptComplete && (
                                    <div className="mt-8 flex flex-wrap items-center gap-3 justify-center">
                                        <button
                                            onClick={handlePrevious}
                                            disabled={activeItemIndex <= 0}
                                            className={`group flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all border border-slate-200 hover:border-slate-300 bg-white text-slate-600 hover:text-slate-900 ${activeItemIndex <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <LuChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                                            Previous
                                        </button>
                                        <button
                                            onClick={handleNext}
                                            disabled={activeItemIndex >= curriculumItems.length - 1}
                                            className={`group flex items-center gap-2 px-8 py-3 rounded-2xl text-sm font-bold transition-all bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 ${activeItemIndex >= curriculumItems.length - 1 ? 'opacity-50 cursor-not-allowed shadow-none' : ''}`}
                                        >
                                            {activeItemIndex < curriculumItems.length - 1 && curriculumItems[activeItemIndex + 1].type === 'quiz' ? 'Next Quiz' : 'Next Lesson'}
                                            <LuChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Video Section */}
                            <div className="aspect-video w-full max-h-[80vh] relative bg-black flex items-center justify-center shadow-2xl z-0">
                                {activeLesson?.video_url ? (
                                    <video
                                        key={activeLesson.video_url}
                                        src={activeLesson.video_url}
                                        controls
                                        onEnded={() => markLessonComplete(activeLesson.id)}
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

                                    <div className="flex flex-wrap items-center gap-3">
                                        <button
                                            onClick={handlePrevious}
                                            disabled={activeItemIndex <= 0}
                                            className={`group flex-1 sm:flex-none border border-slate-200 hover:border-slate-300 bg-slate-50/50 text-slate-600 hover:text-slate-900 px-6 py-3 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeItemIndex <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <LuChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                                            Previous
                                        </button>
                                        <button
                                            onClick={handleNext}
                                            disabled={activeItemIndex >= curriculumItems.length - 1}
                                            className={`group flex-1 sm:flex-none bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-3 ${activeItemIndex >= curriculumItems.length - 1 ? 'opacity-50 cursor-not-allowed shadow-none' : ''}`}
                                        >
                                            {activeItemIndex < curriculumItems.length - 1 && curriculumItems[activeItemIndex + 1].type === 'quiz' ? 'Next Quiz' : 'Next Lesson'}
                                            <LuChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                                        </button>
                                    </div>
                                </div>

                                <div className="mb-8 rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-widest text-slate-400">Course Progress</p>
                                            <p className="mt-1 text-sm font-semibold text-slate-600">{completionPercent}% complete • {totalCompleted} of {totalItems} items</p>
                                        </div>
                                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${isCourseCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                                            {isCourseCompleted ? 'Completed' : 'In Progress'}
                                        </span>
                                    </div>

                                    {isCourseCompleted && (
                                        <div className="mt-4 flex flex-wrap items-center gap-3">
                                            <button
                                                onClick={() => handleCertificateAction('view')}
                                                disabled={certificateLoadingMode !== null}
                                                className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-white px-4 py-2.5 text-sm font-bold text-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {certificateLoadingMode === 'view' ? (
                                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                                                ) : (
                                                    <LuAward className="h-4 w-4" />
                                                )}
                                                View Certificate
                                                <LuExternalLink className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                onClick={() => handleCertificateAction('download')}
                                                disabled={certificateLoadingMode !== null}
                                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {certificateLoadingMode === 'download' ? (
                                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                                ) : (
                                                    <LuDownload className="h-4 w-4" />
                                                )}
                                                Download Certificate
                                            </button>
                                        </div>
                                    )}

                                    {certificateError && (
                                        <p className="mt-3 text-xs font-semibold text-rose-500">{certificateError}</p>
                                    )}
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
                                                    <div className="flex-1 text-left">
                                                        <p className="text-sm font-bold text-slate-400 mb-0.5">Exercise Files</p>
                                                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Available Soon</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'notes' && (
                                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                                            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8">
                                                <div className="flex items-center justify-between mb-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="h-12 w-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center shadow-sm">
                                                            <LuPenLine className="h-6 w-6 text-primary" />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-slate-900 font-bold text-lg">My Study Notes</h3>
                                                            <p className="text-slate-500 text-sm">Notes are private and saved automatically to your profile.</p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={handleSaveNote}
                                                        disabled={isSavingNote}
                                                        className="bg-primary text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all hover:bg-primary-hover disabled:opacity-50"
                                                    >
                                                        {isSavingNote ? 'Saving...' : 'Save Notes'}
                                                    </button>
                                                </div>

                                                <textarea
                                                    value={noteContent}
                                                    onChange={(e) => setNoteContent(e.target.value)}
                                                    placeholder="Start typing your notes for this lesson..."
                                                    className="w-full min-h-[300px] bg-white border border-slate-200 rounded-2xl p-6 text-slate-700 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none shadow-sm"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

function LearningPageSkeleton() {
    return (
        <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">
            {/* Header Skeleton */}
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20">
                <div className="flex items-center gap-6">
                    {/* Back Button Circle */}
                    <div className="h-11 w-11 rounded-full bg-slate-100 animate-pulse"></div>

                    {/* Brand/Breadcrumb */}
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-slate-100 animate-pulse"></div>
                        <div className="space-y-2">
                            <div className="h-4 w-32 bg-slate-100 rounded animate-pulse"></div>
                            <div className="h-3 w-20 bg-slate-50 rounded animate-pulse"></div>
                        </div>
                    </div>
                </div>

                {/* Profile/Menu Logout buttons */}
                <div className="flex items-center gap-3">
                    <div className="h-11 w-28 bg-slate-100 rounded-2xl animate-pulse hidden sm:block"></div>
                    <div className="h-11 w-11 rounded-full bg-slate-100 animate-pulse"></div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden relative flex-col lg:flex-row">
                {/* Sidebar Skeleton */}
                <aside className="hidden lg:flex flex-col shrink-0 w-96 bg-white border-r border-slate-100 transition-all duration-300">
                    <div className="p-8 border-b border-slate-100 space-y-4">
                        <div className="h-7 w-40 bg-slate-100 rounded animate-pulse"></div>
                        <div className="flex justify-between items-center">
                            <div className="h-3 w-24 bg-slate-100 rounded animate-pulse"></div>
                            <div className="h-6 w-12 bg-slate-50 rounded-full animate-pulse"></div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-8">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="space-y-5">
                                <div className="flex items-center justify-between px-2">
                                    <div className="h-5 w-48 bg-slate-100/80 rounded animate-pulse"></div>
                                    <div className="h-4 w-4 bg-slate-100 rounded animate-pulse"></div>
                                </div>
                                <div className="space-y-4">
                                    {[1, 2].map((j) => (
                                        <div key={j} className="flex items-center gap-4 px-2">
                                            {/* Circular Icon Placeholder */}
                                            <div className="h-10 w-10 rounded-full bg-slate-50 border border-slate-100 animate-pulse shrink-0"></div>
                                            <div className="space-y-2 flex-1 pt-1">
                                                <div className="h-3.5 w-full bg-slate-50 rounded animate-pulse"></div>
                                                <div className="h-2.5 w-1/3 bg-slate-50/60 rounded animate-pulse"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </aside>

                {/* Main Content Skeleton */}
                <main className="flex-1 overflow-y-auto bg-white flex flex-col no-scrollbar">
                    {/* Video Placeholder - Darker slate per screenshot */}
                    <div className="aspect-video w-full max-h-[80vh] bg-[#0F172A] flex items-center justify-center overflow-hidden relative">
                        {/* Play button skeleton */}
                        <div className="h-20 w-20 rounded-full border-[6px] border-slate-800/50 flex items-center justify-center bg-slate-800/20 backdrop-blur-sm animate-pulse">
                            <div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[20px] border-l-slate-700/50 border-b-[12px] border-b-transparent ml-1.5"></div>
                        </div>
                    </div>

                    {/* Content Section Placeholder */}
                    <div className="max-w-[1200px] mx-auto w-full p-8 lg:p-12 space-y-12">
                        {/* Title Section */}
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
                            <div className="space-y-6 flex-1">
                                <div className="flex gap-2">
                                    <div className="h-6 w-24 bg-slate-100 rounded-full animate-pulse"></div>
                                    <div className="h-6 w-24 bg-slate-100 rounded-full animate-pulse"></div>
                                </div>
                                <div className="space-y-3">
                                    <div className="h-12 w-full max-w-2xl bg-slate-100 rounded-2xl animate-pulse"></div>
                                    <div className="h-4 w-48 bg-slate-50 rounded animate-pulse"></div>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <div className="h-14 w-40 bg-slate-100 rounded-2xl animate-pulse"></div>
                                <div className="h-14 w-40 bg-emerald-500/10 rounded-2xl animate-pulse border border-emerald-500/20"></div>
                            </div>
                        </div>

                        {/* Progress Bar Card Skeleton */}
                        <div className="rounded-3xl border border-slate-100 bg-slate-50/40 p-8 space-y-6">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div className="space-y-3">
                                    <div className="h-4 w-32 bg-slate-200/60 rounded animate-pulse"></div>
                                    <div className="h-6 w-64 bg-slate-200/80 rounded-xl animate-pulse"></div>
                                </div>
                                <div className="h-9 w-28 bg-emerald-500/20 rounded-full animate-pulse"></div>
                            </div>
                            <div className="h-3 w-full bg-slate-200/40 rounded-full overflow-hidden">
                                <div className="h-full w-1/3 bg-slate-200/60 rounded-full"></div>
                            </div>
                        </div>

                        {/* Tabs Placeholder */}
                        <div className="flex gap-10 border-b border-slate-100 pb-0.5">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="pb-4 relative">
                                    <div className="h-5 w-24 bg-slate-100 rounded-lg animate-pulse"></div>
                                    {i === 1 && <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500/30 rounded-t-full"></div>}
                                </div>
                            ))}
                        </div>

                        {/* Body-Grid Placeholder */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                            <div className="lg:col-span-2 space-y-8">
                                <div className="h-7 w-48 bg-slate-100 rounded-xl animate-pulse"></div>
                                <div className="space-y-4">
                                    <div className="h-4 w-full bg-slate-50 rounded animate-pulse"></div>
                                    <div className="h-4 w-full bg-slate-50 rounded animate-pulse"></div>
                                    <div className="h-4 w-full bg-slate-50 rounded animate-pulse"></div>
                                    <div className="h-4 w-2/3 bg-slate-50 rounded animate-pulse"></div>
                                </div>
                            </div>

                            {/* Instructor Card Sidebar */}
                            <div className="space-y-6">
                                <div className="h-40 bg-slate-50 rounded-3xl border border-slate-100 animate-pulse border-dashed border-2"></div>
                                <div className="h-24 bg-slate-50/50 rounded-2xl animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
