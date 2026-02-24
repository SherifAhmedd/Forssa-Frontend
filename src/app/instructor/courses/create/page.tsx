'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
    LuImage, LuSave, LuUpload, LuDollarSign, LuBookOpen, LuTag, LuType,
    LuX, LuPlus, LuTrash, LuVideo, LuGripVertical, LuMonitor, LuChevronDown, LuChevronUp, LuFileVideo, LuClock
} from 'react-icons/lu';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { formatLessonDuration } from '@/utils/courseDuration';
import { categories as courseCategories } from '@/data/courses';
import QuizBuilder, { QuizInput } from '@/components/quiz/QuizBuilder';

interface Lesson {
    id: string;
    title: string;
    videoName: string | null;
    videoFile: File | null;
    duration: string | null;
}

interface Module {
    id: string;
    title: string;
    lessons: Lesson[];
    isOpen: boolean;
    quiz?: QuizInput;
    showQuizBuilder?: boolean;
}

export default function CreateCoursePage() {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [requiresPosition, setRequiresPosition] = useState(false);
    const isSubmittingRef = useRef(false);
    const router = useRouter();
    const supabase = createClient();

    // Form state
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        level: "Beginner",
        price: "",
        thumbnail: null as File | null
    });

    // Curriculum State
    const [modules, setModules] = useState<Module[]>([
        {
            id: 'mod-1',
            title: 'Introduction',
            lessons: [
                { id: 'les-1', title: 'Course Overview', videoName: null, videoFile: null, duration: null }
            ],
            isOpen: true
        }
    ]);

    const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData({ ...formData, thumbnail: e.target.files[0] });
        }
    };

    // Module Handlers
    const addModule = () => {
        const newModule: Module = {
            id: `mod-${Date.now()}`,
            title: `Module ${modules.length + 1}`,
            lessons: [],
            isOpen: true
        };
        setModules([...modules, newModule]);
    };

    const updateModuleTitle = (id: string, newTitle: string) => {
        setModules(modules.map(m => m.id === id ? { ...m, title: newTitle } : m));
    };

    const deleteModule = (id: string) => {
        setModules(modules.filter(m => m.id !== id));
    };

    const toggleModule = (id: string) => {
        setModules(modules.map(m => m.id === id ? { ...m, isOpen: !m.isOpen } : m));
    };

    // Lesson Handlers
    const addLesson = (moduleId: string) => {
        const newLesson: Lesson = {
            id: `les-${Date.now()}`,
            title: 'New Lesson',
            videoName: null,
            videoFile: null,
            duration: null,
        };
        setModules(modules.map(m =>
            m.id === moduleId ? { ...m, lessons: [...m.lessons, newLesson], isOpen: true } : m
        ));
    };

    const updateLessonTitle = (moduleId: string, lessonId: string, newTitle: string) => {
        setModules(modules.map(m =>
            m.id === moduleId ? {
                ...m,
                lessons: m.lessons.map(l => l.id === lessonId ? { ...l, title: newTitle } : l)
            } : m
        ));
    };

    const deleteLesson = (moduleId: string, lessonId: string) => {
        setModules(modules.map(m =>
            m.id === moduleId ? {
                ...m,
                lessons: m.lessons.filter(l => l.id !== lessonId)
            } : m
        ));
    };

    const getVideoDuration = (file: File): Promise<number> => {
        return new Promise((resolve) => {
            const video = document.createElement('video');
            video.preload = 'metadata';
            video.onloadedmetadata = () => {
                window.URL.revokeObjectURL(video.src);
                resolve(Math.round(video.duration));
            };
            video.onerror = () => {
                resolve(0);
            };
            video.src = URL.createObjectURL(file);
        });
    };

    const handleVideoUpload = async (moduleId: string, lessonId: string, e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const fileName = file.name;

            // Calculate duration immediately
            const durationSeconds = await getVideoDuration(file);
            const durationString = formatLessonDuration(durationSeconds);

            setModules(modules.map(m =>
                m.id === moduleId ? {
                    ...m,
                    lessons: m.lessons.map(l => l.id === lessonId ? {
                        ...l,
                        videoName: fileName,
                        videoFile: file,
                        duration: durationString
                    } : l)
                } : m
            ));
        }
    };

    const uploadLessonVideo = async (file: File, userId: string, courseId: string, modulePosition: number, lessonPosition: number) => {
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const path = `${userId}/${courseId}/module-${modulePosition}/lesson-${lessonPosition}-${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
            .from('course-videos')
            .upload(path, file, { upsert: false });

        if (uploadError) {
            throw new Error(uploadError.message);
        }

        const { data } = supabase.storage.from('course-videos').getPublicUrl(path);
        if (!data || !data.publicUrl) {
            throw new Error('Failed to generate public URL for video.');
        }
        return data.publicUrl;
    };

    const uploadThumbnail = async (file: File, userId: string, courseId: string) => {
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const path = `${userId}/${courseId}/thumbnail-${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
            .from('course-videos')
            .upload(path, file, { upsert: false });

        if (uploadError) {
            throw new Error(`Thumbnail upload failed: ${uploadError.message}`);
        }

        const { data } = supabase.storage.from('course-videos').getPublicUrl(path);
        return data.publicUrl;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // Guard against double-submission
        if (isSubmittingRef.current) return;
        isSubmittingRef.current = true;
        setMessage(null);
        setRequiresPosition(false);
        setIsLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push('/login');
                return;
            }

            let instructorPosition: string | null = null;

            let { data: userRecord } = await supabase
                .from('Users')
                .select('InstructorPosition')
                .eq('SupabaseId', user.id)
                .maybeSingle();

            if (!userRecord) {
                const fallbackUserRecord = await supabase
                    .from('Users')
                    .select('InstructorPosition')
                    .eq('id', user.id)
                    .maybeSingle();
                userRecord = fallbackUserRecord.data || null;
            }

            instructorPosition = String((userRecord as any)?.InstructorPosition || '').trim() || null;

            if (!instructorPosition) {
                const metadataPosition = String(
                    user.user_metadata?.instructor_position
                    || user.user_metadata?.instructorPosition
                    || '',
                ).trim();

                if (metadataPosition) {
                    const { data: updateBySupabaseId, error: updateBySupabaseIdError } = await supabase
                        .from('Users')
                        .update({ InstructorPosition: metadataPosition })
                        .eq('SupabaseId', user.id)
                        .select('InstructorPosition')
                        .maybeSingle();

                    if (!updateBySupabaseIdError && updateBySupabaseId) {
                        instructorPosition = String((updateBySupabaseId as any)?.InstructorPosition || '').trim() || metadataPosition;
                    } else {
                        const { data: updateByInternalId, error: updateByInternalIdError } = await supabase
                            .from('Users')
                            .update({ InstructorPosition: metadataPosition })
                            .eq('id', user.id)
                            .select('InstructorPosition')
                            .maybeSingle();

                        if (!updateByInternalIdError && updateByInternalId) {
                            instructorPosition = String((updateByInternalId as any)?.InstructorPosition || '').trim() || metadataPosition;
                        }
                    }
                }
            }

            if (!instructorPosition) {
                setRequiresPosition(true);
                setMessage('You need to enter your instructor position before creating a course.');
                router.push('/instructor/profile/edit?redirect=%2Finstructor%2Fcourses%2Fcreate');
                return;
            }

            const newCourseId = crypto.randomUUID();

            // 1. Upload Thumbnail if exists
            let thumbnailUrl = null;
            if (formData.thumbnail) {
                setMessage('Uploading course thumbnail...');
                thumbnailUrl = await uploadThumbnail(formData.thumbnail, user.id, newCourseId);
            }

            // 2. Create Course Record
            setMessage('Creating course record...');
            const { data: course, error } = await supabase
                .from('courses')
                .insert([{
                    id: newCourseId,
                    title: formData.title,
                    description: formData.description,
                    category: formData.category,
                    level: formData.level,
                    thumbnail_url: thumbnailUrl,
                    price: formData.price ? Number(formData.price) : 0,
                    instructor_id: user.id,
                }])
                .select()
                .single();

            if (error || !course) {
                throw new Error(error?.message || 'Failed to create course record.');
            }

            // 3. Create Modules and Lessons
            for (let moduleIndex = 0; moduleIndex < modules.length; moduleIndex += 1) {
                const moduleItem = modules[moduleIndex];
                const newModuleId = crypto.randomUUID();

                setMessage(`Creating Module ${moduleIndex + 1}: ${moduleItem.title}...`);
                const { data: module, error: moduleError } = await supabase
                    .from('modules')
                    .insert([{
                        id: newModuleId,
                        course_id: newCourseId,
                        title: moduleItem.title || `Module ${moduleIndex + 1}`,
                        position: moduleIndex + 1,
                    }])
                    .select()
                    .single();

                if (moduleError || !module) {
                    throw new Error(moduleError?.message || 'Failed to create module.');
                }

                for (let lessonIndex = 0; lessonIndex < moduleItem.lessons.length; lessonIndex += 1) {
                    const lessonItem = moduleItem.lessons[lessonIndex];
                    const newLessonId = crypto.randomUUID();

                    let uploadedVideoUrl: string | null = null;
                    if (lessonItem.videoFile) {
                        setMessage(`Uploading video for Module ${moduleIndex + 1}, Lesson ${lessonIndex + 1}: ${lessonItem.title}...`);
                        console.log(`Uploading video for lesson: ${lessonItem.title || 'Untitled'}`);
                        uploadedVideoUrl = await uploadLessonVideo(
                            lessonItem.videoFile,
                            user.id,
                            String(newCourseId),
                            moduleIndex + 1,
                            lessonIndex + 1,
                        );
                        console.log(`Video uploaded successfully. URL: ${uploadedVideoUrl}`);
                    }

                    setMessage(`Saving Lesson ${lessonIndex + 1} data...`);
                    const { error: lessonError } = await supabase
                        .from('lessons')
                        .insert([{
                            id: newLessonId,
                            module_id: newModuleId,
                            title: lessonItem.title || `Lesson ${lessonIndex + 1}`,
                            video_url: uploadedVideoUrl,
                            duration: lessonItem.duration || '0:00',
                            position: lessonIndex + 1,
                        }]);

                    if (lessonError) {
                        console.error('Error inserting lesson:', lessonError);
                        throw new Error(lessonError.message);
                    }
                }

                // Save quiz if exists on this module
                if (moduleItem.quiz) {
                    setMessage(`Saving quiz for Module ${moduleIndex + 1}...`);
                    const { data: { session } } = await supabase.auth.getSession();
                    const token = session?.access_token;

                    const quizPayload = {
                        moduleId: newModuleId,
                        title: moduleItem.quiz.title,
                        description: moduleItem.quiz.description,
                        passingScore: moduleItem.quiz.passingScore,
                        position: 1,
                        questions: moduleItem.quiz.questions.map((q, qi) => ({
                            text: q.text,
                            points: q.points,
                            options: q.options.map(o => ({ text: o.text, isCorrect: o.isCorrect }))
                        }))
                    };

                    const quizRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Quizzes`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                        },
                        body: JSON.stringify(quizPayload)
                    });

                    if (!quizRes.ok) {
                        console.warn('Quiz save failed (non-critical):', await quizRes.text());
                    }
                }
            }

            setMessage('Success! Redirecting to dashboard...');
            setTimeout(() => {
                router.push('/instructor/dashboard');
                router.refresh();
            }, 800);
        } catch (submitError) {
            console.error('Submit error:', submitError);
            const errorMessage = submitError instanceof Error ? submitError.message : 'Failed to create course.';
            setMessage(`Error: ${errorMessage}`);
        } finally {
            setIsLoading(false);
            isSubmittingRef.current = false;
        }
    };


    return (
        <div className="min-h-screen bg-slate-50 py-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl">
                    <div className="mb-8 flex items-center justify-between">
                        <h1 className="text-3xl font-bold text-slate-900">Create New Course</h1>
                        <Link href="/instructor/dashboard" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition-all hover:bg-slate-100 hover:text-slate-900">
                            <LuX className="h-6 w-6" />
                        </Link>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {message && (
                            <div className={`rounded-xl border px-4 py-3 text-sm font-medium ${requiresPosition
                                ? 'border-amber-200 bg-amber-50 text-amber-700'
                                : 'border-slate-200 bg-white text-slate-700'
                                }`}>
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <span>{message}</span>
                                    {requiresPosition && (
                                        <Link
                                            href="/instructor/profile/edit?redirect=%2Finstructor%2Fcourses%2Fcreate"
                                            className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-primary ring-1 ring-primary/20 hover:bg-primary/5"
                                        >
                                            Update Profile Position
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* 1. Basic Information */}
                        <div className="rounded-3xl bg-white p-8 shadow-sm border border-slate-100">
                            <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900">
                                <LuBookOpen className="h-5 w-5 text-primary" />
                                Course Details
                            </h2>

                            <div className="grid grid-cols-1 gap-6">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Course Title</label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-3.5 flex items-center gap-2 text-slate-500">
                                            <LuType className="h-5 w-5" />
                                        </div>
                                        <input
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className="w-full rounded-xl border border-slate-200 pl-12 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                            placeholder="e.g. Advanced React Patterns"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
                                    <textarea
                                        rows={6}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                        placeholder="What will students learn in this course?"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">Category</label>
                                        <div className="relative">
                                            <div className="absolute left-4 top-3.5 flex items-center gap-2 text-slate-500">
                                                <LuTag className="h-5 w-5" />
                                            </div>
                                            <select
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                                className="w-full appearance-none rounded-xl border border-slate-200 pl-12 pr-10 py-3 text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                                required
                                            >
                                                <option value="" disabled>Select a category</option>
                                                {courseCategories.filter(c => c.id !== 'all').map(cat => (
                                                    <option key={cat.id} value={cat.label}>{cat.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">Level</label>
                                        <select
                                            value={formData.level}
                                            onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                        >
                                            <option value="Beginner">Beginner</option>
                                            <option value="Intermediate">Intermediate</option>
                                            <option value="Advanced">Advanced</option>
                                            <option value="All Levels">All Levels</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. Curriculum Builder */}
                        <div className="rounded-3xl bg-white p-8 shadow-sm border border-slate-100">
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                                    <LuMonitor className="h-5 w-5 text-primary" />
                                    Course Curriculum
                                </h2>
                                <button
                                    type="button"
                                    onClick={addModule}
                                    className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
                                >
                                    <LuPlus className="h-4 w-4" />
                                    Add Module
                                </button>
                            </div>

                            <div className="space-y-6">
                                {modules.map((module, mIndex) => (
                                    <div key={module.id} className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden">
                                        {/* Module Header */}
                                        <div className="flex items-center justify-between bg-white p-4 border-b border-slate-200">
                                            <div className="flex items-center gap-3 flex-1">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleModule(module.id)}
                                                    className="text-slate-400 hover:text-slate-600"
                                                >
                                                    {module.isOpen ? <LuChevronUp className="h-5 w-5" /> : <LuChevronDown className="h-5 w-5" />}
                                                </button>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-slate-500">Module {mIndex + 1}:</span>
                                                    <input
                                                        type="text"
                                                        value={module.title}
                                                        onChange={(e) => updateModuleTitle(module.id, e.target.value)}
                                                        className="bg-transparent font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/50 rounded px-2 py-1"
                                                        placeholder="Module Title"
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => deleteModule(module.id)}
                                                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                                    title="Delete Module"
                                                >
                                                    <LuTrash className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Lessons List */}
                                        {module.isOpen && (
                                            <div className="p-4 space-y-3">
                                                {module.lessons.map((lesson, lIndex) => (
                                                    <div key={lesson.id} className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm border border-slate-100">
                                                        <LuGripVertical className="h-5 w-5 text-slate-300 cursor-move" />
                                                        <div className="flex-1 space-y-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lesson {lIndex + 1}</span>
                                                                <input
                                                                    type="text"
                                                                    value={lesson.title}
                                                                    onChange={(e) => updateLessonTitle(module.id, lesson.id, e.target.value)}
                                                                    className="w-full bg-transparent font-medium text-slate-900 focus:outline-none focus:border-b focus:border-primary"
                                                                    placeholder="Lesson Title"
                                                                />
                                                            </div>
                                                            <div className="flex items-center gap-3">
                                                                <label className="flex items-center gap-2 text-xs font-semibold text-primary cursor-pointer hover:text-primary-hover group">
                                                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                                                                        <LuVideo className="h-4 w-4" />
                                                                    </div>
                                                                    <span>{lesson.videoName ? 'Change Video' : 'Upload Video'}</span>
                                                                    <input
                                                                        type="file"
                                                                        accept="video/*"
                                                                        className="hidden"
                                                                        onChange={(e) => handleVideoUpload(module.id, lesson.id, e)}
                                                                    />
                                                                </label>
                                                                {lesson.videoName && (
                                                                    <div className="flex flex-col gap-1">
                                                                        <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600">
                                                                            <LuFileVideo className="h-3 w-3" />
                                                                            <span className="max-w-[200px] truncate">{lesson.videoName}</span>
                                                                        </div>
                                                                        {lesson.duration && (
                                                                            <div className="flex items-center gap-1.5 px-1 text-[10px] font-bold text-slate-400">
                                                                                <LuClock className="h-2.5 w-2.5" />
                                                                                <span>{lesson.duration}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteLesson(module.id, lesson.id)}
                                                            className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                                            title="Delete Lesson"
                                                        >
                                                            <LuX className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                ))}

                                                <div className="flex gap-2 mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => addLesson(module.id)}
                                                        className="flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 py-3 text-sm font-semibold text-slate-500 hover:border-primary hover:text-primary transition-colors"
                                                    >
                                                        <LuPlus className="h-4 w-4" />
                                                        Add Lesson
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setModules(modules.map(m => m.id === module.id ? { ...m, showQuizBuilder: !m.showQuizBuilder } : m))}
                                                        className={`flex items-center gap-2 px-4 rounded-xl border-2 border-dashed py-3 text-sm font-semibold transition-colors ${module.quiz ? 'border-green-300 text-green-600 hover:border-green-400' : 'border-slate-200 text-slate-500 hover:border-purple-400 hover:text-purple-600'}`}
                                                    >
                                                        <LuPlus className="h-4 w-4" />
                                                        {module.quiz ? '✓ Quiz Added' : 'Add Quiz'}
                                                    </button>
                                                </div>

                                                {/* Quiz Builder */}
                                                {module.showQuizBuilder && (
                                                    <div className="mt-3">
                                                        <QuizBuilder
                                                            initialData={module.quiz}
                                                            onSave={(quiz) => {
                                                                setModules(modules.map(m =>
                                                                    m.id === module.id
                                                                        ? { ...m, quiz, showQuizBuilder: false }
                                                                        : m
                                                                ));
                                                            }}
                                                            onCancel={() => setModules(modules.map(m => m.id === module.id ? { ...m, showQuizBuilder: false } : m))}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 3. Media & Pricing */}
                        <div className="rounded-3xl bg-white p-8 shadow-sm border border-slate-100">
                            <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900">
                                <LuImage className="h-5 w-5 text-primary" />
                                Media & Pricing
                            </h2>

                            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Course Thumbnail</label>
                                    <div className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 py-12 transition-colors hover:bg-slate-100">
                                        <div className="text-center">
                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 mb-3">
                                                <LuUpload className="h-6 w-6 text-slate-400" />
                                            </div>
                                            <div className="mt-2 flex text-sm text-slate-600 justify-center">
                                                <label className="relative cursor-pointer rounded-md bg-transparent font-semibold text-primary focus-within:outline-none hover:text-primary-hover">
                                                    <span>Upload a file</span>
                                                    <input type="file" className="sr-only" accept="image/*" onChange={handleThumbnailChange} />
                                                </label>
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1">PNG, JPG, GIF up to 10MB</p>
                                        </div>
                                        {formData.thumbnail && (
                                            <p className="mt-2 text-sm text-slate-600 font-medium">{formData.thumbnail.name}</p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Price (USD)</label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-3.5 flex items-center gap-2 text-slate-500">
                                            <LuDollarSign className="h-5 w-5" />
                                        </div>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            className="w-full rounded-xl border border-slate-200 pl-12 pr-4 py-3 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <p className="mt-2 text-xs text-slate-500">Leave blank for free courses.</p>
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end pt-4 gap-4">
                            <button
                                type="button"
                                className="rounded-xl px-6 py-3 font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                            >
                                Save Draft
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex items-center gap-2 rounded-xl bg-primary px-8 py-3 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <>Creating...</>
                                ) : (
                                    <>
                                        <LuSave className="h-5 w-5" />
                                        Create Course
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div >
            </div >
        </div >
    );
}
