export interface AvatarSourceImages {
    frontPortrait: string;
}

export interface GeneratedAvatars {
    base_avatar_standing: string;
    base_avatar_sitting: string;
}

function getFriendlyAvatarErrorMessage(err: unknown): string {
    const rawMessage =
        err instanceof Error ? err.message : typeof err === 'string' ? err : '';
    const rawText = `${rawMessage} ${JSON.stringify(err ?? {})}`.toLowerCase();

    if (
        rawText.includes('quota exceeded') ||
        rawText.includes('free_tier_requests') ||
        rawText.includes('resource_exhausted') ||
        rawText.includes('rate limit') ||
        rawText.includes('429') ||
        rawText.includes('limit exceeded') ||
        rawText.includes('credits depleted') ||
        rawText.includes('no more credits')
    ) {
        return 'No more credits.';
    }

    if (
        rawText.includes('invalid api key') ||
        rawText.includes('api key not valid') ||
        rawText.includes('unauthenticated') ||
        rawText.includes('permission denied') ||
        rawText.includes('401') ||
        rawText.includes('403')
    ) {
        return 'AI avatar service key is invalid.';
    }

    if (
        rawText.includes('internal') ||
        rawText.includes('server') ||
        rawText.includes('unavailable') ||
        rawText.includes('500') ||
        rawText.includes('503') ||
        rawText.includes('timeout')
    ) {
        return 'Server error. Try after sometime.';
    }

    if (rawText.includes('api key') || rawText.includes('missing gemini')) {
        return 'AI avatar service is not configured right now.';
    }

    return 'Avatar generation failed. Please try again.';
}

export const generateUserAvatars = async (
    sourceImages: AvatarSourceImages,
    user?: { fullName?: string; role?: string },
): Promise<GeneratedAvatars> => {
    console.log('Starting Backend Avatar Generation...');

    try {
        const response = await fetch('/api/generate-avatar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('stitch_token') || ''}`,
            },
            body: JSON.stringify({
                frontPortrait: sourceImages.frontPortrait,
            }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(
                data.error || 'Avatar generation failed. Please try again.',
            );
        }

        const avatarUrl = data.avatarUrl;

        return {
            base_avatar_standing: avatarUrl,
            base_avatar_sitting: avatarUrl,
        };
    } catch (err) {
        console.error('Avatar generation failed with raw error:', err);
        throw err instanceof Error
            ? err
            : new Error('Avatar generation failed. Please try again.');
    }
};
export const performTryOn = async (
    userImage: string,
    fabricImage: string,
    clothingType: string,
    productId: string,
): Promise<string> => {
    try {
        const response = await fetch('/api/try-on', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('stitch_token') || ''}`,
            },
            body: JSON.stringify({
                userImage,
                fabricImage,
                clothingType,
                productId, // ✅ MUST
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Try-on failed');
        }

        // ✅ IMPORTANT (match backend)
        return data.tryOn.resultImage;
    } catch (err) {
        console.error(err);
        throw err;
    }
};

export const deleteUserAvatar = async (): Promise<void> => {
    console.log('Deleting user avatar...');

    try {
        const response = await fetch('/api/avatar/delete', {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('stitch_token') || ''}`,
            },
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || 'Failed to delete avatar.');
        }
    } catch (err) {
        console.error('Avatar deletion failed with raw error:', err);
        throw err instanceof Error
            ? err
            : new Error('Failed to delete avatar. Please try again.');
    }
};

export const saveTryOnImage = async (
    userId: string,
    userName: string,
    productId: string,
    productName: string,
    sellerId: string,
    imageUrl: string,
): Promise<void> => {
    console.log('Saving Try-On Image to Database...');

    try {
        const response = await fetch('/api/try-on/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('stitch_token') || ''}`,
            },
            body: JSON.stringify({
                userId,
                userName,
                productId,
                productName,
                sellerId,
                imageUrl,
                visibility: 'private', // Default visibility
            }),
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || 'Failed to save try-on image.');
        }

        console.log('Try-On Image saved successfully.');
    } catch (err) {
        console.error('Failed to save try-on image with raw error:', err);
        throw err instanceof Error
            ? err
            : new Error('Failed to save try-on image. Please try again.');
    }
};
