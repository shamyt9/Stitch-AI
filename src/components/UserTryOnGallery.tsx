import React, { useState, useEffect } from 'react';
import { tryOnApi } from '../features/tryon/tryOnApi';
import { TryOnRecord } from '../features/tryon/useTryOn';
import { Eye, EyeOff, Trash2, Lock, Globe, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface UserTryOnGalleryProps {
    userId: string;
    showFeedback: (type: 'success' | 'error', text: string) => void;
}

export function UserTryOnGallery({
    userId,
    showFeedback,
}: UserTryOnGalleryProps) {
    const [tryOns, setTryOns] = useState<TryOnRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    useEffect(() => {
        fetchUserTryOns();
    }, [userId]);

    const fetchUserTryOns = async () => {
        setLoading(true);
        try {
            const data = await tryOnApi.getUserTryOns(userId);
            setTryOns(data.records || []);
        } catch (err) {
            showFeedback('error', 'Failed to load try-ons');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (tryOnId: string) => {
        if (
            !window.confirm('Delete this try-on? This action cannot be undone.')
        )
            return;

        try {
            await tryOnApi.deleteTryOn(tryOnId);
            setTryOns((prev) => prev.filter((t) => t._id !== tryOnId));
            showFeedback('success', 'Try-on deleted');
        } catch (err) {
            showFeedback('error', 'Failed to delete try-on');
        }
    };

    const handleToggleVisibility = async (
        tryOnId: string,
        currentVisibility: 'private' | 'public',
    ) => {
        setUpdatingId(tryOnId);
        try {
            const newVisibility =
                currentVisibility === 'private' ? 'public' : 'private';
            await tryOnApi.updateTryOnVisibility(tryOnId, newVisibility);
            setTryOns((prev) =>
                prev.map((t) =>
                    t._id === tryOnId ? { ...t, visibility: newVisibility } : t,
                ),
            );
            showFeedback('success', `Try-on is now ${newVisibility}`);
        } catch (err) {
            showFeedback('error', 'Failed to update visibility');
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
            </div>
        );
    }

    if (tryOns.length === 0) {
        return (
            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-12 text-center">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Eye className="w-8 h-8 text-gray-600" />
                </div>
                <p className="text-gray-400 text-sm font-medium">
                    No try-ons yet. Create your first virtual try-on!
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-xl font-bold text-white">My Try-Ons</h3>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wider mt-1">
                    {tryOns.length} saved try-on{' '}
                    {tryOns.length === 1 ? 'image' : 'images'}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {tryOns.map((tryOn) => (
                    <TryOnGalleryCard
                        key={tryOn._id}
                        tryOn={tryOn}
                        onToggleVisibility={() =>
                            handleToggleVisibility(tryOn._id, tryOn.visibility)
                        }
                        onDelete={() => handleDelete(tryOn._id)}
                        isUpdating={updatingId === tryOn._id}
                    />
                ))}
            </div>
        </div>
    );
}

interface TryOnGalleryCardProps {
    tryOn: TryOnRecord;
    onToggleVisibility: () => void;
    onDelete: () => void;
    isUpdating: boolean;
}

function TryOnGalleryCard({
    tryOn,
    onToggleVisibility,
    onDelete,
    isUpdating,
}: TryOnGalleryCardProps) {
    const isPrivate = tryOn.visibility === 'private';
    const createdDate = new Date(tryOn.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });

    return (
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl overflow-hidden hover:border-gray-700 transition-all group">
            {/* Image Container */}
            <div className="relative w-full aspect-square bg-gray-800 overflow-hidden">
                <img
                    src={tryOn.imageUrl}
                    alt={tryOn.productName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />

                {/* Visibility Badge Overlay */}
                <div
                    className={cn(
                        'absolute top-2 right-2 px-2 py-1 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 backdrop-blur-sm',
                        isPrivate
                            ? 'bg-gray-900/80 text-gray-300'
                            : 'bg-emerald-500/80 text-white',
                    )}
                >
                    {isPrivate ? (
                        <Lock className="w-3 h-3" />
                    ) : (
                        <Globe className="w-3 h-3" />
                    )}
                    {isPrivate ? 'Private' : 'Public'}
                </div>
            </div>

            {/* Info Section */}
            <div className="p-4 space-y-3">
                <div>
                    <h4 className="font-bold text-white text-sm truncate">
                        {tryOn.productName}
                    </h4>
                    <p className="text-gray-500 text-xs mt-1">{createdDate}</p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                    <button
                        onClick={onToggleVisibility}
                        disabled={isUpdating}
                        className={cn(
                            'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all disabled:opacity-50',
                            isPrivate
                                ? 'bg-blue-500/15 text-blue-400 hover:bg-blue-500/25'
                                : 'bg-orange-500/15 text-orange-400 hover:bg-orange-500/25',
                        )}
                    >
                        {isUpdating ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                        ) : isPrivate ? (
                            <Eye className="w-3 h-3" />
                        ) : (
                            <EyeOff className="w-3 h-3" />
                        )}
                    </button>

                    <button
                        onClick={onDelete}
                        disabled={isUpdating}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition-all disabled:opacity-50"
                    >
                        <Trash2 className="w-3 h-3" />
                    </button>
                </div>
            </div>
        </div>
    );
}
