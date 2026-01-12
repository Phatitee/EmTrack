'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Toast, ToastType } from '@/components/Toast';
import { Clock, Eye, EyeOff, Mail, Lock } from 'lucide-react';
import styles from './login.module.css';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

    const { signIn, signUp } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isSignUp) {
                await signUp(email, password);
                setToast({ message: 'สร้างบัญชีสำเร็จ!', type: 'success' });
            } else {
                await signIn(email, password);
                setToast({ message: 'เข้าสู่ระบบสำเร็จ!', type: 'success' });
            }

            setTimeout(() => {
                router.push('/dashboard');
            }, 1000);
        } catch (error: any) {
            let errorMessage = 'เกิดข้อผิดพลาด กรุณาลองใหม่';

            if (error.code === 'auth/invalid-email') {
                errorMessage = 'อีเมลไม่ถูกต้อง';
            } else if (error.code === 'auth/user-not-found') {
                errorMessage = 'ไม่พบผู้ใช้นี้';
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = 'รหัสผ่านไม่ถูกต้อง';
            } else if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'อีเมลนี้ถูกใช้งานแล้ว';
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
            } else if (error.code === 'auth/invalid-credential') {
                errorMessage = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
            }

            setToast({ message: errorMessage, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            <div className={styles.loginCard}>
                <div className={styles.header}>
                    <div className={styles.iconWrapper}>
                        <Clock size={48} strokeWidth={2} className={styles.icon} />
                    </div>
                    <h1 className={styles.title}>EmTrack</h1>
                    <p className={styles.subtitle}>ระบบลงเวลาเข้า-ออกงาน</p>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="email" className="label">
                            อีเมล
                        </label>
                        <div className={styles.inputWrapper}>
                            <Mail size={20} className={styles.inputIcon} />
                            <input
                                id="email"
                                type="email"
                                className={`input ${styles.inputWithIcon}`}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your@email.com"
                                required
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="password" className="label">
                            รหัสผ่าน
                        </label>
                        <div className={styles.inputWrapper}>
                            <Lock size={20} className={styles.inputIcon} />
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                className={`input ${styles.inputWithIcon} ${styles.inputWithRightIcon}`}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                disabled={loading}
                            />
                            <button
                                type="button"
                                className={styles.eyeButton}
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex={-1}
                            >
                                {showPassword ? (
                                    <EyeOff size={20} />
                                ) : (
                                    <Eye size={20} />
                                )}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '1rem' }}
                        disabled={loading}
                    >
                        {loading ? (
                            <div className="spinner" />
                        ) : (
                            isSignUp ? 'สร้างบัญชี' : 'เข้าสู่ระบบ'
                        )}
                    </button>
                </form>

                <div className={styles.toggleMode}>
                    <button
                        type="button"
                        className={styles.toggleButton}
                        onClick={() => setIsSignUp(!isSignUp)}
                        disabled={loading}
                    >
                        {isSignUp ? 'มีบัญชีอยู่แล้ว? เข้าสู่ระบบ' : 'ยังไม่มีบัญชี? สร้างบัญชีใหม่'}
                    </button>
                </div>
            </div>
        </div>
    );
}
