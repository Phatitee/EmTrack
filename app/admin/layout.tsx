'use client';

import AdminGuard from '@/components/AdminGuard';
import { Settings as SettingsIcon, MapPin, Users, LogOut, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import styles from './admin.module.css';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { signOut } = useAuth();
    const router = useRouter();

    const handleSignOut = async () => {
        try {
            await signOut();
            router.push('/login');
        } catch (error) {
            console.error('Sign out failed', error);
        }
    };

    return (
        <AdminGuard>
            <div className={styles.container}>
                <aside className={styles.sidebar}>
                    <div className={styles.sidebarHeader}>
                        <h2 className={styles.logo}>EmTrack Admin</h2>
                    </div>
                    <nav className={styles.nav}>
                        <Link href="/admin" className={styles.navItem}>
                            <SettingsIcon size={20} />
                            <span>ตั้งค่าระบบ</span>
                        </Link>
                        {/* Future: Users management */}
                        {/* <Link href="/admin/users" className={styles.navItem}>
              <Users size={20} />
              <span>พนักงาน</span>
            </Link> */}
                    </nav>
                    <div className={styles.sidebarFooter}>
                        <button onClick={() => router.push('/dashboard')} className={styles.backBtn}>
                            <ArrowLeft size={16} /> กลับหน้าหลัก
                        </button>
                        <button onClick={handleSignOut} className={styles.logoutBtn}>
                            <LogOut size={20} />
                        </button>
                    </div>
                </aside>
                <main className={styles.content}>
                    <header className={styles.mobileHeader}>
                        <h1 className={styles.pageTitle}>Admin Dashboard</h1>
                    </header>
                    {children}
                </main>
            </div>
        </AdminGuard>
    );
}
