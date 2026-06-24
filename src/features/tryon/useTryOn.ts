import { useState, useEffect, useCallback } from 'react';

export interface TryOnRecord {
    _id: string;
    userId: string;
    userName: string;
    productId: string;
    productName: string;
    imageUrl: string;
    visibility: 'private' | 'public';
    createdAt: string;
    sellerId: string;
}

export function useSellerTryOns(sellerId: string) {
    const [tryOns, setTryOns] = useState<TryOnRecord[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    const fetchTryOns = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/tryon?sellerId=${sellerId}`);
            if (!res.ok) throw new Error('Failed to fetch try-ons');
            const data = await res.json();
            setTryOns(data.records || []);
            setTotal(data.total || data.records?.length || 0);
        } catch (e) {
            setTryOns([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    }, [sellerId]);

    useEffect(() => {
        fetchTryOns();
        // Optionally: set up polling or WebSocket here for real-time updates
        const interval = setInterval(fetchTryOns, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, [fetchTryOns]);

    return { tryOns, total, loading, refresh: fetchTryOns };
}
