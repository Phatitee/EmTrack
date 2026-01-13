import { db } from './firebase';
import {
    collection,
    addDoc,
    query,
    where,
    getDocs,
    orderBy,
    Timestamp,
    serverTimestamp,
    doc,
    setDoc,
    getDoc
} from 'firebase/firestore';
import { AttendanceRecord, TimePeriod } from '@/types/attendance';

// User Profile Interface
export interface UserProfile {
    uid: string;
    email: string;
    role: 'admin' | 'user';
    createdAt: any;
    displayName?: string;
    photoURL?: string;
}

// System Settings Interface
export interface SystemConfig {
    officeLocation: {
        lat: number;
        lng: number;
        address?: string;
    };
    allowedRadius: number;
    updatedAt: any;
    updatedBy: string;
}

/**
 * Save attendance record to Firestore
 */
export async function saveAttendance(
    userId: string,
    record: Omit<AttendanceRecord, 'id' | 'userId'>
): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, 'attendance'), {
            userId,
            ...record,
            timestamp: serverTimestamp(),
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
            where('date', '==', date)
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
        // Try to fetch ordered by timestamp desc
        try {
            const q = query(
                collection(db, 'attendance'),
                where('userId', '==', userId),
                orderBy('timestamp', 'desc')
            );

            const querySnapshot = await getDocs(q);
            const records: AttendanceRecord[] = [];
            querySnapshot.forEach((doc) => {
                records.push({ id: doc.id, ...doc.data() } as AttendanceRecord);
            });
            return records;

        } catch (indexError: any) {
            // Fallback for missing index: fetch all and sort client-side
            if (indexError.code === 'failed-precondition') {
                console.warn('Firestore index missing. Falling back to client-side sorting.');
                const q = query(
                    collection(db, 'attendance'),
                    where('userId', '==', userId)
                );
                const snapshot = await getDocs(q);
                const records: AttendanceRecord[] = [];
                snapshot.forEach((doc) => {
                    records.push({ id: doc.id, ...doc.data() } as AttendanceRecord);
                });

                // Sort client-side
                return records.sort((a, b) => {
                    const timeA = a.timestamp?.seconds || 0;
                    const timeB = b.timestamp?.seconds || 0;
                    return timeB - timeA;
                });
            }
            throw indexError;
        }
    } catch (error) {
        console.error('Error getting user history:', error);
        throw new Error('ไม่สามารถดึงประวัติการลงเวลาได้');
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
        const records = await getAttendanceByDate(userId, date);
        return records.some(record => record.timePeriod === period);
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

// --- User Profile Functions ---

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
    try {
        const docRef = doc(db, 'users', uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data() as UserProfile;
        }
        return null;
    } catch (error) {
        console.error('Error fetching user profile:', error);
        return null;
    }
};

export const createUserProfile = async (user: UserProfile) => {
    try {
        await setDoc(doc(db, 'users', user.uid), user, { merge: true });
    } catch (error) {
        console.error('Error creating user profile:', error);
        throw error;
    }
};

// --- System Settings Functions ---

export const getSystemConfig = async (): Promise<SystemConfig | null> => {
    try {
        const docRef = doc(db, 'settings', 'config');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data() as SystemConfig;
        }
        return null;
    } catch (error) {
        console.error('Error fetching system config:', error);
        return null;
    }
};

export const updateSystemConfig = async (config: Partial<SystemConfig>, updatedBy: string) => {
    try {
        await setDoc(doc(db, 'settings', 'config'), {
            ...config,
            updatedBy,
            updatedAt: serverTimestamp()
        }, { merge: true });
    } catch (error) {
        console.error('Error updating system config:', error);
        throw error;
    }
};
