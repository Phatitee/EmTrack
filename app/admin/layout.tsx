'use client';

import AdminGuard from '@/components/AdminGuard';
import { Settings as SettingsIcon, MapPin, Users, LogOut, ArrowLeft, FileDown, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import styles from './admin.module.css';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { signOut } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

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
                        <Link
                            href="/admin"
                            className={`${styles.navItem} ${pathname === '/admin' ? styles.navItemActive : ''}`}
                        >
                            <SettingsIcon size={20} />
                            <span>ตั้งค่าระบบ</span>
                        </Link>
                        {/* Future: Users management */}
                        {/* <Link href="/admin/users" className={styles.navItem}>
              <Users size={20} />
              <span>พนักงาน</span>
            </Link> */}
                        <Link
                            href="/admin/daily"
                            className={`${styles.navItem} ${pathname === '/admin/daily' ? styles.navItemActive : ''}`}
                        >
                            <FileDown size={20} />
                            <span>รายงานประจำวัน</span>
                        </Link>
                        <Link
                            href="/admin/monthly"
                            className={`${styles.navItem} ${pathname === '/admin/monthly' ? styles.navItemActive : ''}`}
                        >
                            <Calendar size={20} />
                            <span>รายงานประจำเดือน</span>
                        </Link>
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
                    {children}
                </main>
            </div>
        </AdminGuard>
    );
}
