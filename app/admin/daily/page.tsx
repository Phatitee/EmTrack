'use client';

import { useState, useEffect } from 'react';
import { getAllAttendanceByDate, getCurrentDate } from '@/lib/firestore';
import { AttendanceRecord, TimePeriod } from '@/types/attendance';
import { TIME_PERIOD_LABELS, TIME_PERIOD_ICONS } from '@/lib/constants';
import { User, Clock, MapPin, Search, Calendar, RefreshCcw, FileDown } from 'lucide-react';
import styles from './daily.module.css';

export default function DailyReportPage() {
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(getCurrentDate());
    const [filterPeriod, setFilterPeriod] = useState<string>('all');

    // Stats
    const [stats, setStats] = useState({ total: 0, morning: 0, afternoon: 0, evening: 0 });
    const [searchQuery, setSearchQuery] = useState('');

    const fetchRecords = async () => {
        setLoading(true);
        try {
            const data = await getAllAttendanceByDate(selectedDate);
            setRecords(data);

            // Calculate stats
            const total = data.length;
            const morning = data.filter(r => r.timePeriod === 'morning').length;
            const afternoon = data.filter(r => r.timePeriod === 'afternoon').length;
            const evening = data.filter(r => r.timePeriod === 'evening').length;

            setStats({ total, morning, afternoon, evening });
        } catch (error) {
            console.error('Error fetching records:', error);
        } finally {
            setLoading(false);
        }
    };

    // Sorting
    const [sortConfig, setSortConfig] = useState<{ key: 'timestamp' | 'userName'; direction: 'asc' | 'desc' }>({
        key: 'timestamp',
        direction: 'desc'
    });

    const handleSort = (key: 'timestamp' | 'userName') => {
        setSortConfig(current => ({
            key,
            direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const getSortedRecords = (records: AttendanceRecord[]) => {
        return [...records].sort((a, b) => {
            if (sortConfig.key === 'userName') {
                const nameA = a.userName || '';
                const nameB = b.userName || '';
                return sortConfig.direction === 'asc'
                    ? nameA.localeCompare(nameB)
                    : nameB.localeCompare(nameA);
            } else {
                const timeA = typeof a.timestamp === 'number' ? a.timestamp : (a.timestamp as any)?.seconds || 0;
                const timeB = typeof b.timestamp === 'number' ? b.timestamp : (b.timestamp as any)?.seconds || 0;
                return sortConfig.direction === 'asc' ? timeA - timeB : timeB - timeA;
            }
        });
    };

    useEffect(() => {
        fetchRecords();
    }, [selectedDate]);

    const filteredRecords = records.filter(record => {
        // Filter by period
        const periodMatch = filterPeriod === 'all' || record.timePeriod === filterPeriod;

        // Filter by search query (userName)
        const searchMatch = searchQuery === '' ||
            record.userName.toLowerCase().includes(searchQuery.toLowerCase());

        return periodMatch && searchMatch;
    });

    const sortedAndFilteredRecords = getSortedRecords(filteredRecords);

    const formatTime = (timestamp?: any) => {
        if (!timestamp) return '-';
        // Handle Firestore Timestamp
        const date = typeof timestamp === 'number' ? new Date(timestamp) : new Date(timestamp.seconds * 1000);
        return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    };

    const getPeriodLabel = (period: TimePeriod) => {
        return TIME_PERIOD_LABELS[period];
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>รายงานประจำวัน (Daily Report)</h1>
                    <p className={styles.subtitle}>ตรวจสอบการลงเวลาของพนักงาน</p>
                </div>
                <div className={styles.controls}>
                    <div className={styles.dateControl}>
                        <Calendar size={18} />
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className={styles.dateInput}
                        />
                    </div>
                    <button onClick={fetchRecords} className={styles.refreshBtn} title="รีเฟรชข้อมูล">
                        <RefreshCcw size={18} />
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.total}</div>
                    <div className={styles.statLabel}>เช็คอินทั้งหมด</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.morning}</div>
                    <div className={styles.statLabel}>ช่วงเช้า</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.afternoon}</div>
                    <div className={styles.statLabel}>ช่วงบ่าย</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.evening}</div>
                    <div className={styles.statLabel}>ช่วงเย็น</div>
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

            {/* Filters & Table */}
            <div className={styles.contentCard}>
                <div className={styles.filterBar}>
                    <div className={styles.filterGroup}>
                        <label>ช่วงเวลา:</label>
                        <select
                            value={filterPeriod}
                            onChange={(e) => setFilterPeriod(e.target.value)}
                            className={styles.select}
                        >
                            <option value="all">ทั้งหมด</option>
                            <option value="morning">เช้า (Morning)</option>
                            <option value="afternoon">บ่าย (Afternoon)</option>
                            <option value="evening">เย็น (Evening)</option>
                            <option value="ot">ล่วงเวลา (OT)</option>
                        </select>
                    </div>
                </div>

                <div className={styles.tableResponsive}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th
                                    onClick={() => handleSort('userName')}
                                    className={styles.sortableHeader}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        พนักงาน
                                        {sortConfig.key === 'userName' && (
                                            <span style={{ fontSize: '0.8em' }}>{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                                        )}
                                    </div>
                                </th>
                                <th>ช่วงเวลา</th>
                                <th
                                    onClick={() => handleSort('timestamp')}
                                    className={styles.sortableHeader}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        เวลาที่ลง
                                        {sortConfig.key === 'timestamp' && (
                                            <span style={{ fontSize: '0.8em' }}>{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                                        )}
                                    </div>
                                </th>
                                <th>ระยะห่าง</th>
                                <th>รูปภาพ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className={styles.loadingCell}>กำลังโหลดข้อมูล...</td>
                                </tr>
                            ) : sortedAndFilteredRecords.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className={styles.emptyCell}>ไม่พบข้อมูลการลงเวลา</td>
                                </tr>
                            ) : (
                                sortedAndFilteredRecords.map((record) => (
                                    <tr key={record.id}>
                                        <td>
                                            <div className={styles.userCell}>
                                                <div className={styles.userIcon}><User size={16} /></div>
                                                <div>
                                                    <div className={styles.userName}>{record.userName}</div>
                                                    <div className={styles.userId}>{record.userId.substring(0, 6)}...</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`${styles.periodBadge} ${styles[record.timePeriod]}`}>
                                                {getPeriodLabel(record.timePeriod)}
                                            </span>
                                        </td>
                                        <td className={styles.timeCell}>
                                            <Clock size={14} />
                                            {formatTime(record.timestamp)}
                                        </td>
                                        <td>
                                            <div className={styles.locationCell}>
                                                <MapPin size={14} />
                                                {Math.round(record.distanceFromOffice || 0)} ม.
                                            </div>
                                        </td>
                                        <td>
                                            {record.imageUrl ? (
                                                <a href={record.imageUrl} target="_blank" rel="noreferrer" className={styles.viewImageLink}>
                                                    ดูรูป
                                                </a>
                                            ) : '-'}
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
