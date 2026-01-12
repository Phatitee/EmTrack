/**
 * Upload image to Cloudinary
 * Returns the download URL
 * 
 * Using Cloudinary instead of Firebase Storage (no credit card required)
 */
export async function uploadImage(
    blob: Blob,
    userId: string,
    timestamp: number
): Promise<string> {
    try {
        // Convert blob to base64
        const base64 = await blobToBase64(blob);

        // Cloudinary upload URL (unsigned upload)
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

        if (!cloudName || !uploadPreset) {
            throw new Error('Cloudinary configuration missing. Please set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local');
        }

        const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

        // Create form data
        const formData = new FormData();
        formData.append('file', base64);
        formData.append('upload_preset', uploadPreset);
        formData.append('folder', `emtrack/attendance/${userId}`);
        formData.append('public_id', timestamp.toString());

        // Upload to Cloudinary
        const response = await fetch(url, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('Cloudinary error:', errorData);
            throw new Error(`Upload failed: ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();
        console.log('✅ Image uploaded to Cloudinary:', data.secure_url);
        return data.secure_url;

    } catch (error) {
        console.error('Error uploading image to Cloudinary:', error);
        throw new Error('ไม่สามารถอัพโหลดรูปภาพได้');
    }
}

/**
 * Convert Blob to Base64
 */
function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}
