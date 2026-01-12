'use client';

import { useState } from 'react';
import { TimePeriod } from '@/types/attendance';
import { TIME_PERIOD_LABELS, TIME_PERIOD_ICONS } from '@/lib/constants';
import { Sunrise, Sun, CloudSun, Moon, Check, X } from 'lucide-react';
import styles from './CheckInCard.module.css';

interface CheckInCardProps {
    period: TimePeriod;
    checked: boolean;
    timestamp?: number;
    imageUrl?: string;
    onCheckIn: (period: TimePeriod) => void;
    disabled: boolean;
}

const iconComponents = {
    Sunrise,
    Sun,
    CloudSun,
    Moon,
};

export function CheckInCard({
    period,
    checked,
    timestamp,
    imageUrl,
    onCheckIn,
    disabled,
}: CheckInCardProps) {
    const [showImage, setShowImage] = useState(false);

    const formatTime = (ts: number) => {
        const date = new Date(ts);
        return date.toLocaleTimeString('th-TH', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const IconComponent = iconComponents[TIME_PERIOD_ICONS[period] as keyof typeof iconComponents];

    return (
        <>
            <div className={`card ${styles.checkInCard} ${checked ? styles.checked : ''}`}>
                <div className={styles.header}>
                    <div className={styles.periodInfo}>
                        <span className={styles.icon}>
                            <IconComponent size={28} strokeWidth={2} />
                        </span>
                        <div>
                            <h3 className={styles.periodName}>{TIME_PERIOD_LABELS[period]}</h3>
                            {checked && timestamp && (
                                <p className={styles.timestamp}>ลงเวลา: {formatTime(timestamp)}</p>
                            )}
                        </div>
                    </div>
                    {checked ? (
                        <div className={styles.checkMark}><Check size={24} /></div>
                    ) : null}
                </div>

                <div className={styles.actions}>
                    {checked ? (
                        <>
                            <span className={`badge badge-success ${styles.statusBadge}`}>
                                ลงเวลาแล้ว
                            </span>
                            {imageUrl && (
                                <button
                                    onClick={() => setShowImage(true)}
                                    className={styles.viewImageBtn}
                                >
                                    ดูรูปภาพ
                                </button>
                            )}
                        </>
                    ) : (
                        <button
                            onClick={() => onCheckIn(period)}
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            disabled={disabled}
                        >
                            ลงเวลา
                        </button>
                    )}
                </div>
            </div>

            {showImage && imageUrl && (
                <div className={styles.imageModal} onClick={() => setShowImage(false)}>
                    <div className={styles.imageContainer}>
                        <img src={imageUrl} alt="Check-in photo" className={styles.image} />
                        <button onClick={() => setShowImage(false)} className={styles.closeBtn}>
                            <X size={24} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
