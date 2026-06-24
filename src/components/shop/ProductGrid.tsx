import React from 'react';
import { motion } from 'motion/react';
import ProductCard from './ProductCard';
import { Shirt } from 'lucide-react';

interface Product {
    _id: string;
    name: string;
    price: number;
    images: string[];
    category: string;
    fabricType: string;
    pattern: string;
    likes: string[];
}

interface ProductGridProps {
    products: Product[];
    userLikedProducts: string[];
    onLike: (productId: string) => void;
    onTryOn: (product: Product) => void;
    onViewDetails: (product: Product) => void;
    isLoading?: boolean;
}

export default function ProductGrid({
    products,
    userLikedProducts,
    onLike,
    onTryOn,
    onViewDetails,
    isLoading = false,
}: ProductGridProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                {[...Array(8)].map((_, i) => (
                    <div
                        key={i}
                        className="h-96 bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl animate-pulse border border-border-subtle"
                    />
                ))}
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-16 md:py-24"
            >
                <div className="p-6 bg-gray-50 rounded-full mb-6">
                    <Shirt className="w-12 h-12 text-text-muted" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-text-primary mb-2">
                    No Products Found
                </h3>
                <p className="text-text-secondary text-center max-w-md">
                    Try adjusting your search or filters to find what you're
                    looking for
                </p>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ staggerChildren: 0.1, delayChildren: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8"
        >
            {products.map((product) => (
                <ProductCard
                    key={product._id}
                    id={product._id}
                    name={product.name}
                    image={
                        product.images?.[0] ||
                        'https://picsum.photos/400/400?random'
                    }
                    price={product.price}
                    category={product.category}
                    fabricType={product.fabricType}
                    pattern={product.pattern}
                    isLiked={userLikedProducts.includes(product._id)}
                    onLike={() => onLike(product._id)}
                    onTryOn={() => onTryOn(product)}
                    onViewDetails={() => onViewDetails(product)}
                />
            ))}
        </motion.div>
    );
}
