'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';

interface ProtectedRouteProps {
    children: React.ReactNode;
    permission?: string;
}

export default function ProtectedRoute({ children, permission }: ProtectedRouteProps) {
    const { isAuthenticated, hasPermission } = useAuthStore();
    const [isHydrated, setIsHydrated] = useState(false);
    const router = useRouter();

    useEffect(() => {
        setIsHydrated(true);
    }, []);

    useEffect(() => {
        if (!isHydrated) return;
        if (!isAuthenticated) {
            router.push('/login');
        } else if (permission && !hasPermission(permission)) {
            router.push('/dashboard'); // or a 403 page
        }
    }, [isHydrated, isAuthenticated, permission, hasPermission, router]);

    if (!isHydrated || !isAuthenticated || (permission && !hasPermission(permission))) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white mb-4 animate-bounce">NP</div>
                <div className="animate-pulse text-blue-500 font-medium">Verifying Credentials...</div>
            </div>
        );
    }

    return <>{children}</>;
}
