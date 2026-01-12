// Attendance record type
export interface AttendanceRecord {
  id?: string;
  userId: string;
  userName: string;
  date: string; // YYYY-MM-DD format
  timePeriod: TimePeriod;
  timestamp: number;
  location: {
    lat: number;
    lng: number;
  };
  distanceFromOffice: number;
  imageUrl: string;
}

// User profile type
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: number;
}

// Time periods enum
export enum TimePeriod {
  MORNING = 'morning',
  NOON = 'noon',
  AFTERNOON = 'afternoon',
  EVENING = 'evening'
}

// Location type
export interface LocationData {
  lat: number;
  lng: number;
  accuracy?: number;
}

// Check-in status
export interface CheckInStatus {
  period: TimePeriod;
  checked: boolean;
  timestamp?: number;
  imageUrl?: string;
}
