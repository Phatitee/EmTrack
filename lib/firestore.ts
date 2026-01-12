import { db } from './firebase';
import {
    collection,
    addDoc,
    query,
    where,
    getDocs,
    orderBy,
    Timestamp,
} from 'firebase/firestore';
import { AttendanceRecord, TimePeriod } from '@/types/attendance';

/**
 * Save attendance record to Firestore
 */
export async function saveAttendance(
    record: Omit<AttendanceRecord, 'id'>
): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, 'attendance'), {
            ...record,
            createdAt: Timestamp.now(),
        });
        return docRef.id;
    } catch (error) {
        console.error('Error saving attendance:', error);
        throw new Error('ไม่สามารถบันทึกการลงเวลาได้');
    }
}

/**
 * Get attendance records for a user on a specific date
 */
export async function getAttendanceByDate(
    userId: string,
    date: string
): Promise<AttendanceRecord[]> {
    try {
        const q = query(
            collection(db, 'attendance'),
            where('userId', '==', userId),
            where('date', '==', date),
            orderBy('timestamp', 'asc')
        );

        const querySnapshot = await getDocs(q);
        const records: AttendanceRecord[] = [];

        querySnapshot.forEach((doc) => {
            records.push({
                id: doc.id,
                ...doc.data(),
            } as AttendanceRecord);
        });

        return records;
    } catch (error) {
        console.error('Error getting attendance:', error);
        throw new Error('ไม่สามารถดึงข้อมูลการลงเวลาได้');
    }
}

/**
 * Get user attendance history (all records)
 */
export async function getUserHistory(userId: string): Promise<AttendanceRecord[]> {
    try {
        // Simple query for now: get all records for this user ordered by timestamp desc
        // This avoids complex composite index issues for now while ensuring we get everything
        const q = query(
            collection(db, 'attendance'),
            where('userId', '==', userId),
            orderBy('timestamp', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const records: AttendanceRecord[] = [];

        querySnapshot.forEach((doc) => {
            records.push({
                id: doc.id,
                ...doc.data(),
            } as AttendanceRecord);
        });

        return records;
    } catch (error) {
        console.error('Error getting user history:', error);

        // Fallback: Try without ordering if index is still missing
        try {
            const qFallback = query(
                collection(db, 'attendance'),
                where('userId', '==', userId)
            );
            const snapshot = await getDocs(qFallback);
            const fallbackRecords: AttendanceRecord[] = [];
            snapshot.forEach((doc) => {
                fallbackRecords.push({ id: doc.id, ...doc.data() } as AttendanceRecord);
            });
            // Sort manually
            return fallbackRecords.sort((a, b) => b.timestamp - a.timestamp);
        } catch (err) {
            console.error('Fallback error:', err);
            throw new Error('ไม่สามารถดึงประวัติการลงเวลาได้');
        }
    }
}

/**
 * Check if user has already checked in for a specific period today
 */
export async function hasCheckedIn(
    userId: string,
    date: string,
    period: TimePeriod
): Promise<boolean> {
    try {
        const q = query(
            collection(db, 'attendance'),
            where('userId', '==', userId),
            where('date', '==', date),
            where('timePeriod', '==', period)
        );

        const querySnapshot = await getDocs(q);
        return !querySnapshot.empty;
    } catch (error) {
        console.error('Error checking attendance:', error);
        return false;
    }
}

/**
 * Get current date in YYYY-MM-DD format (Bangkok timezone)
 */
export function getCurrentDate(): string {
    const now = new Date();
    // Convert to Bangkok timezone (UTC+7)
    const bangkokTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));

    const year = bangkokTime.getFullYear();
    const month = String(bangkokTime.getMonth() + 1).padStart(2, '0');
    const day = String(bangkokTime.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}
