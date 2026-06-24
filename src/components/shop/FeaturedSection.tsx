import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface FeaturedSection {
    title: string;
    description: string;
    products: Array<{
        id: string;
        name: string;
        image: string;
        price: number;
    }>;
    onViewAll?: () => void;
}

export default function FeaturedSection({
    title,
    description,
    products,
    onViewAll,
}: FeaturedSection) {
    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="py-12 md:py-16"
        >
            {/* Header */}
            <div className="mb-10 md:mb-14">
                <div className="flex items-center gap-3 mb-3">
                    <Sparkles className="w-6 h-6 text-accent" />
                    <span className="text-sm font-bold text-accent uppercase tracking-widest">
                        Featured Collection
                    </span>
                </div>
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 md:gap-0">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-black text-text-primary mb-2 uppercase tracking-tight">
                            {title}
                        </h2>
                        <p className="text-text-secondary max-w-2xl leading-relaxed">
                            {description}
                        </p>
                    </div>
                    {onViewAll && (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onViewAll}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-lg font-bold uppercase tracking-wide text-sm hover:bg-accent-hover transition-all shadow-lg"
                        >
                            View All
                            <ArrowRight className="w-4 h-4" />
                        </motion.button>
                    )}
                </div>
            </div>

            {/* Products Carousel/Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {products.slice(0, 3).map((product, index) => (
                    <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        viewport={{ once: true }}
                        whileHover={{ y: -8 }}
                        className="group"
                    >
                        <div className="relative h-64 md:h-72 rounded-xl overflow-hidden mb-4 bg-section-bg">
                            <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="absolute top-3 right-3 bg-accent text-white px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide">
                                Featured
                            </div>
                        </div>
                        <h3 className="font-bold text-text-primary mb-2 line-clamp-1">
                            {product.name}
                        </h3>
                        <p className="text-2xl font-black text-accent">
                            ₹{product.price.toLocaleString()}
                        </p>
                    </motion.div>
                ))}
            </div>
        </motion.section>
    );
}
