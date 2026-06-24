import React from 'react';
import { motion } from 'motion/react';
import { Heart, Eye, Zap } from 'lucide-react';

interface ProductCardProps {
    id: string;
    name: string;
    image: string;
    price: number;
    category: string;
    fabricType: string;
    pattern: string;
    isLiked: boolean;
    onLike: () => void;
    onTryOn: () => void;
    onViewDetails: () => void;
}

export default function ProductCard({
    id,
    name,
    image,
    price,
    category,
    fabricType,
    pattern,
    isLiked,
    onLike,
    onTryOn,
    onViewDetails,
}: ProductCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            whileHover={{ y: -4 }}
            className="group h-full"
        >
            <div className="relative h-full bg-white rounded-2xl overflow-hidden shadow-premium-soft hover:shadow-premium transition-all border border-border-subtle flex flex-col">
                {/* Image Container */}
                <div className="relative h-64 md:h-72 overflow-hidden bg-section-bg">
                    <img
                        src={image}
                        alt={name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                    />

                    {/* Overlay Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    {/* Category Badge */}
                    <div className="absolute top-3 left-3 inline-flex px-3 py-1 bg-white/90 backdrop-blur rounded-full text-xs font-bold text-accent uppercase tracking-wide">
                        {category}
                    </div>

                    {/* Action Buttons Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <motion.button
                            initial={{ scale: 0.8, opacity: 0 }}
                            whileHover={{ scale: 1.1 }}
                            onClick={onTryOn}
                            className="p-3 bg-accent text-white rounded-full shadow-xl hover:bg-accent-hover transition-all"
                            title="Try On"
                        >
                            <Zap className="w-5 h-5" />
                        </motion.button>
                        <motion.button
                            initial={{ scale: 0.8, opacity: 0 }}
                            whileHover={{ scale: 1.1 }}
                            onClick={onViewDetails}
                            className="p-3 bg-white text-text-primary rounded-full shadow-xl hover:bg-gray-100 transition-all"
                            title="View Details"
                        >
                            <Eye className="w-5 h-5" />
                        </motion.button>
                    </div>

                    {/* Like Button */}
                    <motion.button
                        onClick={onLike}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        className="absolute top-3 right-3 p-2.5 rounded-full shadow-lg transition-all bg-white hover:bg-gray-100 z-10"
                    >
                        <Heart
                            className={`w-5 h-5 transition-colors ${
                                isLiked
                                    ? 'fill-accent text-accent'
                                    : 'text-text-secondary'
                            }`}
                        />
                    </motion.button>
                </div>

                {/* Content Section */}
                <div className="flex-1 p-4 md:p-5 flex flex-col">
                    {/* Title */}
                    <h3 className="font-bold text-text-primary mb-1 line-clamp-2 hover:text-accent transition-colors cursor-pointer">
                        {name}
                    </h3>

                    {/* Specs */}
                    <div className="flex flex-wrap gap-2 mb-4 text-xs">
                        <span className="px-2.5 py-1 bg-gray-100 text-text-secondary rounded-md font-medium">
                            {fabricType}
                        </span>
                        <span className="px-2.5 py-1 bg-gray-100 text-text-secondary rounded-md font-medium">
                            {pattern}
                        </span>
                    </div>

                    {/* Price */}
                    <div className="mt-auto">
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-black text-accent">
                                ₹{price.toLocaleString()}
                            </span>
                            <span className="text-xs font-semibold text-text-muted uppercase">
                                Per Meter
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer Action */}
                <div className="p-4 pt-0">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onViewDetails}
                        className="w-full py-2.5 bg-gradient-to-r from-accent to-accent-hover text-white rounded-lg font-bold uppercase tracking-wide text-xs hover:shadow-lg transition-all"
                    >
                        View Details
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
}
