'use client';

import { useState } from 'react';
import { LuPlus, LuTrash2, LuCircle, LuCheck } from 'react-icons/lu';

interface OptionInput {
    text: string;
    isCorrect: boolean;
}

interface QuestionInput {
    text: string;
    points: number;
    options: OptionInput[];
}

export interface QuizInput {
    title: string;
    description: string;
    passingScore: number;
    questions: QuestionInput[];
}

interface QuizBuilderProps {
    onSave: (quiz: QuizInput) => void;
    onCancel: () => void;
    initialData?: QuizInput;
}

export default function QuizBuilder({ onSave, onCancel, initialData }: QuizBuilderProps) {
    const [title, setTitle] = useState(initialData?.title ?? '');
    const [description, setDescription] = useState(initialData?.description ?? '');
    const [passingScore, setPassingScore] = useState(initialData?.passingScore ?? 80);
    const [questions, setQuestions] = useState<QuestionInput[]>(
        initialData?.questions ?? [
            {
                text: '',
                points: 1,
                options: [
                    { text: '', isCorrect: false },
                    { text: '', isCorrect: false },
                ],
            },
        ]
    );

    const addQuestion = () => {
        setQuestions([
            ...questions,
            {
                text: '',
                points: 1,
                options: [
                    { text: '', isCorrect: false },
                    { text: '', isCorrect: false },
                ],
            },
        ]);
    };

    const removeQuestion = (qi: number) => {
        setQuestions(questions.filter((_, i) => i !== qi));
    };

    const updateQuestion = (qi: number, field: keyof QuestionInput, value: string | number) => {
        setQuestions(
            questions.map((q, i) => (i === qi ? { ...q, [field]: value } : q))
        );
    };

    const addOption = (qi: number) => {
        setQuestions(
            questions.map((q, i) =>
                i === qi ? { ...q, options: [...q.options, { text: '', isCorrect: false }] } : q
            )
        );
    };

    const removeOption = (qi: number, oi: number) => {
        setQuestions(
            questions.map((q, i) =>
                i === qi ? { ...q, options: q.options.filter((_, j) => j !== oi) } : q
            )
        );
    };

    const updateOption = (qi: number, oi: number, field: 'text' | 'isCorrect', value: string | boolean) => {
        setQuestions(
            questions.map((q, i) => {
                if (i !== qi) return q;
                const opts = q.options.map((o, j) => {
                    if (j !== oi) return field === 'isCorrect' ? { ...o, isCorrect: false } : o;
                    return { ...o, [field]: value };
                });
                return { ...q, options: opts };
            })
        );
    };

    const handleSave = () => {
        if (!title.trim()) { alert('Quiz title is required'); return; }
        for (const q of questions) {
            if (!q.text.trim()) { alert('All question texts are required'); return; }
            if (q.options.length < 2) { alert('Each question needs at least 2 options'); return; }
            if (!q.options.some(o => o.isCorrect)) { alert('Each question needs at least one correct answer'); return; }
        }
        onSave({ title, description, passingScore, questions });
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800">Quiz Builder</h2>
                {/* type="button" REQUIRED - prevents triggering parent form submit */}
                <button type="button" onClick={onCancel} className="text-gray-400 hover:text-gray-600 text-sm">Cancel</button>
            </div>

            {/* Quiz Meta */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quiz Title *</label>
                    <input
                        type="text"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="e.g. Module 1 Assessment"
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Passing Score (%)</label>
                    <input
                        type="number"
                        value={passingScore}
                        min={0}
                        max={100}
                        onChange={e => setPassingScore(Number(e.target.value))}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
                    <textarea
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        placeholder="Brief description of the quiz..."
                        rows={2}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                </div>
            </div>

            {/* Questions */}
            <div className="space-y-6">
                {questions.map((q, qi) => (
                    <div key={qi} className="bg-gray-50 rounded-xl p-5 border border-gray-100 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                                <label className="block text-xs font-semibold text-gray-500 mb-1">QUESTION {qi + 1}</label>
                                <input
                                    type="text"
                                    value={q.text}
                                    onChange={e => updateQuestion(qi, 'text', e.target.value)}
                                    placeholder="Type your question here..."
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="w-20 mt-5">
                                <input
                                    type="number"
                                    value={q.points}
                                    min={1}
                                    onChange={e => updateQuestion(qi, 'points', Number(e.target.value))}
                                    title="Points"
                                    className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <p className="text-xs text-gray-400 text-center">pts</p>
                            </div>
                            {questions.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeQuestion(qi)}
                                    className="mt-5 text-red-400 hover:text-red-600 transition-colors"
                                >
                                    <LuTrash2 size={16} />
                                </button>
                            )}
                        </div>

                        {/* Options */}
                        <div className="space-y-2">
                            <p className="text-xs font-semibold text-gray-500">OPTIONS <span className="font-normal text-gray-400">(click circle to mark correct)</span></p>
                            {q.options.map((o, oi) => (
                                <div key={oi} className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => updateOption(qi, oi, 'isCorrect', true)}
                                        className={`flex-shrink-0 transition-colors ${o.isCorrect ? 'text-green-500' : 'text-gray-300 hover:text-gray-400'}`}
                                    >
                                        {o.isCorrect ? <LuCheck size={20} className="text-green-500" /> : <LuCircle size={20} />}
                                    </button>
                                    <input
                                        type="text"
                                        value={o.text}
                                        onChange={e => updateOption(qi, oi, 'text', e.target.value)}
                                        placeholder={`Option ${oi + 1}`}
                                        className={`flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${o.isCorrect ? 'border-green-300 bg-green-50' : 'border-gray-200'}`}
                                    />
                                    {q.options.length > 2 && (
                                        <button
                                            type="button"
                                            onClick={() => removeOption(qi, oi)}
                                            className="text-red-300 hover:text-red-500 transition-colors"
                                        >
                                            <LuTrash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={() => addOption(qi)}
                                className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1 mt-1 transition-colors"
                            >
                                <LuPlus size={12} /> Add Option
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={addQuestion}
                className="w-full border-2 border-dashed border-gray-200 rounded-xl py-3 text-sm text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors flex items-center justify-center gap-2"
            >
                <LuPlus size={16} /> Add Question
            </button>

            <div className="flex gap-3 pt-2">
                <button
                    type="button"
                    onClick={handleSave}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 text-sm font-semibold transition-colors"
                >
                    Save Quiz
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-6 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl py-3 text-sm font-semibold transition-colors"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}
