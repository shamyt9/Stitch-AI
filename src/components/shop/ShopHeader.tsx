import React from 'react';
import { motion } from 'motion/react';
import {
    MapPin,
    Star,
    Share2,
    Heart,
    CheckCircle2,
    Compass,
} from 'lucide-react';
import BannerCarousel from './BannerCarousel';

interface ShopHeaderProps {
    shopName: string;
    address: string;
    description: string;
    banners: string[];
    profileImage: string;
    isConnected: boolean;
    onConnect: () => void;
    rating?: number;
    reviewsCount?: number;
    sellerLocation?: { latitude: number; longitude: number };
    userLocation?: { latitude: number; longitude: number };
}

export default function ShopHeader({
    shopName,
    address,
    description,
    banners,
    profileImage,
    isConnected,
    onConnect,
    rating = 4.8,
    reviewsCount = 128,
    sellerLocation,
    userLocation,
}: ShopHeaderProps) {
    const calculateDistance = () => {
        if (!sellerLocation || !userLocation) return null;

        const R = 6371; // Earth's radius in km
        const dLat =
            ((sellerLocation.latitude - userLocation.latitude) * Math.PI) / 180;
        const dLon =
            ((sellerLocation.longitude - userLocation.longitude) * Math.PI) /
            180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((userLocation.latitude * Math.PI) / 180) *
                Math.cos((sellerLocation.latitude * Math.PI) / 180) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(R * c);
    };

    const distance = calculateDistance();
    return (
        <div className="relative">
            {/* Full-Size Banner Carousel */}
            <BannerCarousel
                banners={
                    banners && banners.length > 0
                        ? banners
                        : ['https://picsum.photos/seed/fashion/1920/600']
                }
            />

            {/* Shop Info Card - Overlapping */}
            <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="relative -mt-16 md:-mt-24 mx-4 md:mx-8 bg-white rounded-2xl shadow-premium border border-border-subtle p-6 md:p-8 z-10"
            >
                <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                    {/* Profile Image */}
                    <div className="shrink-0">
                        <div className="relative w-32 h-32 md:w-40 md:h-40">
                            <img
                                src={profileImage}
                                alt={shopName}
                                className="w-full h-full object-cover rounded-xl shadow-lg"
                                referrerPolicy="no-referrer"
                            />
                            <div className="absolute -bottom-2 -right-2 bg-accent text-white rounded-full p-2 shadow-lg">
                                <CheckCircle2 className="w-6 h-6" />
                            </div>
                        </div>
                    </div>

                    {/* Shop Details */}
                    <div className="flex-1 flex flex-col justify-center">
                        <h1 className="text-3xl md:text-4xl font-black text-text-primary uppercase tracking-tight mb-2">
                            {shopName}
                        </h1>

                        {/* Rating and Location */}
                        <div className="flex flex-wrap items-center gap-4 mb-4">
                            <div className="flex items-center gap-1.5">
                                <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`w-4 h-4 ${
                                                i < Math.floor(rating)
                                                    ? 'fill-accent text-accent'
                                                    : 'text-border-subtle'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <span className="text-sm font-semibold text-text-primary">
                                    {rating}
                                </span>
                                <span className="text-sm text-text-secondary">
                                    ({reviewsCount})
                                </span>
                            </div>

                            <div className="flex items-center gap-2 text-text-secondary">
                                <MapPin className="w-4 h-4" />
                                <span className="text-sm font-medium">
                                    {address}
                                </span>
                            </div>

                            {distance !== null && (
                                <div className="flex items-center gap-2 text-accent font-semibold text-sm bg-accent/10 px-3 py-1 rounded-full">
                                    <Compass className="w-4 h-4" />
                                    {distance} km away
                                </div>
                            )}
                        </div>

                        {/* Description - Only if available */}
                        {description && (
                            <p className="text-text-secondary mb-6 leading-relaxed line-clamp-2">
                                {description}
                            </p>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-3">
                            {isConnected ? (
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    disabled
                                    className="px-8 py-3 bg-emerald-50 text-emerald-600 rounded-xl font-bold uppercase tracking-wide text-xs flex items-center gap-2 border border-emerald-200"
                                >
                                    <CheckCircle2 className="w-4 h-4" />
                                    Connected
                                </motion.button>
                            ) : (
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={onConnect}
                                    className="px-8 py-3 bg-accent text-white rounded-xl font-bold uppercase tracking-wide text-xs hover:bg-accent-hover transition-all shadow-lg"
                                >
                                    Connect Store
                                </motion.button>
                            )}
                        </div>
                    </div>

                    {/* Share and Like Buttons */}
                    <div className="flex md:flex-col gap-3 md:justify-center">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full shadow-lg transition-all"
                            title="Share"
                        >
                            <Share2 className="w-5 h-5 text-text-primary" />
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full shadow-lg transition-all"
                            title="Add to Favorites"
                        >
                            <Heart className="w-5 h-5 text-text-primary" />
                        </motion.button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
