'use client';

import { useState, useEffect } from 'react';
import { getAllAttendanceByMonth } from '@/lib/firestore';
import { AttendanceRecord } from '@/types/attendance';
import { Calendar, Search, Users, RefreshCcw } from 'lucide-react';
import styles from './monthly.module.css';

export default function MonthlyReportPage() {
    const today = new Date();
    const currentYearMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

    const [selectedMonth, setSelectedMonth] = useState(currentYearMonth);
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchRecords = async () => {
        setLoading(true);
        try {
            const data = await getAllAttendanceByMonth(selectedMonth);
            setRecords(data);
        } catch (error) {
            console.error('Error fetching monthly report:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, [selectedMonth]);

    // Group by user
    const userSummary = records.reduce((acc, record) => {
        const userId = record.userId;
        if (!acc[userId]) {
            acc[userId] = {
                userName: record.userName,
                dates: new Set<string>(),
                totalCheckIns: 0,
            };
        }
        acc[userId].dates.add(record.date);
        acc[userId].totalCheckIns += 1;
        return acc;
    }, {} as Record<string, { userName: string; dates: Set<string>; totalCheckIns: number }>);

    // Convert to array and filter by search
    const summaryArray = Object.entries(userSummary)
        .map(([userId, data]) => ({
            userId,
            userName: data.userName,
            daysPresent: data.dates.size,
            totalCheckIns: data.totalCheckIns,
        }))
        .filter(item =>
            item.userName.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => a.userName.localeCompare(b.userName));

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>รายงานประจำเดือน (Monthly Report)</h1>
                    <p className={styles.subtitle}>สรุปการมาทำงานของพนักงานรายเดือน</p>
                </div>
                <div className={styles.controls}>
                    <div className={styles.monthControl}>
                        <Calendar size={18} />
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className={styles.monthInput}
                        />
                    </div>
                    <button onClick={fetchRecords} className={styles.refreshBtn} title="รีเฟรชข้อมูล">
                        <RefreshCcw size={18} />
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className={styles.searchBar}>
                <Search size={18} />
                <input
                    type="text"
                    placeholder="ค้นหาชื่อพนักงาน..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={styles.searchInput}
                />
            </div>

            {/* Stats Card */}
            <div className={styles.statsCard}>
                <div className={styles.statItem}>
                    <Users size={24} />
                    <div>
                        <div className={styles.statValue}>{summaryArray.length}</div>
                        <div className={styles.statLabel}>พนักงานทั้งหมด</div>
                    </div>
                </div>
            </div>

            {/* Summary Table */}
            <div className={styles.contentCard}>
                <div className={styles.tableResponsive}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>พนักงาน</th>
                                <th>จำนวนวันที่มา</th>
                                <th>จำนวนครั้งที่ลงเวลา</th>
                                <th>เฉลี่ย (ครั้ง/วัน)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className={styles.loadingCell}>กำลังโหลดข้อมูล...</td>
                                </tr>
                            ) : summaryArray.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className={styles.emptyCell}>ไม่พบข้อมูล</td>
                                </tr>
                            ) : (
                                summaryArray.map((item) => (
                                    <tr key={item.userId}>
                                        <td className={styles.userCell}>{item.userName}</td>
                                        <td className={styles.numberCell}>{item.daysPresent} วัน</td>
                                        <td className={styles.numberCell}>{item.totalCheckIns} ครั้ง</td>
                                        <td className={styles.numberCell}>
                                            {(item.totalCheckIns / item.daysPresent).toFixed(1)} ครั้ง/วัน
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
