'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getSystemConfig, SystemConfig } from '@/lib/firestore';
import { OFFICE_LOCATION, ALLOWED_RADIUS } from '@/lib/constants';

interface SettingsContextType {
    officeLocation: {
        lat: number;
        lng: number;
        address?: string;
    };
    allowedRadius: number;
    loading: boolean;
    refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
    const [config, setConfig] = useState<SystemConfig | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchSettings = async () => {
        try {
            const settings = await getSystemConfig();
            if (settings) {
                setConfig(settings);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const value: SettingsContextType = {
        officeLocation: config?.officeLocation || OFFICE_LOCATION,
        allowedRadius: config?.allowedRadius || ALLOWED_RADIUS,
        loading,
        refreshSettings: fetchSettings
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}
