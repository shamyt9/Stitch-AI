// API service for Try-On operations
import { TryOnRecord } from './useTryOn';

export const tryOnApi = {
    // Create a new try-on record
    async createTryOn(data: Omit<TryOnRecord, '_id' | 'createdAt'>) {
        const token = localStorage.getItem('stitch_token');
        const res = await fetch('/api/tryon', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error('Failed to create try-on');
        return res.json();
    },

    // Get try-ons for a seller
    async getSellerTryOns(sellerId: string) {
        const token = localStorage.getItem('stitch_token');
        const res = await fetch(`/api/tryon?sellerId=${sellerId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch try-ons');
        return res.json();
    },

    // Get try-ons for a user
    async getUserTryOns(userId: string) {
        const token = localStorage.getItem('stitch_token');
        const res = await fetch(`/api/tryon?userId=${userId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch user try-ons');
        return res.json();
    },

    // Get try-ons by product
    async getProductTryOns(productId: string) {
        const token = localStorage.getItem('stitch_token');
        const res = await fetch(`/api/tryon?productId=${productId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch product try-ons');
        return res.json();
    },

    // Update try-on visibility
    async updateTryOnVisibility(
        tryOnId: string,
        visibility: 'private' | 'public',
    ) {
        const token = localStorage.getItem('stitch_token');
        const res = await fetch(`/api/tryon/${tryOnId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ visibility }),
        });
        if (!res.ok) throw new Error('Failed to update try-on visibility');
        return res.json();
    },

    // Delete a try-on record
    async deleteTryOn(tryOnId: string) {
        const token = localStorage.getItem('stitch_token');
        const res = await fetch(`/api/tryon/${tryOnId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to delete try-on');
        return res.json();
    },

    // Get try-on statistics for dashboard
    async getTryOnStats(sellerId: string) {
        const token = localStorage.getItem('stitch_token');
        const res = await fetch(`/api/tryon/stats/${sellerId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch try-on stats');
        return res.json();
    },
};
