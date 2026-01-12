import { LocationData } from '@/types/attendance';

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in meters
 */
export function calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lng2 - lng1) * Math.PI) / 180;

    const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distance = R * c; // Distance in meters
    return Math.round(distance * 100) / 100; // Round to 2 decimals
}

/**
 * Check if a location is within allowed radius of target location
 */
export function isWithinRadius(
    currentLat: number,
    currentLng: number,
    targetLat: number,
    targetLng: number,
    radius: number
): boolean {
    const distance = calculateDistance(currentLat, currentLng, targetLat, targetLng);
    return distance <= radius;
}

/**
 * Get current position using Geolocation API
 * Returns a promise with location data
 */
export function getCurrentPosition(): Promise<LocationData> {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                });
            },
            (error) => {
                let errorMessage = 'Unknown error occurred';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'กรุณาอนุญาตการเข้าถึงตำแหน่งของคุณ';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'ไม่สามารถระบุตำแหน่งได้';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'หมดเวลาในการระบุตำแหน่ง';
                        break;
                }
                reject(new Error(errorMessage));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    });
}

/**
 * Format distance for display
 */
export function formatDistance(meters: number): string {
    if (meters < 1000) {
        return `${Math.round(meters)} เมตร`;
    }
    return `${(meters / 1000).toFixed(2)} กม.`;
}

/**
 * Get location name from coordinates using OpenStreetMap (Nominatim)
 */
export async function getLocationName(lat: number, lng: number): Promise<string> {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            {
                headers: {
                    'User-Agent': 'EmTrack/1.0',
                    'Accept-Language': 'th-TH' // Request Thai language
                }
            }
        );

        if (!response.ok) return 'ไม่ทราบระบุตำแหน่ง';

        const data = await response.json();

        // Construct a readable address
        const addr = data.address;
        if (!addr) return 'ไม่ทราบระบุตำแหน่ง';

        const components = [
            addr.road || addr.soi,
            addr.suburb || addr.tambon,
            addr.city_district || addr.amphoe,
            addr.state || addr.province || addr.city
        ].filter(Boolean);

        return components.length > 0 ? components.join(', ') : 'ตำแหน่งระบุไม่ได้';
    } catch (error) {
        console.error('Error fetching location name:', error);
        return 'ไม่สามารถโหลดชื่อสถานที่ได้';
    }
}
