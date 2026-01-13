'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { AuthGuard } from '@/components/AuthGuard';
import { LocationStatus } from '@/components/LocationStatus';
import { CheckInCard } from '@/components/CheckInCard';
import { CameraCapture } from '@/components/CameraCapture';
import { Toast, ToastType } from '@/components/Toast';
import { Clock, User, LogOut, History, Calendar, Settings } from 'lucide-react';
import { getCurrentPosition, calculateDistance, isWithinRadius } from '@/lib/geolocation';
import { getAttendanceByDate, getCurrentDate, saveAttendance } from '@/lib/firestore';
import { TimePeriod, CheckInStatus } from '@/types/attendance';
import { TIME_PERIODS } from '@/lib/constants';
import { useSettings } from '@/contexts/SettingsContext';
import styles from './dashboard.module.css';

export default function DashboardPage() {
    const { user, role, signOut } = useAuth();
    const router = useRouter();
    const { officeLocation, allowedRadius } = useSettings();

    const [checkInStatuses, setCheckInStatuses] = useState<CheckInStatus[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCamera, setShowCamera] = useState(false);
    const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod | null>(null);
    const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
    const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);

    // Load attendance data
    const loadAttendance = async () => {
        if (!user) return;

        try {
            const today = getCurrentDate();
            const records = await getAttendanceByDate(user.uid, today);

            const statuses: CheckInStatus[] = TIME_PERIODS.map((period) => {
                const record = records.find((r) => r.timePeriod === period);
                return {
                    period,
                    checked: !!record,
                    timestamp: record?.timestamp,
                    imageUrl: record?.imageUrl,
                };
            });

            setCheckInStatuses(statuses);
        } catch (error) {
            console.error('Error loading attendance:', error);
            setToast({ message: 'ไม่สามารถโหลดข้อมูลได้', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAttendance();
    }, [user]);

    const handleSignOut = async () => {
        try {
            await signOut();
            router.push('/login');
        } catch (error) {
            setToast({ message: 'ไม่สามารถออกจากระบบได้', type: 'error' });
        }
    };

    const handleCheckIn = async (period: TimePeriod) => {
        if (!user) return;

        try {
            // Check location using Dynamic Settings
            const position = await getCurrentPosition();
            const inRange = isWithinRadius(
                position.lat,
                position.lng,
                officeLocation.lat,
                officeLocation.lng,
                allowedRadius
            );

            if (!inRange) {
                const distance = calculateDistance(
                    position.lat,
                    position.lng,
                    officeLocation.lat,
                    officeLocation.lng
                );

                setToast({
                    message: `คุณอยู่นอกพื้นที่ (${Math.round(distance)} เมตร)`,
                    type: 'error',
                });
                return;
            }

            // Save location for later
            setCurrentLocation(position);
            setSelectedPeriod(period);
            setShowCamera(true);
        } catch (error) {
            setToast({
                message: error instanceof Error ? error.message : 'ไม่สามารถระบุตำแหน่งได้',
                type: 'error',
            });
        }
    };

    const handlePhotoUploaded = async (imageUrl: string) => {
        if (!user || !selectedPeriod || !currentLocation) {
            setShowCamera(false);
            return;
        }

        try {
            const distance = calculateDistance(
                currentLocation.lat,
                currentLocation.lng,
                officeLocation.lat,
                officeLocation.lng
            );

            await saveAttendance(user.uid, {
                userName: user.email || user.displayName || 'Unknown',
                date: getCurrentDate(),
                timePeriod: selectedPeriod,
                location: currentLocation,
                distanceFromOffice: distance,
                imageUrl,
            });

            setToast({ message: 'ลงเวลาสำเร็จ!', type: 'success' });
            setShowCamera(false);
            setSelectedPeriod(null);
            setCurrentLocation(null);

            // Reload attendance data
            await loadAttendance();
        } catch (error) {
            setToast({
                message: 'ไม่สามารถบันทึกการลงเวลาได้',
                type: 'error',
            });
            setShowCamera(false);
        }
    };

    const formattedDate = new Date().toLocaleDateString('th-TH', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <AuthGuard>
            <div className={styles.container}>
                {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

                <div className={styles.header}>
                    <div className={styles.headerContent}>
                        <div className={styles.userInfo}>
                            <div className={styles.iconBadge}>
                                <Clock size={24} />
                            </div>
                            <div>
                                <h1 className={styles.title}>EmTrack</h1>
                                <p className={styles.subtitle}>
                                    <User size={16} className={styles.userIcon} />
                                    {user?.email}
                                </p>
                                <p className={styles.dateDisplay}>
                                    <Calendar size={14} className={styles.dateIcon} />
                                    {formattedDate}
                                </p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {role === 'admin' && (
                                <button
                                    onClick={() => router.push('/admin')}
                                    className="btn btn-secondary"
                                    title="ตั้งค่าระบบ (Admin)"
                                    style={{ color: 'var(--primary)', borderColor: 'var(--primary)' }}
                                >
                                    <Settings size={20} />
                                </button>
                            )}
                            <button
                                onClick={() => router.push('/history')}
                                className="btn btn-secondary"
                                title="ดูประวัติการลงเวลา"
                            >
                                <History size={20} />
                            </button>
                            <button onClick={handleSignOut} className="btn btn-secondary" title="ออกจากระบบ">
                                <LogOut size={20} />
                            </button>
                        </div>
                    </div>
                </div>

                <div className={styles.content}>
                    <LocationStatus />

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                            <div className="spinner" />
                        </div>
                    ) : (
                        <div className={styles.checkInGrid}>
                            {checkInStatuses.map((status) => (
                                <CheckInCard
                                    key={status.period}
                                    period={status.period}
                                    checked={status.checked}
                                    timestamp={status.timestamp}
                                    imageUrl={status.imageUrl}
                                    onCheckIn={handleCheckIn}
                                    disabled={status.checked}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {showCamera && user && (
                    <CameraCapture
                        userId={user.uid}
                        onPhotoUploaded={handlePhotoUploaded}
                        onCancel={() => {
                            setShowCamera(false);
                            setSelectedPeriod(null);
                            setCurrentLocation(null);
                        }}
                    />
                )}
            </div>
        </AuthGuard>
    );
}
