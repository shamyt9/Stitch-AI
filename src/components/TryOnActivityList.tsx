import React, { useState, useEffect } from 'react';
import { useSellerTryOns, TryOnRecord } from '../tryon/useTryOn';
import { tryOnApi } from '../tryon/tryOnApi';
import { Eye, EyeOff, Trash2, Lock, Globe, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface TryOnActivityListProps {
    sellerId: string;
    showFeedback: (type: 'success' | 'error', text: string) => void;
}

export function TryOnActivityList({
    sellerId,
    showFeedback,
}: TryOnActivityListProps) {
    const { tryOns, total, loading, refresh } = useSellerTryOns(sellerId);
    const [filter, setFilter] = useState<'all' | 'public' | 'private'>('all');
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const filteredTryOns = tryOns.filter((t) => {
        if (filter === 'public') return t.visibility === 'public';
        if (filter === 'private') return t.visibility === 'private';
        return true;
    });

    const handleDeleteTryOn = async (tryOnId: string) => {
        if (!window.confirm('Delete this try-on record?')) return;

        try {
            await tryOnApi.deleteTryOn(tryOnId);
            showFeedback('success', 'Try-on deleted');
            refresh();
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
            showFeedback('success', `Try-on marked as ${newVisibility}`);
            refresh();
        } catch (err) {
            showFeedback('error', 'Failed to update visibility');
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header & Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">
                        Try-On Activity
                    </h2>
                    <p className="text-gray-500 text-xs font-medium uppercase tracking-wider mt-1">
                        Total:{' '}
                        <span className="text-rose-500 font-bold">{total}</span>{' '}
                        try-ons
                    </p>
                </div>

                {/* Filter Buttons */}
                <div className="flex gap-2">
                    {(['all', 'public', 'private'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={cn(
                                'px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all',
                                filter === f
                                    ? 'bg-rose-500 text-white'
                                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700',
                            )}
                        >
                            {f === 'all'
                                ? 'All'
                                : f === 'public'
                                  ? 'Public'
                                  : 'Private'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
                </div>
            ) : filteredTryOns.length === 0 ? (
                <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-12 text-center">
                    <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Eye className="w-8 h-8 text-gray-600" />
                    </div>
                    <p className="text-gray-400 text-sm font-medium">
                        {filter === 'all'
                            ? 'No try-on activity yet'
                            : `No ${filter} try-ons`}
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredTryOns.map((tryOn) => (
                        <TryOnActivityCard
                            key={tryOn._id}
                            tryOn={tryOn}
                            onToggleVisibility={() =>
                                handleToggleVisibility(
                                    tryOn._id,
                                    tryOn.visibility,
                                )
                            }
                            onDelete={() => handleDeleteTryOn(tryOn._id)}
                            isUpdating={updatingId === tryOn._id}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

interface TryOnActivityCardProps {
    tryOn: TryOnRecord;
    onToggleVisibility: () => void;
    onDelete: () => void;
    isUpdating: boolean;
}

function TryOnActivityCard({
    tryOn,
    onToggleVisibility,
    onDelete,
    isUpdating,
}: TryOnActivityCardProps) {
    const isPrivate = tryOn.visibility === 'private';
    const createdDate = new Date(tryOn.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });

    return (
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-all">
            <div className="flex gap-5">
                {/* Try-On Image (Only show if public) */}
                {!isPrivate && tryOn.imageUrl && (
                    <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-gray-800 border border-gray-700">
                        <img
                            src={tryOn.imageUrl}
                            alt={tryOn.productName}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                            <h3 className="font-bold text-white text-sm truncate">
                                {tryOn.productName}
                            </h3>
                            <p className="text-gray-400 text-xs mt-1">
                                By{' '}
                                <span className="font-semibold text-white">
                                    {tryOn.userName}
                                </span>
                            </p>
                        </div>

                        {/* Visibility Badge */}
                        <div
                            className={cn(
                                'px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap flex-shrink-0',
                                isPrivate
                                    ? 'bg-gray-800 text-gray-300'
                                    : 'bg-emerald-500/15 text-emerald-400',
                            )}
                        >
                            {isPrivate ? (
                                <>
                                    <Lock className="w-3 h-3" />
                                    Private
                                </>
                            ) : (
                                <>
                                    <Globe className="w-3 h-3" />
                                    Public
                                </>
                            )}
                        </div>
                    </div>

                    {isPrivate && (
                        <p className="text-gray-500 text-xs italic mb-3">
                            Image hidden. Only metadata visible.
                        </p>
                    )}

                    <p className="text-gray-500 text-[10px] font-medium mb-3">
                        {createdDate}
                    </p>

                    {/* Actions */}
                    <div className="flex gap-2">
                        <button
                            onClick={onToggleVisibility}
                            disabled={isUpdating}
                            className={cn(
                                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all disabled:opacity-50',
                                isPrivate
                                    ? 'bg-blue-500/15 text-blue-400 hover:bg-blue-500/25'
                                    : 'bg-orange-500/15 text-orange-400 hover:bg-orange-500/25',
                            )}
                        >
                            {isUpdating ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                            ) : isPrivate ? (
                                <EyeOff className="w-3 h-3" />
                            ) : (
                                <Eye className="w-3 h-3" />
                            )}
                            {isPrivate ? 'Make Public' : 'Make Private'}
                        </button>

                        <button
                            onClick={onDelete}
                            disabled={isUpdating}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition-all disabled:opacity-50"
                        >
                            <Trash2 className="w-3 h-3" />
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
