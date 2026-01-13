'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
    const { user, role, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push('/login');
            } else if (role !== 'admin') {
                router.push('/dashboard'); // Redirect non-admins to dashboard
            }
        }
    }, [user, role, loading, router]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    if (!user || role !== 'admin') {
        return null; // Don't verify content while redirecting
    }

    return <>{children}</>;
}
