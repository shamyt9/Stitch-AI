import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface BannerCarouselProps {
    banners: string[];
    autoPlayInterval?: number;
}

export default function BannerCarousel({
    banners,
    autoPlayInterval = 5000,
}: BannerCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (banners.length <= 1) return;

        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % banners.length);
        }, autoPlayInterval);

        return () => clearInterval(timer);
    }, [banners.length, autoPlayInterval]);

    const goToPrevious = () => {
        setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
    };

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % banners.length);
    };

    if (banners.length === 0) {
        return (
            <div className="w-full h-96 md:h-screen bg-gradient-to-br from-accent/10 to-accent/20 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-text-secondary text-lg">
                        No banners available
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-96 md:h-screen overflow-hidden bg-black">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    className="absolute inset-0"
                >
                    <img
                        src={banners[currentIndex]}
                        alt={`Banner ${currentIndex + 1}`}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/20" />
                </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            {banners.length > 1 && (
                <>
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={goToPrevious}
                        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 p-3 md:p-4 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full transition-all text-white"
                    >
                        <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={goToNext}
                        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 p-3 md:p-4 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full transition-all text-white"
                    >
                        <ChevronRight className="w-6 h-6 md:w-8 md:h-8" />
                    </motion.button>

                    {/* Indicator Dots */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                        {banners.map((_, idx) => (
                            <motion.button
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                whileHover={{ scale: 1.2 }}
                                className={`h-3 rounded-full transition-all ${
                                    idx === currentIndex
                                        ? 'bg-white w-8'
                                        : 'bg-white/50 w-3 hover:bg-white/70'
                                }`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
