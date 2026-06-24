import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import TryOnModal from '../components/TryOnModal';
import { cn } from '../lib/utils';
import {
    ArrowLeft,
    MapPin,
    Star,
    ChevronRight,
    Shirt,
    ChevronLeft,
    Loader2,
    MessageSquare,
    ThumbsUp,
    ShieldCheck,
    Calendar,
    Share2,
    Heart,
    Store,
    CheckCircle2,
    Send,
    CornerDownRight,
    Eye,
    Ruler,
    Scale,
    Droplets,
    Wind,
    Sparkles,
    Award,
    Truck,
    RotateCcw,
    Clock,
} from 'lucide-react';

interface Product {
    _id: string;
    name: string;
    category: string;
    price: number;
    fabricType: string;
    colors: string[];
    fabricSize: string;
    weightCategory: string;
    thickness: string;
    stretchability: string;
    transparency: string;
    pattern: string;
    suitableFor: string[];
    season: string;
    gender: string;
    stockQuantity: number;
    description: string;
    images: string[];
    status: string;
    likes: string[];
    sellerId?: string;
}

interface Seller {
    _id: string;
    businessName: string;
    profileImage: string;
    businessAddress: string;
    phoneNumber?: string;
}

interface Review {
    _id: string;
    userName: string;
    userImage: string;
    rating: number;
    comment: string;
    likes: string[];
    replies: Reply[];
    createdAt: string;
}

interface Reply {
    _id: string;
    userId: string;
    userName: string;
    userImage: string;
    comment: string;
    createdAt: string;
}

const ProductDetailsPage: React.FC = () => {
    const { productId } = useParams<{ productId: string }>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [seller, setSeller] = useState<Seller | null>(null);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);
    const [activeTab, setActiveTab] = useState<
        'description' | 'specifications'
    >('description');
    const [userProfile, setUserProfile] = useState<any>(null);
    const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
    const [replyText, setReplyText] = useState('');
    const [submittingReply, setSubmittingReply] = useState(false);
    const [visibleReviews, setVisibleReviews] = useState(5);
    const [isTryOnModalOpen, setIsTryOnModalOpen] = useState(false);
    const [publicTryOns, setPublicTryOns] = useState<any[]>([]);
    const [loadingTryOns, setLoadingTryOns] = useState(false);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        fetchProductData();
        fetchUserProfile();
        fetchPublicTryOns();
    }, [productId]);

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

    const fetchPublicTryOns = async () => {
        setLoadingTryOns(true);
        try {
            const res = await fetch(`/api/product/${productId}/public-try-ons`);
            if (res.ok) {
                const data = await res.json();
                setPublicTryOns(data);
            }
        } catch (err) {
            console.error('Error fetching public try-ons:', err);
        } finally {
            setLoadingTryOns(false);
        }
    };

    const fetchProductData = async () => {
        try {
            const [productRes, reviewsRes] = await Promise.all([
                fetch(`/api/public/products/${productId}`),
                fetch(`/api/products/${productId}/reviews`),
            ]);

            if (productRes.ok && reviewsRes.ok) {
                const productData = await productRes.json();
                const reviewsData = await reviewsRes.json();
                setProduct(productData.product);
                setSeller(productData.seller);
                setReviews(reviewsData);
            }
        } catch (error) {
            console.error('Error fetching product data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        if (product?.sellerId?.toString() === userProfile?._id?.toString()) {
            return;
        }

        setSubmittingReview(true);
        try {
            const res = await fetch(`/api/products/${productId}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(newReview),
            });

            if (res.ok) {
                const review = await res.json();
                setReviews([review, ...reviews]);
                setNewReview({ rating: 5, comment: '' });
            } else {
                const data = await res.json().catch(() => null);
                console.error(
                    'Review submit failed:',
                    data?.error || 'Unknown error',
                );
            }
        } catch (error) {
            console.error('Error submitting review:', error);
        } finally {
            setSubmittingReview(false);
        }
    };

    const toggleLike = async () => {
        if (!product) return;
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        if (userProfile?.role === 'seller') return;

        try {
            const res = await fetch(`/api/products/${product._id}/like`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setProduct({ ...product, likes: data.likes });
            }
        } catch (err) {
            console.error('Error toggling like:', err);
        }
    };

    const handleShare = () => {
        if (!product || !seller) return;

        const productUrl = window.location.href;
        const shareMessage =
            `*${seller.businessName}* 🛍️\n` +
            `📍 ${seller.businessAddress || 'Official Store'}\n` +
            `${seller.phoneNumber ? `📞 Contact: ${seller.phoneNumber}\n` : ''}` +
            `--------------------------\n` +
            `✨ *${product.name}*\n` +
            `💰 Price: $${product.price}\n` +
            `🧵 Fabric: ${product.fabricType}\n` +
            `📏 Size: ${product.fabricSize || 'Standard'}\n` +
            `🎨 Patterns: ${product.pattern || 'Unique'}\n` +
            `--------------------------\n` +
            `Check it out here:\n${productUrl}`;

        const encodedMessage = encodeURIComponent(shareMessage);
        const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;

        window.open(whatsappUrl, '_blank');
    };

    const isLiked = product?.likes?.some(
        (id: any) => id.toString() === userProfile?._id?.toString(),
    );
    const isOwnProduct =
        product?.sellerId?.toString() === userProfile?._id?.toString();

    const handleLikeTryOn = async (tryOnId: string) => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        try {
            const res = await fetch(`/api/try-on/${tryOnId}/like`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setPublicTryOns((prev) =>
                    prev.map((to) =>
                        to._id === tryOnId ? { ...to, likes: data.likes } : to,
                    ),
                );
            }
        } catch (err) {
            console.error('Error liking try-on:', err);
        }
    };

    const toggleLikeReview = async (reviewId: string) => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        try {
            const res = await fetch(`/api/reviews/${reviewId}/like`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setReviews((prev) =>
                    prev.map((r) =>
                        r._id === reviewId ? { ...r, likes: data.likes } : r,
                    ),
                );
            }
        } catch (err) {
            console.error('Error liking review:', err);
        }
    };

    const handleReplyReview = async (reviewId: string) => {
        if (!replyText.trim()) return;
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        setSubmittingReply(true);
        try {
            const res = await fetch(`/api/reviews/${reviewId}/reply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ comment: replyText }),
            });
            const data = await res.json();
            if (res.ok) {
                setReviews((prev) =>
                    prev.map((r) =>
                        r._id === reviewId
                            ? { ...r, replies: [...(r.replies || []), data] }
                            : r,
                    ),
                );
                setReplyText('');
                setActiveReplyId(null);
            }
        } catch (err) {
            console.error('Error replying to review:', err);
        } finally {
            setSubmittingReply(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="relative">
                    <div className="w-16 h-16 border-2 border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-rose-500/40 border-t-transparent rounded-full animate-spin" />
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
                <div className="text-center space-y-6">
                    <div className="w-24 h-24 mx-auto rounded-full bg-white/5 flex items-center justify-center">
                        <Shirt className="w-10 h-10 text-rose-500" />
                    </div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Product Not Found
                    </h2>
                    <p className="text-gray-400 text-sm">
                        The fabric you're looking for doesn't exist or was
                        removed.
                    </p>
                    <button
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-rose-500 text-white rounded-xl font-medium hover:bg-rose-600 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    const averageRating =
        reviews.length > 0
            ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
            : 0;

    const getStockStatus = () => {
        if (product.stockQuantity > 100)
            return {
                text: 'In Stock',
                color: 'text-emerald-400',
                bg: 'bg-emerald-500/10',
            };
        if (product.stockQuantity > 0)
            return {
                text: 'Limited Stock',
                color: 'text-amber-400',
                bg: 'bg-amber-500/10',
            };
        return {
            text: 'Out of Stock',
            color: 'text-rose-400',
            bg: 'bg-rose-500/10',
        };
    };

    const stockStatus = getStockStatus();

    return (
        <div className="min-h-screen bg-black">
            <Header />

            {/* Breadcrumb */}
            <div className="max-w-7xl mx-auto px-4 pt-28 pb-6">
                <nav className="flex items-center gap-2 text-xs text-gray-500">
                    <Link
                        to="/"
                        className="hover:text-rose-400 transition-colors"
                    >
                        Home
                    </Link>
                    <ChevronRight className="w-3 h-3" />
                    <Link
                        to="/shop"
                        className="hover:text-rose-400 transition-colors"
                    >
                        Shop
                    </Link>
                    <ChevronRight className="w-3 h-3" />
                    <Link
                        to={`/category/${product.category}`}
                        className="hover:text-rose-400 transition-colors"
                    >
                        {product.category}
                    </Link>
                    <ChevronRight className="w-3 h-3" />
                    <span className="text-gray-400 truncate max-w-[200px]">
                        {product.name}
                    </span>
                </nav>
            </div>

            <main className="max-w-7xl mx-auto px-4 py-6 pb-16">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
                    {/* Left Column - Image Gallery */}
                    <div className="space-y-4">
                        {/* Main Image */}
                        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-900/50 border border-gray-800 group">
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={selectedImage}
                                    initial={{ opacity: 0, scale: 1.02 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    src={
                                        product.images[selectedImage] ||
                                        'https://picsum.photos/seed/fabric/800/800'
                                    }
                                    className="w-full h-full object-cover"
                                    alt={product.name}
                                />
                            </AnimatePresence>

                            {/* Navigation Arrows */}
                            {product.images.length > 1 && (
                                <>
                                    <button
                                        onClick={() =>
                                            setSelectedImage((prev) =>
                                                prev > 0
                                                    ? prev - 1
                                                    : product.images.length - 1,
                                            )
                                        }
                                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:border-rose-500"
                                    >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() =>
                                            setSelectedImage((prev) =>
                                                prev < product.images.length - 1
                                                    ? prev + 1
                                                    : 0,
                                            )
                                        }
                                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:border-rose-500"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </>
                            )}

                            {/* Badges */}
                            <div className="absolute top-4 left-4 flex gap-2">
                                <span className="px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-lg text-rose-400 text-[10px] font-bold uppercase tracking-wider border border-rose-500/20">
                                    {product.fabricType}
                                </span>
                                {product.stockQuantity > 0 &&
                                    product.stockQuantity <= 50 && (
                                        <span className="px-3 py-1.5 bg-amber-500/20 backdrop-blur-sm rounded-lg text-amber-400 text-[10px] font-bold uppercase tracking-wider border border-amber-500/20">
                                            Almost Gone
                                        </span>
                                    )}
                            </div>

                            {/* Wishlist Button */}
                            <button
                                onClick={toggleLike}
                                className={cn(
                                    'absolute top-4 right-4 w-10 h-10 rounded-full backdrop-blur-sm flex items-center justify-center transition-all border',
                                    isLiked
                                        ? 'bg-rose-500 border-rose-500 shadow-lg shadow-rose-500/25'
                                        : 'bg-black/50 border-white/10 hover:bg-rose-500/20 hover:border-rose-500/50',
                                )}
                            >
                                <Heart
                                    className={cn(
                                        'w-5 h-5',
                                        isLiked && 'fill-white',
                                    )}
                                />
                            </button>
                        </div>

                        {/* Thumbnails */}
                        {product.images.length > 1 && (
                            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                                {product.images.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={cn(
                                            'flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden transition-all duration-200 border-2',
                                            selectedImage === idx
                                                ? 'border-rose-500 shadow-lg shadow-rose-500/20'
                                                : 'border-gray-800 hover:border-gray-600',
                                        )}
                                    >
                                        <img
                                            src={
                                                img ||
                                                'https://picsum.photos/seed/fabric/200/200'
                                            }
                                            alt={`Thumb ${idx}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right Column - Product Info */}
                    <div className="space-y-8">
                        {/* Title & Rating */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-4 flex-wrap">
                                <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={cn(
                                                'w-4 h-4',
                                                i < Math.floor(averageRating)
                                                    ? 'fill-amber-400 text-amber-400'
                                                    : 'text-gray-600',
                                            )}
                                        />
                                    ))}
                                </div>
                                <span className="text-sm text-gray-400">
                                    {averageRating.toFixed(1)} ·{' '}
                                    {reviews.length} Reviews
                                </span>
                                <span
                                    className={cn(
                                        'text-xs px-2 py-0.5 rounded-full border',
                                        stockStatus.bg,
                                        stockStatus.color,
                                        'border-current/20',
                                    )}
                                >
                                    {stockStatus.text}
                                </span>
                            </div>

                            <h1 className="text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
                                {product.name}
                            </h1>

                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-bold text-rose-400">
                                    ${product.price}
                                </span>
                                <span className="text-gray-500 text-sm">
                                    per meter
                                </span>
                            </div>
                        </div>

                        {/* Key Specs Grid */}
                        <div className="grid grid-cols-4 gap-3 py-4 border-y border-gray-800">
                            <div className="text-center">
                                <Shirt className="w-5 h-5 text-rose-400 mx-auto mb-2" />
                                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                                    Fabric
                                </p>
                                <p className="text-xs text-white font-medium mt-0.5">
                                    {product.fabricType}
                                </p>
                            </div>
                            <div className="text-center">
                                <Ruler className="w-5 h-5 text-rose-400 mx-auto mb-2" />
                                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                                    Size
                                </p>
                                <p className="text-xs text-white font-medium mt-0.5">
                                    {product.fabricSize || 'Std'}
                                </p>
                            </div>
                            <div className="text-center">
                                <Scale className="w-5 h-5 text-rose-400 mx-auto mb-2" />
                                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                                    Weight
                                </p>
                                <p className="text-xs text-white font-medium mt-0.5">
                                    {product.weightCategory || 'Medium'}
                                </p>
                            </div>
                            <div className="text-center">
                                <Droplets className="w-5 h-5 text-rose-400 mx-auto mb-2" />
                                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                                    Stretch
                                </p>
                                <p className="text-xs text-white font-medium mt-0.5">
                                    {product.stretchability || 'None'}
                                </p>
                            </div>
                        </div>

                        {/* Color Options */}
                        {product.colors && product.colors.length > 0 && (
                            <div className="space-y-3">
                                <p className="text-sm text-gray-400 font-medium">
                                    Available Colors
                                </p>
                                <div className="flex flex-wrap gap-3">
                                    {product.colors.map((color) => (
                                        <div
                                            key={color}
                                            className="flex flex-col items-center gap-1.5 group"
                                        >
                                            <div
                                                className="w-10 h-10 rounded-full border-2 border-gray-700 shadow-sm transition-all group-hover:scale-110 group-hover:border-rose-500 cursor-pointer"
                                                style={{
                                                    backgroundColor: color,
                                                }}
                                            />
                                            <span className="text-[9px] text-gray-500 uppercase tracking-wider">
                                                {color}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Quantity Selector & Add to Cart */}
                        <div className="space-y-4 pt-4">
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setIsTryOnModalOpen(true)}
                                    className="flex-1 py-3.5 bg-rose-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                                >
                                    <Sparkles className="w-5 h-5" />
                                    Try On Virtually
                                </button>
                            </div>
                        </div>

                        {/* Seller Info Card */}
                        {seller && (
                            <div className="bg-gray-900/50 rounded-2xl border border-gray-800 p-5 mt-6">
                                <div className="flex items-center gap-4">
                                    <img
                                        src={
                                            seller.profileImage ||
                                            'https://picsum.photos/seed/shop/100/100'
                                        }
                                        alt={seller.businessName}
                                        className="w-14 h-14 rounded-xl object-cover"
                                    />
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <h4 className="text-white font-bold">
                                                {seller.businessName}
                                            </h4>
                                            <CheckCircle2 className="w-4 h-4 text-rose-400" />
                                        </div>
                                        <p className="text-gray-500 text-xs flex items-center gap-1 mt-0.5">
                                            <MapPin className="w-3 h-3" />
                                            {seller.businessAddress ||
                                                'Official Store'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() =>
                                            navigate(`/shop/${seller._id}`)
                                        }
                                        className="px-4 py-2 bg-gray-800 rounded-lg text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                                    >
                                        View Shop
                                    </button>
                                </div>

                                <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-gray-800">
                                    <div className="text-center">
                                        <Truck className="w-4 h-4 text-rose-400 mx-auto mb-1.5" />
                                        <p className="text-[10px] text-gray-500 uppercase">
                                            Shipping
                                        </p>
                                        <p className="text-[11px] text-white font-medium">
                                            Free over $50
                                        </p>
                                    </div>
                                    <div className="text-center">
                                        <RotateCcw className="w-4 h-4 text-rose-400 mx-auto mb-1.5" />
                                        <p className="text-[10px] text-gray-500 uppercase">
                                            Returns
                                        </p>
                                        <p className="text-[11px] text-white font-medium">
                                            30 days
                                        </p>
                                    </div>
                                    <div className="text-center">
                                        <Clock className="w-4 h-4 text-rose-400 mx-auto mb-1.5" />
                                        <p className="text-[10px] text-gray-500 uppercase">
                                            Delivery
                                        </p>
                                        <p className="text-[11px] text-white font-medium">
                                            3-5 days
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tabs - Description & Specs */}
                        <div className="pt-4">
                            <div className="flex border-b border-gray-800">
                                <button
                                    onClick={() => setActiveTab('description')}
                                    className={cn(
                                        'pb-3 px-5 text-sm font-medium transition-all relative',
                                        activeTab === 'description'
                                            ? 'text-white'
                                            : 'text-gray-500 hover:text-gray-300',
                                    )}
                                >
                                    Description
                                    {activeTab === 'description' && (
                                        <motion.div
                                            layoutId="tab-active"
                                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-500"
                                        />
                                    )}
                                </button>
                                <button
                                    onClick={() =>
                                        setActiveTab('specifications')
                                    }
                                    className={cn(
                                        'pb-3 px-5 text-sm font-medium transition-all relative',
                                        activeTab === 'specifications'
                                            ? 'text-white'
                                            : 'text-gray-500 hover:text-gray-300',
                                    )}
                                >
                                    Specifications
                                    {activeTab === 'specifications' && (
                                        <motion.div
                                            layoutId="tab-active"
                                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-500"
                                        />
                                    )}
                                </button>
                            </div>

                            <div className="pt-6 min-h-[180px]">
                                {activeTab === 'description' ? (
                                    <div className="space-y-5">
                                        <p className="text-gray-300 leading-relaxed">
                                            {product.description}
                                        </p>
                                        <div>
                                            <h4 className="text-[10px] font-bold text-rose-400 uppercase tracking-[2px] mb-3">
                                                Perfect For
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {product.suitableFor?.map(
                                                    (item) => (
                                                        <span
                                                            key={item}
                                                            className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-[10px] font-medium uppercase tracking-wider"
                                                        >
                                                            {item}
                                                        </span>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-y-5 gap-x-8 text-sm">
                                        <div>
                                            <span className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">
                                                Pattern
                                            </span>
                                            <span className="text-white font-medium">
                                                {product.pattern || 'Solid'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">
                                                Weight Category
                                            </span>
                                            <span className="text-white font-medium">
                                                {product.weightCategory ||
                                                    'Medium'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">
                                                Stretchability
                                            </span>
                                            <span className="text-white font-medium">
                                                {product.stretchability ||
                                                    'Non-stretch'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">
                                                Thickness
                                            </span>
                                            <span className="text-white font-medium">
                                                {product.thickness || 'Medium'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">
                                                Transparency
                                            </span>
                                            <span className="text-white font-medium">
                                                {product.transparency ||
                                                    'Opaque'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">
                                                Season
                                            </span>
                                            <span className="text-white font-medium">
                                                {product.season || 'All Season'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">
                                                Gender
                                            </span>
                                            <span className="text-white font-medium">
                                                {product.gender || 'Unisex'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500 text-[10px] uppercase tracking-wider block mb-1">
                                                Category
                                            </span>
                                            <span className="text-white font-medium">
                                                {product.category}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Community Showroom Section */}
                {publicTryOns.length > 0 && (
                    <section className="mt-20">
                        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                            <div>
                                <h3 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                                    <Sparkles className="w-6 h-6 text-rose-400" />
                                    Community Showroom
                                </h3>
                                <p className="text-gray-500 text-sm mt-1">
                                    See how others are styling this{' '}
                                    {product.fabricType} fabric
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="px-3 py-1.5 bg-gray-900 rounded-full text-[10px] font-bold text-rose-400 border border-rose-500/20">
                                    {publicTryOns.length} Looks
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-6 overflow-x-auto pb-6 no-scrollbar -mx-2 px-2">
                            {publicTryOns.map((tryOn, idx) => (
                                <motion.div
                                    key={tryOn._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    viewport={{ once: true }}
                                    className="flex-shrink-0 w-64 group"
                                >
                                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 group-hover:border-rose-500/50 transition-all duration-300">
                                        <img
                                            src={
                                                tryOn.resultImage ||
                                                'https://picsum.photos/seed/tryon/400/600'
                                            }
                                            alt="Community try-on"
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />

                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                                            <div className="flex items-center gap-2 mb-3">
                                                <img
                                                    src={
                                                        tryOn.userId
                                                            ?.profileImage ||
                                                        `https://picsum.photos/seed/${tryOn.userId?._id}/40/40`
                                                    }
                                                    alt="User"
                                                    className="w-7 h-7 rounded-full object-cover border border-white/20"
                                                />
                                                <span className="text-[10px] font-medium text-white truncate max-w-[100px]">
                                                    {tryOn.userId?.fullName ||
                                                        'Designer'}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="px-2 py-1 bg-white/10 backdrop-blur-sm rounded-md text-[8px] font-bold uppercase text-white/80">
                                                    {tryOn.clothingType}
                                                </span>
                                                <button
                                                    onClick={() =>
                                                        handleLikeTryOn(
                                                            tryOn._id,
                                                        )
                                                    }
                                                    className={cn(
                                                        'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium transition-all',
                                                        tryOn.likes?.includes(
                                                            userProfile?._id,
                                                        )
                                                            ? 'bg-rose-500 text-white'
                                                            : 'bg-black/50 backdrop-blur-sm text-gray-300 hover:bg-rose-500/30',
                                                    )}
                                                >
                                                    <Heart
                                                        className={cn(
                                                            'w-3 h-3',
                                                            tryOn.likes?.includes(
                                                                userProfile?._id,
                                                            ) && 'fill-white',
                                                        )}
                                                    />
                                                    {tryOn.likes?.length || 0}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Reviews Section */}
                <section className="mt-20">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                        <div>
                            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                                <MessageSquare className="w-6 h-6 text-rose-400" />
                                Customer Reviews
                            </h3>
                            <p className="text-gray-500 text-sm mt-1">
                                What our community thinks about this fabric
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <div className="text-3xl font-bold text-rose-400">
                                    {averageRating.toFixed(1)}
                                </div>
                                <div className="flex items-center gap-0.5 mt-0.5">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={cn(
                                                'w-3 h-3',
                                                i < Math.floor(averageRating)
                                                    ? 'fill-amber-400 text-amber-400'
                                                    : 'text-gray-600',
                                            )}
                                        />
                                    ))}
                                </div>
                                <div className="text-[10px] text-gray-500 mt-0.5">
                                    Based on {reviews.length} reviews
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Write Review Form */}
                        <div className="lg:col-span-1">
                            <div className="sticky top-24">
                                {!isOwnProduct ? (
                                    <form
                                        onSubmit={handleSubmitReview}
                                        className="bg-gray-900/50 rounded-2xl border border-gray-800 p-6 space-y-5"
                                    >
                                        <h4 className="text-white font-semibold">
                                            Share Your Experience
                                        </h4>

                                        <div className="space-y-3">
                                            <label className="text-gray-400 text-xs uppercase font-medium tracking-wider block">
                                                Rating
                                            </label>
                                            <div className="flex gap-1.5">
                                                {[1, 2, 3, 4, 5].map((val) => (
                                                    <button
                                                        key={val}
                                                        type="button"
                                                        onClick={() =>
                                                            setNewReview({
                                                                ...newReview,
                                                                rating: val,
                                                            })
                                                        }
                                                        className={cn(
                                                            'p-2 rounded-lg transition-all',
                                                            newReview.rating >=
                                                                val
                                                                ? 'bg-rose-500/20 text-rose-400'
                                                                : 'bg-gray-800 text-gray-500 hover:bg-gray-700',
                                                        )}
                                                    >
                                                        <Star
                                                            className={cn(
                                                                'w-5 h-5',
                                                                newReview.rating >=
                                                                    val &&
                                                                    'fill-rose-400',
                                                            )}
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-gray-400 text-xs uppercase font-medium tracking-wider block">
                                                Your Review
                                            </label>
                                            <textarea
                                                required
                                                value={newReview.comment}
                                                onChange={(e) =>
                                                    setNewReview({
                                                        ...newReview,
                                                        comment: e.target.value,
                                                    })
                                                }
                                                className="w-full h-28 bg-gray-800/50 border border-gray-700 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-rose-500/50 focus:ring-1 focus:ring-rose-500/50 resize-none transition-all"
                                                placeholder="Tell us about your experience with this fabric..."
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={submittingReview}
                                            className="w-full py-3 bg-rose-500 text-white font-medium rounded-xl flex items-center justify-center gap-2 hover:bg-rose-600 transition-colors disabled:opacity-50"
                                        >
                                            {submittingReview ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                'Submit Review'
                                            )}
                                        </button>
                                    </form>
                                ) : (
                                    <div className="bg-gray-900/50 rounded-2xl border border-gray-800 p-8 text-center">
                                        <div className="w-12 h-12 mx-auto rounded-full bg-gray-800 flex items-center justify-center mb-4">
                                            <ShieldCheck className="w-6 h-6 text-gray-600" />
                                        </div>
                                        <p className="text-gray-400 text-sm">
                                            You cannot review your own product
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Reviews List */}
                        <div className="lg:col-span-2 space-y-5">
                            {reviews.length === 0 ? (
                                <div className="bg-gray-900/30 rounded-2xl border border-gray-800 p-12 text-center">
                                    <MessageSquare className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                                    <p className="text-gray-500">
                                        No reviews yet. Be the first to share
                                        your thoughts!
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {reviews
                                        .slice(0, visibleReviews)
                                        .map((review) => (
                                            <div
                                                key={review._id}
                                                className="bg-gray-900/30 rounded-2xl border border-gray-800 p-6 transition-all hover:border-gray-700"
                                            >
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex gap-3">
                                                        <img
                                                            src={
                                                                review.userImage ||
                                                                'https://picsum.photos/seed/user/100/100'
                                                            }
                                                            alt={
                                                                review.userName
                                                            }
                                                            className="w-10 h-10 rounded-full object-cover"
                                                        />
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <h5 className="text-white font-medium text-sm">
                                                                    {
                                                                        review.userName
                                                                    }
                                                                </h5>
                                                                <span className="text-[10px] text-gray-500">
                                                                    {new Date(
                                                                        review.createdAt,
                                                                    ).toLocaleDateString()}
                                                                </span>
                                                            </div>
                                                            <div className="flex gap-0.5 mt-1">
                                                                {[
                                                                    ...Array(5),
                                                                ].map(
                                                                    (_, i) => (
                                                                        <Star
                                                                            key={
                                                                                i
                                                                            }
                                                                            className={cn(
                                                                                'w-3 h-3',
                                                                                i <
                                                                                    review.rating
                                                                                    ? 'fill-amber-400 text-amber-400'
                                                                                    : 'text-gray-600',
                                                                            )}
                                                                        />
                                                                    ),
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <p className="text-gray-300 text-sm leading-relaxed italic mb-4">
                                                    “{review.comment}”
                                                </p>

                                                <div className="flex items-center gap-4 pt-3 border-t border-gray-800">
                                                    <button
                                                        onClick={() =>
                                                            toggleLikeReview(
                                                                review._id,
                                                            )
                                                        }
                                                        className={cn(
                                                            'flex items-center gap-1.5 text-xs transition-colors',
                                                            review.likes?.some(
                                                                (id) =>
                                                                    id.toString() ===
                                                                    userProfile?._id?.toString(),
                                                            )
                                                                ? 'text-rose-400'
                                                                : 'text-gray-500 hover:text-white',
                                                        )}
                                                    >
                                                        <ThumbsUp className="w-3.5 h-3.5" />
                                                        Helpful (
                                                        {review.likes?.length ||
                                                            0}
                                                        )
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            setActiveReplyId(
                                                                activeReplyId ===
                                                                    review._id
                                                                    ? null
                                                                    : review._id,
                                                            )
                                                        }
                                                        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors"
                                                    >
                                                        <MessageSquare className="w-3.5 h-3.5" />
                                                        Reply (
                                                        {review.replies
                                                            ?.length || 0}
                                                        )
                                                    </button>
                                                </div>

                                                {/* Replies */}
                                                {review.replies &&
                                                    review.replies.length >
                                                        0 && (
                                                        <div className="mt-4 ml-4 pl-4 border-l border-gray-800 space-y-3">
                                                            {review.replies.map(
                                                                (reply) => (
                                                                    <div
                                                                        key={
                                                                            reply._id
                                                                        }
                                                                        className="flex gap-3"
                                                                    >
                                                                        <img
                                                                            src={
                                                                                reply.userImage ||
                                                                                'https://picsum.photos/seed/user/30/30'
                                                                            }
                                                                            alt={
                                                                                reply.userName
                                                                            }
                                                                            className="w-6 h-6 rounded-full object-cover"
                                                                        />
                                                                        <div className="flex-1">
                                                                            <div className="flex items-center gap-2 mb-0.5">
                                                                                <span className="text-white text-xs font-medium">
                                                                                    {
                                                                                        reply.userName
                                                                                    }
                                                                                </span>
                                                                                <span className="text-[9px] text-gray-500">
                                                                                    {new Date(
                                                                                        reply.createdAt,
                                                                                    ).toLocaleDateString()}
                                                                                </span>
                                                                            </div>
                                                                            <p className="text-gray-400 text-xs">
                                                                                {
                                                                                    reply.comment
                                                                                }
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    )}

                                                {/* Reply Input */}
                                                {activeReplyId ===
                                                    review._id && (
                                                    <div className="mt-4 ml-4 flex gap-3">
                                                        <div className="flex-1 relative">
                                                            <input
                                                                autoFocus
                                                                type="text"
                                                                placeholder="Write a reply..."
                                                                value={
                                                                    replyText
                                                                }
                                                                onChange={(e) =>
                                                                    setReplyText(
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                                onKeyDown={(
                                                                    e,
                                                                ) =>
                                                                    e.key ===
                                                                        'Enter' &&
                                                                    handleReplyReview(
                                                                        review._id,
                                                                    )
                                                                }
                                                                className="w-full bg-gray-800/50 border border-gray-700 rounded-xl py-2.5 pl-4 pr-10 text-sm text-white focus:outline-none focus:border-rose-500/50 transition-all"
                                                            />
                                                            <button
                                                                disabled={
                                                                    submittingReply ||
                                                                    !replyText.trim()
                                                                }
                                                                onClick={() =>
                                                                    handleReplyReview(
                                                                        review._id,
                                                                    )
                                                                }
                                                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors disabled:opacity-20"
                                                            >
                                                                {submittingReply ? (
                                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                                ) : (
                                                                    <Send className="w-3.5 h-3.5" />
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}

                                    {reviews.length > visibleReviews && (
                                        <button
                                            onClick={() =>
                                                setVisibleReviews(
                                                    (prev) => prev + 5,
                                                )
                                            }
                                            className="w-full py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-gray-400 text-sm font-medium hover:bg-gray-800/50 hover:text-white transition-all"
                                        >
                                            Load More Reviews (
                                            {reviews.length - visibleReviews}{' '}
                                            remaining)
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />

            {product && (
                <TryOnModal
                    isOpen={isTryOnModalOpen}
                    onClose={() => setIsTryOnModalOpen(false)}
                    product={product}
                    user={userProfile}
                    onSuccess={() => {
                        fetchProductData();
                        fetchPublicTryOns();
                    }}
                />
            )}
        </div>
    );
};

export default ProductDetailsPage;
