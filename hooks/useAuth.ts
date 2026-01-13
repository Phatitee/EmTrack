'use client';

import { useEffect, useState } from 'react';
import {
    User,
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    createUserWithEmailAndPassword
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, createUserProfile, UserProfile } from '@/lib/firestore';
import { serverTimestamp } from 'firebase/firestore';

export function useAuth() {
    const [user, setUser] = useState<User | null>(null);
    const [role, setRole] = useState<'admin' | 'user' | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUser(user);
                // Fetch user profile to get role
                let profile = await getUserProfile(user.uid);

                if (!profile) {
                    // Create default profile if not exists
                    const newProfile: UserProfile = {
                        uid: user.uid,
                        email: user.email || '',
                        role: 'user', // Default role
                        createdAt: serverTimestamp(),
                        displayName: user.displayName || '',
                        photoURL: user.photoURL || ''
                    };
                    await createUserProfile(newProfile);
                    profile = newProfile;
                }

                setRole(profile.role);
                setUserProfile(profile);
            } else {
                setUser(null);
                setRole(null);
                setUserProfile(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signIn = async (email: string, password: string) => {
        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            return result.user;
        } catch (error) {
            console.error('Sign in error:', error);
            throw error;
        }
    };

    const signUp = async (email: string, password: string) => {
        try {
            const result = await createUserWithEmailAndPassword(auth, email, password);
            return result.user;
        } catch (error) {
            console.error('Sign up error:', error);
            throw error;
        }
    };

    const signOut = async () => {
        try {
            await firebaseSignOut(auth);
            setUser(null);
            setRole(null);
        } catch (error) {
            console.error('Sign out error:', error);
            throw error;
        }
    };

    const refetchProfile = async () => {
        if (!user) return;
        const profile = await getUserProfile(user.uid);
        if (profile) {
            setUserProfile(profile);
            setRole(profile.role);
        }
    };

    return {
        user,
        role,
        userProfile,
        loading,
        signIn,
        signUp,
        signOut,
        refetchProfile,
    };
}
