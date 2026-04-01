<div align="center">

<img src="https://img.shields.io/badge/Forssa-Learning%20Platform-6366f1?style=for-the-badge&logo=graduation-cap&logoColor=white" alt="Forssa" height="40"/>

# 🎓 Forssa — Frontend

### *Accessible Education for Everyone*

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000?style=flat-square&logo=vercel)](https://forssa-frontend.vercel.app/)
[![Supabase](https://img.shields.io/badge/Auth-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Stripe](https://img.shields.io/badge/Payments-Stripe-635BFF?style=flat-square&logo=stripe&logoColor=white)](https://stripe.com/)

<br/>

[🌐 Live Demo](https://forssa-frontend.vercel.app/) &nbsp;·&nbsp; [📦 Backend Repo](https://github.com/RwanAshrafff/Forssa-Backend) &nbsp;·&nbsp; [📸 Screenshots](https://drive.google.com/drive/folders/1w3Pcc5fuSLJEhayRsv46X6_6XFh0JPzW?usp=sharing)

<br/>

👤 **[Sherif Ahmed](https://github.com/SherifAhmedd)** &nbsp;·&nbsp; 👤 **[Rwan Ashraf](https://github.com/RwanAshrafff)**

</div>

---

## 📌 Overview

**Forssa** is a full-stack learning platform inspired by Udemy and Coursera, built with a mission: **make quality education accessible to everyone**, especially students who cannot afford paid courses.

> 🎯 *Free access based on financial need. Real courses. Real opportunities.*

---

## ✨ Features

<table>
<tr>
<td width="33%" valign="top">

### 👨‍🎓 Students
- 📚 Browse & enroll in courses
- 💰 Apply for **financial aid**
- 📊 Track learning progress
- 🏆 Earn PDF certificates
- 🔥 Maintain learning streaks
- 💼 Receive job/internship offers
- 👥 Follow/unfollow instructors & other students
- 🏠 Personalized **Home Feed** showing activity from people you follow

</td>
<td width="33%" valign="top">

### 👨‍🏫 Instructors
- 🧙 Multi-step course creation wizard
  - Course details
  - Curriculum builder
  - Video uploads
  - Pricing setup
- 📈 Analytics dashboard
  - Student count
  - Progress tracking
  - Quiz performance

</td>
<td width="33%" valign="top">

### 🛡️ Admins
- ✅ Approve/reject:
  - Instructor accounts
  - Financial aid requests
  - Success stories
- 🗂️ Manage categories
- 🎛️ Platform content control

</td>
</tr>
</table>

---

## 🏠 Home Feed & Follow System

When a student logs in, their **Home Feed** displays a real-time activity stream from people they follow:

| Feed Event | Description |
|------------|-------------|
| 📘 New Course | A course published by an instructor they follow |
| 🏆 Certificate Earned | A student they follow completed a course |
| 👤 New Follower | Someone just started following them |

**Follow system highlights:**
- One-click **Follow / Unfollow** button with optimistic UI updates
- Feed is sorted chronologically — newest activity first
- Empty state guidance when the user has no follows yet
- Integrated alongside **Financial Aid** and **Success Story** banners

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 15 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **Auth** | Supabase (Google OAuth + Email/Password) |
| **Payments** | Stripe |
| **Deployment** | Vercel |

---

## 🔐 Authentication & Authorization

- 🔑 **Google OAuth** & **Email/Password** login via Supabase
- 🛡️ **Role-Based Access Control (RBAC)**:
  - `Student` — Browse, enroll, and track courses
  - `Instructor` — Create and manage course content
  - `Admin` — Full platform management

Security highlights:
- JWT-based session management
- Backend role validation on every request
- Row Level Security (RLS) enforced in Supabase

---

## 🚀 Getting Started

### Prerequisites

- Node.js `v18+`
- npm or yarn
- A running [Forssa Backend](https://github.com/RwanAshrafff/Forssa-Backend) instance

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/SherifAhmedd/Forssa-Frontend.git
cd Forssa-Frontend

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Fill in your values (see below)

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_API_BASE_URL=your_backend_api_url
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

---

## 📂 Project Structure

```
Forssa-Frontend/
├── app/                  # Next.js App Router pages
│   ├── (auth)/           # Authentication routes
│   ├── (student)/        # Student-facing pages
│   ├── (instructor)/     # Instructor dashboard
│   └── (admin)/          # Admin panel
├── components/           # Reusable UI components
├── lib/                  # Utilities, Supabase client, helpers
├── hooks/                # Custom React hooks
├── types/                # TypeScript type definitions
└── public/               # Static assets
```

---

## 💳 Payment Flow

```
Student clicks Enroll
       ↓
Backend creates Stripe Checkout Session
       ↓
User completes payment on Stripe
       ↓
Stripe Webhook → Backend confirms payment
       ↓
Enrollment created ✅
```

---

## 🌍 Impact

Forssa is built around a simple belief:

> **Education should not be a privilege.**

- 📖 Equal access to quality education
- 🤝 Empowering underprivileged students
- 🚀 Connecting learning with real-world career opportunities

---

## 📸 Screenshots

> 📁 [View all screenshots on Google Drive](https://drive.google.com/drive/folders/1w3Pcc5fuSLJEhayRsv46X6_6XFh0JPzW?usp=sharing)

---

## 🔗 Related Repositories

| Repo | Link |
|------|------|
| 🎨 Frontend | [Forssa-Frontend](https://github.com/SherifAhmedd/Forssa-Frontend) |
| ⚙️ Backend | [Forssa-Backend](https://github.com/RwanAshrafff/Forssa-Backend) |
| 🌐 Live App | [forssa-frontend.vercel.app](https://forssa-frontend.vercel.app/) |

---

<div align="center">

Made with ❤️ by the Forssa Team

</div>