import { Suspense } from 'react';
import LoginView from '@/components/login/LoginView';

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center font-medium text-slate-500">Loading...</div>}>
            <LoginView />
        </Suspense>
    );
}
