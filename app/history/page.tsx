'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { AuthGuard } from '@/components/AuthGuard';
import { getUserHistory } from '@/lib/firestore';
import { AttendanceRecord, TimePeriod } from '@/types/attendance';
import { TIME_PERIOD_LABELS, TIME_PERIOD_ICONS } from '@/lib/constants';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import styles from './history.module.css';

// Type helper for Lucide icons
import * as LucideIcons from 'lucide-react';

const iconComponents: Record<string, React.ComponentType<any>> = {
    Sunrise: LucideIcons.Sunrise,
    Sun: LucideIcons.Sun,
    CloudSun: LucideIcons.CloudSun,
    Moon: LucideIcons.Moon,
};

export default function HistoryPage() {
    const [history, setHistory] = useState<Record<string, AttendanceRecord[]>>({});
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState<string>('');
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        const fetchHistory = async () => {
            if (!user) return;
            try {
                const records = await getUserHistory(user.uid);

                // Group by date
                const grouped: Record<string, AttendanceRecord[]> = {};
                records.forEach(record => {
                    // Filter by selected date if set
                    if (selectedDate && record.date !== selectedDate) return;

                    if (!grouped[record.date]) {
                        grouped[record.date] = [];
                    }
                    grouped[record.date].push(record);
                });

                // Sort dates
                const sortedDates = Object.keys(grouped).sort((a, b) => {
                    return sortOrder === 'desc'
                        ? b.localeCompare(a)
                        : a.localeCompare(b);
                });

                // Reconstruct sorted object
                const sortedHistory: Record<string, AttendanceRecord[]> = {};
                sortedDates.forEach(date => {
                    sortedHistory[date] = grouped[date];
                });

                setHistory(sortedHistory);
            } catch (error) {
                console.error('Error fetching history:', error);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchHistory();
        }
    }, [user, selectedDate, sortOrder]);

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('th-TH', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatTime = (ts: any) => {
        if (!ts) return '-';
        // Handle Firestore Timestamp
        const date = typeof ts === 'number' ? new Date(ts) : new Date(ts.seconds * 1000);

        return date.toLocaleTimeString('th-TH', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AuthGuard>
            <div className={styles.container}>
                <div className={styles.header}>
                    <button onClick={() => router.back()} className={styles.backButton}>
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className={styles.title}>ประวัติการลงเวลา</h1>
                </div>

                <div className={styles.controls}>
                    <div className={styles.filterGroup}>
                        <label className={styles.label}>เลือกวันที่:</label>
                        <input
                            type="date"
                            className={styles.dateInput}
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                        {selectedDate && (
                            <button
                                onClick={() => setSelectedDate('')}
                                className={styles.clearBtn}
                            >
                                <LucideIcons.X size={16} />
                            </button>
                        )}
                    </div>
                    <button
                        onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                        className={styles.sortBtn}
                    >
                        <LucideIcons.ArrowUpDown size={16} />
                        {sortOrder === 'desc' ? 'ล่าสุดก่อน' : 'เก่าสุดก่อน'}
                    </button>
                </div>

                {loading ? (
                    <div className={styles.loadingContainer}>
                        <div className="spinner" />
                        <p>กำลังโหลดข้อมูล...</p>
                    </div>
                ) : Object.keys(history).length === 0 ? (
                    <div className={styles.emptyState}>
                        <Calendar size={48} className={styles.emptyIcon} />
                        <p>ไม่พบประวัติการลงเวลา</p>
                    </div>
                ) : (
                    <div className={styles.historyList}>
                        {Object.keys(history).map(date => (
                            <div key={date} className={styles.dayGroup}>
                                <h3 className={styles.dateHeader}>
                                    {formatDate(date)}
                                </h3>
                                <div className={styles.recordsList}>
                                    {history[date].map(record => {
                                        const IconComponent = iconComponents[TIME_PERIOD_ICONS[record.timePeriod]];
                                        return (
                                            <div key={record.id} className={styles.recordCard}>
                                                <div className={styles.recordInfo}>
                                                    <div className={styles.timeIcon}>
                                                        {IconComponent && <IconComponent size={20} />}
                                                    </div>
                                                    <div>
                                                        <div className={styles.periodName}>
                                                            {TIME_PERIOD_LABELS[record.timePeriod]}
                                                        </div>
                                                        <div className={styles.timestamp}>
                                                            <Clock size={12} />
                                                            {formatTime(record.timestamp)}
                                                        </div>
                                                    </div>
                                                </div>

                                                {record.imageUrl && (
                                                    <div
                                                        className={styles.imageThumbnail}
                                                        onClick={() => setSelectedImage(record.imageUrl || null)}
                                                    >
                                                        <img src={record.imageUrl} alt="Attendance" />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Image Modal */}
                {selectedImage && (
                    <div className={styles.imageModal} onClick={() => setSelectedImage(null)}>
                        <div className={styles.imageContainer} onClick={e => e.stopPropagation()}>
                            <img src={selectedImage} alt="Full size" className={styles.fullImage} />
                            <button
                                onClick={() => setSelectedImage(null)}
                                className={styles.closeBtn}
                            >
                                <LucideIcons.X size={24} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </AuthGuard>
    );
}
