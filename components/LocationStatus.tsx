'use client';

import { useEffect, useState } from 'react';
import { getCurrentPosition, calculateDistance, formatDistance, isWithinRadius, getLocationName } from '@/lib/geolocation';
import { MapPin, RefreshCw, CheckCircle2, XCircle, Navigation, MapPinned, LocateFixed } from 'lucide-react';
import styles from './LocationStatus.module.css';
import { useSettings } from '@/contexts/SettingsContext';

export function LocationStatus() {
    const { officeLocation, allowedRadius } = useSettings();
    const [distance, setDistance] = useState<number | null>(null);
    const [locationName, setLocationName] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [inRange, setInRange] = useState(false);

    const checkLocation = async () => {
        setLoading(true);
        setError(null);
        setLocationName('กำลังระบุตำแหน่ง...');

        try {
            const position = await getCurrentPosition();

            // Calculate distance
            const dist = calculateDistance(
                position.lat,
                position.lng,
                officeLocation.lat,
                officeLocation.lng
            );

            setDistance(dist);
            setInRange(dist <= allowedRadius);

            // Get location name
            const name = await getLocationName(position.lat, position.lng);
            setLocationName(name);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'ไม่สามารถระบุตำแหน่งได้');
            setLocationName('');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkLocation();
    }, [officeLocation, allowedRadius]); // Re-check when settings change

    const getDistancePercentage = () => {
        if (distance === null) return 0;
        return Math.min((distance / allowedRadius) * 100, 100);
    };

    return (
        <div className={`card ${styles.locationCard}`}>
            <div className={styles.header}>
                <div className={styles.titleSection}>
                    <MapPin className={styles.titleIcon} size={24} />
                    <h2 className={styles.title}>ตำแหน่งของคุณ</h2>
                </div>
                <button
                    onClick={checkLocation}
                    className={styles.refreshBtn}
                    disabled={loading}
                    title="รีเฟรชตำแหน่ง"
                >
                    <RefreshCw size={20} className={loading ? styles.spinning : ''} />
                </button>
            </div>

            {error ? (
                <div className={styles.errorBox}>
                    <XCircle size={48} className={styles.errorIcon} />
                    <p className={styles.errorText}>{error}</p>
                    <button onClick={checkLocation} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                        <Navigation size={18} />
                        ลองอีกครั้ง
                    </button>
                </div>
            ) : distance !== null ? (
                <div className={styles.statusBox}>
                    <div className={styles.statusIconWrapper}>
                        {inRange ? (
                            <CheckCircle2 size={56} className={styles.successIcon} />
                        ) : (
                            <XCircle size={56} className={styles.errorIconLarge} />
                        )}
                    </div>

                    <div className={`${styles.statusBadge} ${inRange ? styles.statusSuccess : styles.statusError}`}>
                        {inRange ? 'อยู่ในพื้นที่' : 'นอกพื้นที่'}
                    </div>

                    <div className={styles.distanceInfo}>
                        <div className={styles.locationAddress}>
                            <LocateFixed size={16} />
                            <span>{locationName}</span>
                        </div>
                        <div className={styles.distanceLabel}>ระยะห่างจากสำนักงาน</div>
                        <div className={styles.distanceValue}>
                            <MapPinned size={20} />
                            <span>{formatDistance(distance)}</span>
                        </div>
                    </div>

                    {/* Distance Progress Bar */}
                    <div className={styles.progressBarContainer}>
                        <div
                            className={`${styles.progressBar} ${inRange ? styles.progressSuccess : styles.progressError}`}
                            style={{ width: `${getDistancePercentage()}%` }}
                        />
                    </div>

                    <p className={`${styles.hint} ${inRange ? styles.hintSuccess : styles.hintError}`}>
                        {inRange
                            ? '✓ คุณสามารถลงเวลาได้'
                            : `⚠ คุณต้องเข้าใกล้สำนักงานอีก ${Math.round(distance - allowedRadius)}m`}
                    </p>
                </div>
            ) : (
                <div className={styles.loadingBox}>
                    <div className="spinner" />
                    <p>กำลังตรวจสอบตำแหน่ง...</p>
                </div>
            )}
        </div>
    );
}
