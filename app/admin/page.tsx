'use client';

import { useState, useEffect } from 'react';
import { useSettings } from '@/contexts/SettingsContext';
import { updateSystemConfig } from '@/lib/firestore';
import { useAuth } from '@/hooks/useAuth';
import { getCurrentPosition, getLocationName } from '@/lib/geolocation';
import { Save, MapPin, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import styles from './admin.module.css';

export default function AdminSettingsPage() {
    const { user } = useAuth();
    const { officeLocation, allowedRadius, refreshSettings } = useSettings();

    // Form state
    const [lat, setLat] = useState<string>('');
    const [lng, setLng] = useState<string>('');
    const [radius, setRadius] = useState<string>('');
    const [address, setAddress] = useState<string>('');

    // UI state
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    // Load initial values
    useEffect(() => {
        if (officeLocation) {
            setLat(officeLocation.lat.toString());
            setLng(officeLocation.lng.toString());
            setAddress(officeLocation.address || '');
        }
        if (allowedRadius) {
            setRadius(allowedRadius.toString());
        }
    }, [officeLocation, allowedRadius]);

    const handleUseCurrentLocation = async () => {
        setLoading(true);
        setMessage(null);
        try {
            const position = await getCurrentPosition();
            setLat(position.lat.toString());
            setLng(position.lng.toString());

            // Try to get address
            const name = await getLocationName(position.lat, position.lng);
            setAddress(name);

            setMessage({ text: 'ดึงพิกัดปัจจุบันเรียบร้อย', type: 'success' });
        } catch (error) {
            setMessage({ text: 'ไม่สามารถดึงพิกัดได้', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const newLat = parseFloat(lat);
            const newLng = parseFloat(lng);
            const newRadius = parseFloat(radius);

            if (isNaN(newLat) || isNaN(newLng) || isNaN(newRadius)) {
                throw new Error('กรุณากรอกข้อมูลให้ถูกต้อง');
            }

            await updateSystemConfig({
                officeLocation: {
                    lat: newLat,
                    lng: newLng,
                    address: address
                },
                allowedRadius: newRadius
            }, user?.uid || 'admin');

            await refreshSettings(); // Update context

            setMessage({ text: 'บันทึกการตั้งค่าเรียบร้อย', type: 'success' });
        } catch (error) {
            console.error('Save error:', error);
            setMessage({ text: 'เกิดข้อผิดพลาดในการบันทึก', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.pageContainer}>
            <div className={styles.pageHeader}>
                <h2 className={styles.sectionTitle}>ตั้งค่าตำแหน่งที่ตั้ง (Office Location)</h2>
                <p className={styles.sectionDesc}>กำหนดพิกัดจุดเช็คอินและรัศมีที่อนุญาตให้พนักงานลงเวลาได้</p>
            </div>

            <div className={styles.card}>
                <form onSubmit={handleSave} className={styles.form}>
                    {message && (
                        <div className={`${styles.alert} ${styles[message.type]}`}>
                            {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                            {message.text}
                        </div>
                    )}

                    <div className={styles.formGroup}>
                        <label className={styles.label}>พิกัดละติจูด (Latitude)</label>
                        <input
                            type="number"
                            step="any"
                            value={lat}
                            onChange={(e) => setLat(e.target.value)}
                            className={styles.input}
                            placeholder="13.xxxxxx"
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>พิกัดลองจิจูด (Longitude)</label>
                        <input
                            type="number"
                            step="any"
                            value={lng}
                            onChange={(e) => setLng(e.target.value)}
                            className={styles.input}
                            placeholder="100.xxxxxx"
                            required
                        />
                    </div>

                    <div className={styles.actions}>
                        <button
                            type="button"
                            onClick={handleUseCurrentLocation}
                            className={styles.secondaryBtn}
                            disabled={loading}
                        >
                            <MapPin size={18} /> ใช้ตำแหน่งปัจจุบันของฉัน
                        </button>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>ชื่อสถานที่ (Optional)</label>
                        <input
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className={styles.input}
                            placeholder="เช่น บริษัท ABC สำนักงานใหญ่"
                        />
                    </div>

                    <hr className={styles.divider} />

                    <div className={styles.formGroup}>
                        <label className={styles.label}>รัศมีที่อนุญาต (เมตร)</label>
                        <div className={styles.inputGroup}>
                            <input
                                type="number"
                                value={radius}
                                onChange={(e) => setRadius(e.target.value)}
                                className={styles.input}
                                placeholder="100"
                                required
                            />
                            <span className={styles.unit}>เมตร</span>
                        </div>
                        <p className={styles.hint}>ระยะห่างจากจุดศูนย์กลางที่อนุญาตให้เช็คอินได้</p>
                    </div>

                    <div className={styles.footer}>
                        <button
                            type="submit"
                            className={styles.primaryBtn}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <RefreshCw size={18} className="spin" /> กำลังบันทึก...
                                </>
                            ) : (
                                <>
                                    <Save size={18} /> บันทึกการตั้งค่า
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            <div className={styles.card}>
                <h3 className={styles.cardTitle}>พรีวิวตำแหน่ง</h3>
                <div className={styles.mapPreview}>
                    <p>
                        <a
                            href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.mapLink}
                        >
                            <MapPin size={16} /> เปิดดูใน Google Maps
                        </a>
                    </p>
                    <p className={styles.coords}>
                        {lat}, {lng} (รัศมี {radius} เมตร)
                    </p>
                </div>
            </div>
        </div>
    );
}
