/**
 * Access device camera and get video stream
 */
export async function getCameraStream(): Promise<MediaStream> {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'user', // Front camera
                width: { ideal: 1280 },
                height: { ideal: 720 },
            },
            audio: false,
        });
        return stream;
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`ไม่สามารถเข้าถึงกล้องได้: ${error.message}`);
        }
        throw new Error('ไม่สามารถเข้าถึงกล้องได้');
    }
}

/**
 * Capture photo from video stream
 */
export function capturePhotoFromStream(
    videoElement: HTMLVideoElement
): string {
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) {
        throw new Error('Cannot get canvas context');
    }

    // Draw current video frame to canvas
    context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    // Convert to data URL (base64)
    return canvas.toDataURL('image/jpeg', 0.8);
}

/**
 * Convert data URL to Blob
 */
export function dataURLtoBlob(dataURL: string): Blob {
    const arr = dataURL.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);

    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }

    return new Blob([u8arr], { type: mime });
}

/**
 * Stop all tracks in a media stream
 */
export function stopStream(stream: MediaStream): void {
    stream.getTracks().forEach((track) => track.stop());
}
