'use client';

import { useEffect, useRef, useState } from 'react';
import { getCameraStream, capturePhotoFromStream, stopStream, dataURLtoBlob } from '@/lib/camera';
import { uploadImage } from '@/lib/storage';
import styles from './CameraCapture.module.css';

interface CameraCaptureProps {
    userId: string;
    onPhotoUploaded: (imageUrl: string) => void;
    onCancel: () => void;
}

export function CameraCapture({ userId, onPhotoUploaded, onCancel }: CameraCaptureProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        const initCamera = async () => {
            try {
                const mediaStream = await getCameraStream();
                if (!mounted) {
                    stopStream(mediaStream);
                    return;
                }

                setStream(mediaStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
            } catch (err) {
                if (mounted) {
                    setError(err instanceof Error ? err.message : 'ไม่สามารถเปิดกล้องได้');
                }
            }
        };

        initCamera();

        return () => {
            mounted = false;
            if (stream) {
                stopStream(stream);
            }
        };
    }, []);

    const handleCapture = () => {
        if (!videoRef.current) return;

        try {
            const photoDataUrl = capturePhotoFromStream(videoRef.current);
            setCapturedPhoto(photoDataUrl);

            // Stop camera stream
            if (stream) {
                stopStream(stream);
                setStream(null);
            }
        } catch (err) {
            setError('ไม่สามารถถ่ายภาพได้');
        }
    };

    const handleRetake = async () => {
        setCapturedPhoto(null);
        setError(null);

        try {
            const mediaStream = await getCameraStream();
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'ไม่สามารถเปิดกล้องได้');
        }
    };

    const handleConfirm = async () => {
        if (!capturedPhoto) return;

        setUploading(true);
        try {
            const blob = dataURLtoBlob(capturedPhoto);
            const timestamp = Date.now();
            const imageUrl = await uploadImage(blob, userId, timestamp);
            onPhotoUploaded(imageUrl);
        } catch (err) {
            setError('ไม่สามารถอัพโหลดรูปภาพได้');
            setUploading(false);
        }
    };

    if (error) {
        return (
            <div className={styles.container}>
                <div className={styles.error}>
                    <p className={styles.errorIcon}>⚠️</p>
                    <p className={styles.errorMessage}>{error}</p>
                    <button onClick={onCancel} className="btn btn-secondary">
                        ปิด
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.cameraBox}>
                {!capturedPhoto ? (
                    <>
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            className={styles.video}
                        />
                        <div className={styles.controls}>
                            <button onClick={onCancel} className="btn btn-secondary">
                                ยกเลิก
                            </button>
                            <button onClick={handleCapture} className={styles.captureBtn}>
                                <span className={styles.captureBtnInner} />
                            </button>
                            <div style={{ width: '80px' }} />
                        </div>
                    </>
                ) : (
                    <>
                        <img src={capturedPhoto} alt="Captured" className={styles.preview} />
                        <div className={styles.controls}>
                            <button onClick={handleRetake} className="btn btn-secondary" disabled={uploading}>
                                ถ่ายใหม่
                            </button>
                            <button onClick={handleConfirm} className="btn btn-success" disabled={uploading}>
                                {uploading ? <div className="spinner" /> : 'ยืนยัน'}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
