'use client';

import { useState, useEffect } from 'react';
import { LuCircle, LuCheck, LuX, LuTrophy, LuRotateCcw } from 'react-icons/lu';

interface Option {
    id: string;
    text: string;
}

interface Question {
    id: string;
    text: string;
    points: number;
    options: Option[];
}

interface Quiz {
    id: string;
    title: string;
    description?: string;
    passingScore: number;
    questions: Question[];
}

interface QuizResult {
    score: number;
    isPassed: boolean;
    earnedPoints: number;
    totalPoints: number;
    passingScore: number;
    feedback?: string;
    submittedAt?: string;
}

interface QuizPlayerProps {
    quizId: string;
    token: string | null;
    onComplete?: (result: QuizResult) => void;
}

export default function QuizPlayer({ quizId, token, onComplete }: QuizPlayerProps) {
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [answers, setAnswers] = useState<Record<string, string>>({}); // questionId -> optionId
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<QuizResult | null>(null);
    const [lastSubmission, setLastSubmission] = useState<QuizResult | null>(null);
    const [isViewingHistory, setIsViewingHistory] = useState(false);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                setLoading(true);

                // Fetch Quiz
                const quizRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Quizzes/${quizId}`);
                if (!quizRes.ok) throw new Error('Failed to load quiz');
                const quizData = await quizRes.json();
                setQuiz(quizData.data);

                // Fetch Latest Submission
                if (token) {
                    const subRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Quizzes/${quizId}/latest-submission`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (subRes.ok) {
                        const subData = await subRes.json();
                        if (subData.data) {
                            setLastSubmission(subData.data);
                            setIsViewingHistory(true);
                        }
                    }
                }
            } catch (err) {
                setError('Could not load quiz information. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        loadInitialData();
    }, [quizId, token]);

    const selectAnswer = (questionId: string, optionId: string) => {
        if (result) return; // Don't allow changes after submission
        setAnswers(prev => ({ ...prev, [questionId]: optionId }));
    };

    const handleSubmit = async () => {
        if (!quiz) return;
        const unanswered = quiz.questions.filter(q => !answers[q.id]);
        if (unanswered.length > 0) {
            alert(`Please answer all questions (${unanswered.length} remaining)`);
            return;
        }

        try {
            setSubmitting(true);
            const payload = {
                answers: Object.entries(answers).map(([questionId, selectedOptionId]) => ({
                    questionId,
                    selectedOptionId,
                }))
            };

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Quizzes/${quizId}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error('Submission failed');
            const result = await res.json();
            setResult(result.data); // Extract from the 'data' wrapper
            onComplete?.(result.data);
        } catch {
            alert('Failed to submit quiz. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleRetry = () => {
        setResult(null);
        setAnswers({});
        setIsViewingHistory(false);
    };

    if (loading) return (
        <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (error) return (
        <div className="text-center py-8 text-red-500">{error}</div>
    );

    if (!quiz) return null;

    // Result screen
    if (result) {
        return (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center space-y-6">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${result.isPassed ? 'bg-green-100' : 'bg-red-100'}`}>
                    {result.isPassed
                        ? <LuTrophy size={40} className="text-green-500" />
                        : <LuX size={40} className="text-red-500" />
                    }
                </div>

                <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-1">
                        {result.isPassed ? 'Congratulations! 🎉' : 'Keep Trying!'}
                    </h2>
                    <p className={`text-sm font-medium ${result.isPassed ? 'text-green-600' : 'text-amber-600'} mb-2`}>
                        {result.feedback}
                    </p>
                    <p className="text-gray-500 text-xs">
                        {result.isPassed ? "You've successfully mastered this module." : "You didn't reach the passing score this time."}
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-3xl font-bold text-gray-800">{Math.round(result.score)}%</p>
                        <p className="text-xs text-gray-500 mt-1">Your Score</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-3xl font-bold text-gray-800">{result.earnedPoints}/{result.totalPoints}</p>
                        <p className="text-xs text-gray-500 mt-1">Points</p>
                    </div>
                    <div className={`rounded-xl p-4 ${result.isPassed ? 'bg-green-50' : 'bg-red-50'}`}>
                        <p className={`text-3xl font-bold ${result.isPassed ? 'text-green-600' : 'text-red-600'}`}>
                            {result.isPassed ? 'PASS' : 'FAIL'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">Need {result.passingScore}%</p>
                    </div>
                </div>

                {!result.isPassed && (
                    <button
                        onClick={handleRetry}
                        className="flex items-center gap-2 mx-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-colors"
                    >
                        <LuRotateCcw size={16} /> Try Again
                    </button>
                )}
            </div>
        );
    }

    if (isViewingHistory && lastSubmission) {
        return (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Quiz History</h2>
                        <p className="text-slate-500 text-sm mt-1">Review your latest attempt and feedback</p>
                    </div>
                    <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${lastSubmission.isPassed ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                        {lastSubmission.isPassed ? 'Previously Passed' : 'Needs Improvement'}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Latest Result</p>
                            <div className="flex items-end gap-3">
                                <span className="text-5xl font-black text-slate-900">{Math.round(lastSubmission.score)}%</span>
                                <span className="text-slate-400 font-bold mb-1.5">Score</span>
                            </div>
                            <div className="mt-6 flex items-center gap-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
                                <span>{lastSubmission.earnedPoints} Points</span>
                                <span>•</span>
                                <span>{new Date(lastSubmission.submittedAt!).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100/50 flex flex-col justify-center">
                        <div className="flex items-center gap-2 text-emerald-600 mb-3">
                            <LuTrophy size={18} />
                            <span className="text-xs font-black uppercase tracking-widest">Instructor Feedback</span>
                        </div>
                        <p className="text-slate-600 font-medium italic leading-relaxed">
                            "{lastSubmission.feedback}"
                        </p>
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-4">
                    <button
                        onClick={() => setIsViewingHistory(false)}
                        className="group relative flex-1 sm:flex-none px-10 py-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-sm font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:shadow-2xl hover:shadow-emerald-500/40 transition-all duration-300 flex items-center justify-center gap-3 hover:-translate-y-1 active:translate-y-0 active:scale-95 overflow-hidden"
                    >
                        {/* Shimmer overlay effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />

                        <LuRotateCcw size={20} className="transition-transform duration-700 group-hover:rotate-[360deg]" />
                        <span className="relative">Start Fresh Attempt</span>
                    </button>
                </div>
            </div>
        );
    }

    const answeredCount = Object.keys(answers).length;
    const progress = (answeredCount / quiz.questions.length) * 100;

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-5 text-white">
                <h2 className="text-xl font-bold">{quiz.title}</h2>
                {quiz.description && <p className="text-emerald-100 text-sm mt-1">{quiz.description}</p>}
                <div className="flex items-center gap-4 mt-3 text-sm text-emerald-100">
                    <span>{quiz.questions.length} questions</span>
                    <span>•</span>
                    <span>Pass at {quiz.passingScore}%</span>
                </div>
                {/* Progress bar */}
                <div className="mt-4 bg-white/20 rounded-full h-2">
                    <div
                        className="bg-white rounded-full h-2 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <p className="text-xs text-emerald-100 mt-1">{answeredCount} of {quiz.questions.length} answered</p>
            </div>

            {/* Questions */}
            <div className="p-6 space-y-6">
                {quiz.questions.map((q, qi) => (
                    <div key={q.id} className="space-y-3">
                        <div className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center mt-0.5">
                                {qi + 1}
                            </span>
                            <p className="text-gray-800 font-medium leading-snug">{q.text}</p>
                        </div>

                        <div className="ml-10 space-y-2">
                            {q.options.map(o => {
                                const isSelected = answers[q.id] === o.id;
                                return (
                                    <button
                                        key={o.id}
                                        onClick={() => selectAnswer(q.id, o.id)}
                                        className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all duration-200 ${isSelected
                                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                            : 'border-gray-100 hover:border-gray-300 text-gray-700'
                                            }`}
                                    >
                                        {isSelected
                                            ? <LuCheck size={18} className="text-emerald-500 flex-shrink-0" />
                                            : <LuCircle size={18} className="text-gray-300 flex-shrink-0" />
                                        }
                                        <span className="text-sm">{o.text}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Submit */}
            <div className="px-6 pb-6">
                <button
                    onClick={handleSubmit}
                    disabled={submitting || answeredCount < quiz.questions.length}
                    className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 ${answeredCount === quiz.questions.length
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                >
                    {submitting ? 'Submitting...' : `Submit Quiz (${answeredCount}/${quiz.questions.length} answered)`}
                </button>
            </div>
        </div>
    );
}
