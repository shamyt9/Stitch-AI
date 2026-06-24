import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import TryOnModal from '../components/TryOnModal';
import ShopHeader from '../components/shop/ShopHeader';
import ProductGrid from '../components/shop/ProductGrid';
import FilterBar from '../components/shop/FilterBar';
import FeaturedSection from '../components/shop/FeaturedSection';
import { Zap, Truck, Shield, Award } from 'lucide-react';

interface Product {
    _id: string;
    name: string;
    category: string;
    price: number;
    images: string[];
    fabricType: string;
    pattern: string;
    weightCategory: string;
    stretchability: string;
    description: string;
    status: string;
    likes: string[];
}

interface Shop {
    _id: string;
    businessName: string;
    businessAddress: string;
    storeDescription: string;
    profileImage: string;
    shopBanners: string[];
}

export default function ShopPage() {
    const { sellerId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const previewShop = (location.state as any)?.shopPreview as
        | Shop
        | undefined;
    const [shop, setShop] = useState<Shop | null>(previewShop || null);
    const [products, setProducts] = useState<Product[]>([]);
    const [hasFetchedShop, setHasFetchedShop] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [sortBy, setSortBy] = useState('Newest');
    const [userProfile, setUserProfile] = useState<any>(null);
    const [isTryOnModalOpen, setIsTryOnModalOpen] = useState(false);
    const [selectedProductForTryOn, setSelectedProductForTryOn] =
        useState<any>(null);

    useEffect(() => {
        fetchShopData();
        fetchUserProfile();
    }, [sellerId]);

    const fetchShopData = async () => {
        try {
            const res = await fetch(`/api/shops/${sellerId}`);
            const data = await res.json();
            if (res.ok) {
                setShop(data.shop);
                setProducts(data.products || []);
            } else {
                console.error('Shop not found');
            }
        } catch (err) {
            console.error('Error fetching shop data:', err);
        } finally {
            setHasFetchedShop(true);
        }
    };

    const fetchUserProfile = async () => {
        const token = localStorage.getItem('stitch_token');
        if (token) {
            try {
                const res = await fetch('/api/user/profile', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                setUserProfile(data);
            } catch (err) {
                console.error('Error fetching profile:', err);
            }
        }
    };

    const handleConnect = async () => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        try {
            const res = await fetch(`/api/shops/${sellerId}/connect`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            setUserProfile((prev: any) => ({
                ...prev,
                connectedShops: data.connectedShops,
            }));
        } catch (err) {
            console.error('Error connecting:', err);
        }
    };

    const isConnected = userProfile?.connectedShops?.includes(sellerId);

    const toggleLike = async (productId: string) => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        if (userProfile?.role === 'seller') return;

        try {
            const res = await fetch(`/api/products/${productId}/like`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setProducts((prev) =>
                    prev.map((p) =>
                        p._id === productId ? { ...p, likes: data.likes } : p,
                    ),
                );
            }
        } catch (err) {
            console.error('Error toggling like:', err);
        }
    };

    const categories = [
        'All',
        ...Array.from(new Set(products.map((p) => p.category))),
    ];

    const filteredProducts = products
        .filter((p) => p.status === 'active')
        .filter(
            (p) =>
                (selectedCategory === 'All' ||
                    p.category === selectedCategory) &&
                p.name.toLowerCase().includes(searchQuery.toLowerCase()),
        )
        .sort((a, b) => {
            if (sortBy === 'Price Low to High') return a.price - b.price;
            if (sortBy === 'Price High to Low') return b.price - a.price;
            return 0; // Newest is default
        });

    // Loading state
    if (!shop && !hasFetchedShop) {
        return (
            <div className="min-h-screen bg-main-bg pb-20">
                <Header />
                <div className="mt-20 px-6 md:px-8 pt-20">
                    <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
                        <div className="h-96 bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl" />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {[...Array(6)].map((_, i) => (
                                <div
                                    key={i}
                                    className="h-80 bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl"
                                />
                            ))}
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    // Shop not found
    if (!shop && hasFetchedShop) {
        return (
            <div className="min-h-screen bg-main-bg flex flex-col items-center justify-center p-6">
                <div className="text-center">
                    <div className="mb-8">
                        <Zap className="w-20 h-20 mx-auto text-text-muted/20" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-text-primary mb-4 uppercase tracking-tight">
                        Shop Not Found
                    </h1>
                    <p className="text-text-secondary mb-8 text-lg">
                        The shop you're looking for doesn't exist or has been
                        removed.
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/shops')}
                        className="px-8 py-4 bg-accent text-white rounded-xl font-bold uppercase tracking-widest shadow-lg hover:bg-accent-hover transition-all"
                    >
                        Back to Shops
                    </motion.button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-main-bg pb-24 md:pb-32">
            <Header />

            <main className="mt-20">
                {/* Shop Header */}
                <ShopHeader
                    shopName={shop.businessName}
                    address={shop.businessAddress || 'Worldwide'}
                    description={
                        shop.storeDescription ||
                        'Discover premium fabrics and unique designs. AI-powered virtual dressing room included.'
                    }
                    banners={
                        shop.shopBanners && shop.shopBanners.length > 0
                            ? shop.shopBanners
                            : ['https://picsum.photos/seed/fashion/1920/600']
                    }
                    profileImage={
                        shop.profileImage ||
                        'https://picsum.photos/seed/profile/400/400'
                    }
                    isConnected={isConnected}
                    onConnect={handleConnect}
                    rating={4.8}
                    reviewsCount={128}
                />

                {/* Main Content */}
                <div className="px-6 md:px-8 mt-16 md:mt-20">
                    <div className="max-w-7xl mx-auto">
                        {/* Trust Badges */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16 md:mb-20"
                        >
                            <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-border-subtle">
                                <div className="p-3 bg-accent/10 rounded-lg">
                                    <Truck className="w-6 h-6 text-accent" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-text-primary text-sm uppercase">
                                        Free Shipping
                                    </h4>
                                    <p className="text-xs text-text-secondary">
                                        On all orders above ₹500
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-border-subtle">
                                <div className="p-3 bg-accent/10 rounded-lg">
                                    <Shield className="w-6 h-6 text-accent" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-text-primary text-sm uppercase">
                                        Secure Payment
                                    </h4>
                                    <p className="text-xs text-text-secondary">
                                        100% secure transactions
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-border-subtle">
                                <div className="p-3 bg-accent/10 rounded-lg">
                                    <Award className="w-6 h-6 text-accent" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-text-primary text-sm uppercase">
                                        Premium Quality
                                    </h4>
                                    <p className="text-xs text-text-secondary">
                                        Handpicked fabrics
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Filter Bar */}
                        <FilterBar
                            searchQuery={searchQuery}
                            onSearchChange={setSearchQuery}
                            selectedCategory={selectedCategory}
                            onCategoryChange={setSelectedCategory}
                            categories={categories}
                            sortBy={sortBy}
                            onSortChange={setSortBy}
                            totalProducts={filteredProducts.length}
                        />

                        {/* Featured Section */}
                        {filteredProducts.length > 0 && (
                            <FeaturedSection
                                title="Best Sellers"
                                description="Our most popular fabrics loved by customers"
                                products={filteredProducts
                                    .slice(0, 6)
                                    .map((p) => ({
                                        id: p._id,
                                        name: p.name,
                                        image:
                                            p.images?.[0] ||
                                            'https://picsum.photos/seed/fabric/400/400',
                                        price: p.price,
                                    }))}
                                onViewAll={() => setSelectedCategory('All')}
                            />
                        )}

                        {/* Products Grid */}
                        <div className="mt-16 md:mt-20">
                            <ProductGrid
                                products={filteredProducts}
                                userLikedProducts={
                                    products
                                        .filter((p) =>
                                            p.likes?.some(
                                                (id) =>
                                                    id.toString() ===
                                                    userProfile?._id?.toString(),
                                            ),
                                        )
                                        .map((p) => p._id) || []
                                }
                                onLike={toggleLike}
                                onTryOn={(product) => {
                                    if (userProfile?.role !== 'seller') {
                                        setSelectedProductForTryOn(product);
                                        setIsTryOnModalOpen(true);
                                    }
                                }}
                                onViewDetails={(product) => {
                                    navigate(`/product/${product._id}`);
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* CTA Section */}
                {userProfile?.role !== 'seller' && (
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="mt-20 md:mt-28 px-6 md:px-8"
                    >
                        <div className="max-w-7xl mx-auto bg-gradient-to-r from-accent to-accent-hover rounded-3xl p-8 md:p-16 text-center">
                            <h2 className="text-3xl md:text-4xl font-black text-white mb-4 uppercase tracking-tight">
                                Try Before You Buy
                            </h2>
                            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                                Use our AI-powered virtual try-on to see how
                                fabrics look on you
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    if (filteredProducts.length > 0) {
                                        setSelectedProductForTryOn(
                                            filteredProducts[0],
                                        );
                                        setIsTryOnModalOpen(true);
                                    }
                                }}
                                className="px-8 py-4 bg-white text-accent rounded-xl font-bold uppercase tracking-widest hover:bg-gray-100 transition-all shadow-lg inline-flex items-center gap-2"
                            >
                                <Zap className="w-5 h-5" />
                                Start Virtual Try-On
                            </motion.button>
                        </div>
                    </motion.section>
                )}
            </main>

            {/* Try On Modal */}
            {isTryOnModalOpen && selectedProductForTryOn && (
                <TryOnModal
                    isOpen={isTryOnModalOpen}
                    onClose={() => {
                        setIsTryOnModalOpen(false);
                        setSelectedProductForTryOn(null);
                    }}
                    product={selectedProductForTryOn}
                />
            )}

            <Footer />
        </div>
    );
}
