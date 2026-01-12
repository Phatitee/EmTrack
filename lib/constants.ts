import { TimePeriod } from '@/types/attendance';

// Office location configuration
export const OFFICE_LOCATION = {
    lat: parseFloat(process.env.NEXT_PUBLIC_OFFICE_LAT || '13.736717'),
    lng: parseFloat(process.env.NEXT_PUBLIC_OFFICE_LNG || '100.523186'),
};

// Allowed radius in meters
export const ALLOWED_RADIUS = parseInt(
    process.env.NEXT_PUBLIC_OFFICE_RADIUS || '200'
);

// Time period labels (Thai)
export const TIME_PERIOD_LABELS: Record<TimePeriod, string> = {
    [TimePeriod.MORNING]: 'เช้า',
    [TimePeriod.NOON]: 'กลางวัน',
    [TimePeriod.AFTERNOON]: 'บ่าย',
    [TimePeriod.EVENING]: 'เย็น',
};

// Time period icons (Lucide React icon names)
export const TIME_PERIOD_ICONS: Record<TimePeriod, string> = {
    [TimePeriod.MORNING]: 'Sunrise',
    [TimePeriod.NOON]: 'Sun',
    [TimePeriod.AFTERNOON]: 'CloudSun',
    [TimePeriod.EVENING]: 'Moon',
};

// Time periods array
export const TIME_PERIODS = [
    TimePeriod.MORNING,
    TimePeriod.NOON,
    TimePeriod.AFTERNOON,
    TimePeriod.EVENING,
];
