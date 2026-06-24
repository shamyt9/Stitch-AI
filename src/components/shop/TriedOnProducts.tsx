import React from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface TryOnProduct {
    _id: string;
    name: string;
    image: string;
    price: number;
    tryOnCount: number;
}

interface TriedOnProductsProps {
    products: TryOnProduct[];
    onViewProduct: (productId: string) => void;
}

export default function TriedOnProducts({
    products,
    onViewProduct,
}: TriedOnProductsProps) {
    if (products.length === 0) {
        return null;
    }

    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="py-12 md:py-16"
        >
            <div className="mb-10 md:mb-14">
                <div className="flex items-center gap-3 mb-3">
                    <Sparkles className="w-6 h-6 text-accent" />
                    <span className="text-sm font-bold text-accent uppercase tracking-widest">
                        Popular Try-Ons
                    </span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-text-primary mb-2 uppercase tracking-tight">
                    Community Tried On Products
                </h2>
                <p className="text-text-secondary max-w-2xl leading-relaxed">
                    Discover the fabrics our community is trying on most
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                {products.map((product, index) => (
                    <motion.div
                        key={product._id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        viewport={{ once: true }}
                        whileHover={{ y: -8 }}
                        className="group cursor-pointer"
                        onClick={() => onViewProduct(product._id)}
                    >
                        <div className="relative h-64 rounded-xl overflow-hidden mb-4 bg-section-bg">
                            <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                            {/* Try-On Count Badge */}
                            <div className="absolute top-3 right-3 flex items-center gap-2 bg-accent text-white px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide shadow-lg">
                                <Sparkles className="w-3 h-3" />
                                {product.tryOnCount}
                            </div>
                        </div>

                        <h3 className="font-bold text-text-primary mb-2 line-clamp-1 group-hover:text-accent transition-colors">
                            {product.name}
                        </h3>

                        <div className="flex items-center justify-between">
                            <p className="text-lg font-black text-accent">
                                ₹{product.price.toLocaleString()}
                            </p>
                            <span className="text-xs font-semibold text-text-muted uppercase">
                                Per Meter
                            </span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.section>
    );
}
