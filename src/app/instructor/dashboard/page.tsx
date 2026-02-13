'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { LuBookOpen, LuUsers, LuClock, LuStar, LuTrendingUp, LuSettings, LuLogOut, LuPlus } from 'react-icons/lu';

export default function InstructorDashboard() {
    // Mock Data
    const instructor = {
        name: "Dr. Sarah Wilson",
        role: "Senior Instructor",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80",
        bio: "passionate about teaching web development and cloud computing. I have over 10 years of industry experience and love helping others learn.",
        stats: {
            followers: 1250,
            following: 45,
            courses: 8,
            students: 15420
        }
    };

    const stats = [
        { label: "Total Students", value: "15,420", icon: LuUsers, color: "bg-blue-100 text-blue-600" },
        { label: "Total Courses", value: "8", icon: LuBookOpen, color: "bg-purple-100 text-purple-600" },
        { label: "Total Reviews", value: "4.8", icon: LuStar, color: "bg-yellow-100 text-yellow-600" },
        { label: "Total Revenue", value: "$45,200", icon: LuTrendingUp, color: "bg-green-100 text-green-600" },
    ];

    const courses = [
        {
            id: 1,
            title: "Advanced React Patterns",
            students: 4500,
            rating: 4.9,
            status: "Active",
            image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
        },
        {
            id: 2,
            title: "Node.js Microservices",
            students: 3200,
            rating: 4.8,
            status: "Active",
            image: "https://images.unsplash.com/photo-1618477247222-ac5913054e90?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
        },
        {
            id: 3,
            title: "AWS Cloud Essentials",
            students: 2800,
            rating: 4.7,
            status: "Draft",
            image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50">

            <main className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Left Column - Dashboard Content */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Welcome Section */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                                <p className="text-slate-500">Welcome back, {instructor.name}!</p>
                            </div>
                            <Link
                                href="/instructor/courses/create"
                                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:scale-[1.02]"
                            >
                                <LuPlus className="h-5 w-5" />
                                <span>Create Course</span>
                            </Link>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            {stats.map((stat, index) => (
                                <div key={index} className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100 transition-all hover:shadow-md">
                                    <div className={`mb-3 inline-flex rounded-xl p-3 ${stat.color}`}>
                                        <stat.icon className="h-6 w-6" />
                                    </div>
                                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Courses Section */}
                        <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100">
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-xl font-bold text-slate-900">Your Courses</h2>
                                <Link href="/instructor/courses" className="text-sm font-semibold text-primary hover:text-primary-hover">
                                    View All
                                </Link>
                            </div>
                            <div className="space-y-4">
                                {courses.map((course) => (
                                    <div key={course.id} className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition-all hover:border-slate-200 hover:shadow-sm">
                                        <div className="h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                                            <Image
                                                src={course.image}
                                                alt={course.title}
                                                width={96}
                                                height={64}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-slate-900">{course.title}</h3>
                                            <div className="mt-1 flex items-center gap-3 text-sm text-slate-500">
                                                <span className="flex items-center gap-1">
                                                    <LuUsers className="h-4 w-4" />
                                                    {course.students} students
                                                </span>
                                                <span className="flex items-center gap-1 text-yellow-500">
                                                    <LuStar className="h-4 w-4 fill-current" />
                                                    {course.rating}
                                                </span>
                                            </div>
                                        </div>
                                        <div className={`rounded-full px-3 py-1 text-xs font-semibold ${course.status === 'Active'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-slate-100 text-slate-600'
                                            }`}>
                                            {course.status}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Profile Section */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-6">
                            {/* Profile Card */}
                            <div className="overflow-hidden rounded-3xl bg-white text-center shadow-lg border border-slate-100">
                                <div className="h-32 bg-gradient-to-br from-primary to-primary-hover"></div>
                                <div className="px-6 pb-6">
                                    <div className="relative -mt-16 mb-4 inline-block">
                                        <div className="absolute inset-0 rounded-full bg-white opacity-20 blur-sm"></div>
                                        <Image
                                            src={instructor.avatar}
                                            alt={instructor.name}
                                            width={128}
                                            height={128}
                                            className="relative h-32 w-32 rounded-full border-4 border-white shadow-md object-cover"
                                        />
                                    </div>
                                    <h2 className="text-xl font-bold text-slate-900">{instructor.name}</h2>
                                    <p className="text-sm font-medium text-primary">{instructor.role}</p>

                                    <p className="mt-4 text-sm text-slate-500 leading-relaxed">
                                        {instructor.bio}
                                    </p>

                                    <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6">
                                        <div className="text-center">
                                            <span className="block text-xl font-bold text-slate-900">{instructor.stats.followers}</span>
                                            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Followers</span>
                                        </div>
                                        <div className="text-center">
                                            <span className="block text-xl font-bold text-slate-900">{instructor.stats.following}</span>
                                            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Following</span>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex flex-col gap-3">
                                        <Link
                                            href="/instructor/profile/edit"
                                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-300"
                                        >
                                            <LuSettings className="h-4 w-4" />
                                            Edit Profile
                                        </Link>
                                        <Link
                                            href="/login"
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-50 py-2.5 font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900"
                                        >
                                            <LuLogOut className="h-4 w-4" />
                                            Sign Out
                                        </Link>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </main>

        </div>
    );
}
