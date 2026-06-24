import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
    ArrowLeft,
    MapPin,
    Layers,
    Star,
    MessageCircle,
    Calendar,
    Scissors,
    CheckCircle2,
    Building,
    Info,
    Clock,
    ChevronRight,
    UserPlus,
    Truck,
    Zap,
    ShoppingBag,
    X,
    Send,
    ThumbsUp,
    Award,
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { cn } from '../lib/utils';

interface Review {
    _id?: string;
    userName: string;
    rating: number;
    comment: string;
    date: string;
}

interface Tailor {
    _id: string;
    fullName: string;
    profileImage: string;
    city: string;
    state?: string;
    fullAddress?: string;
    specialization: string[];
    experience: number;
    pricing: { category: string; price: number }[];
    portfolio: { image: string; description: string; category?: string }[];
    bio: string;
    serviceNotes: string;
    availability: {
        workingDays: string[];
        workingHours: { start: string; end: string };
    };
    serviceOptions?: {
        homePickup: boolean;
        deliverySupport: boolean;
        acceptsUrgent: boolean;
    };
    reviews: Review[];
    connectedShops: any[];
}

export default function TailorProfilePage() {
    const { tailorId } = useParams();
    const [tailor, setTailor] = useState<Tailor | null>(null);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [visibleReviews, setVisibleReviews] = useState(3);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchTailorDetails();
        fetchCurrentUser();
    }, [tailorId]);

    const fetchTailorDetails = async () => {
        try {
            const res = await fetch(`/api/tailors/${tailorId}`);
            if (!res.ok) throw new Error('Tailor not found');
            const data = await res.json();
            setTailor(data);
        } catch (err) {
            console.error(err);
            navigate('/tailors');
        } finally {
            if (!currentUser) setLoading(false);
        }
    };

    const fetchCurrentUser = async () => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            setLoading(false);
            return;
        }
        try {
            const res = await fetch('/api/user/profile', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setCurrentUser(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleReviewSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        if (currentUser?._id?.toString() === tailorId?.toString()) {
            return;
        }

        setIsSubmittingReview(true);
        try {
            const res = await fetch(`/api/tailors/${tailorId}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(reviewForm),
            });
            if (res.ok) {
                const data = await res.json();
                if (tailor) {
                    setTailor({ ...tailor, reviews: data.reviews });
                }
                setSuccessMessage(
                    'Review submitted! Thank you for your feedback.',
                );
                setTimeout(() => {
                    setShowReviewModal(false);
                    setSuccessMessage('');
                    setReviewForm({ rating: 5, comment: '' });
                }, 2000);
            } else {
                const data = await res.json().catch(() => null);
                console.error(
                    'Error submitting review:',
                    data?.error || 'Unknown error',
                );
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmittingReview(false);
        }
    };

    const handleConnectTailor = async () => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        if (currentUser?.role !== 'user') return;

        setIsConnecting(true);
        try {
            const res = await fetch(`/api/tailors/${tailorId}/connect`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                const data = await res.json();
                setCurrentUser((prev: any) => ({
                    ...prev,
                    connectedTailors: data.connectedTailors || [],
                }));
            }
        } catch (err) {
            console.error('Connect tailor error:', err);
        } finally {
            setIsConnecting(false);
        }
    };

    if (loading)
        return (
            <div className="min-h-screen bg-main-bg flex flex-col items-center justify-center gap-6">
                <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                <span className="text-text-secondary uppercase tracking-[5px] font-bold text-xs">
                    Compiling Profile...
                </span>
            </div>
        );

    if (!tailor) return null;

    const averageRating =
        tailor.reviews.length > 0
            ? (
                  tailor.reviews.reduce((acc, r) => acc + r.rating, 0) /
                  tailor.reviews.length
              ).toFixed(1)
            : 'New';

    const startingPrice =
        tailor.pricing && tailor.pricing.length > 0
            ? Math.min(...tailor.pricing.map((p) => p.price))
            : 0;
    const isOwnTailorProfile =
        currentUser?._id?.toString() === tailorId?.toString();
    const isConnectedToTailor =
        currentUser?.connectedTailors?.some((tailorRef: any) => {
            const id =
                typeof tailorRef === 'string' ? tailorRef : tailorRef?._id;
            return id?.toString() === tailorId?.toString();
        }) || false;

    return (
        <div className="min-h-screen bg-main-bg">
            <Header />

            {/* Brand Identity Cover */}
            <div className="h-64 md:h-80 w-full bg-premium-gradient relative overflow-hidden">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/fabric-of-the-nation.png')] pointer-events-none" />
            </div>

            <main className="-mt-32 pb-20 px-6 md:px-12 lg:px-24 relative z-10">
                <div className="max-w-6xl mx-auto">
                    {/* Back Button */}
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-text-secondary hover:text-accent transition-all text-[10px] font-bold uppercase tracking-widest mb-10 group bg-white px-6 py-2 rounded-full border border-border-subtle shadow-sm"
                    >
                        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                        Back to Artisan Discovery
                    </button>

                    {/* Profile Header Block */}
                    <div className="grid lg:grid-cols-3 gap-12 mb-20 bg-card-bg rounded-[2rem] p-8 md:p-14 card-shadow">
                        <div className="lg:col-span-1">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="aspect-[4/5] rounded-[2rem] overflow-hidden card-shadow relative group"
                            >
                                <img
                                    src={
                                        tailor.profileImage ||
                                        `https://picsum.photos/seed/${tailor._id}/600/800`
                                    }
                                    alt={tailor.fullName}
                                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                                />
                                <div className="absolute top-6 right-6 bg-accent border border-white/20 px-5 py-2 rounded-xl text-white text-[10px] font-bold uppercase tracking-widest shadow-xl flex items-center gap-2">
                                    <Award className="w-3.5 h-3.5" /> Elite
                                    Artisan
                                </div>
                            </motion.div>
                        </div>

                        <div className="lg:col-span-2 flex flex-col justify-center">
                            <div className="flex flex-wrap items-center gap-4 mb-6">
                                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-text-primary tracking-tight leading-tight">
                                    {tailor.fullName}
                                </h1>
                                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-[10px] font-bold uppercase tracking-widest">
                                    <CheckCircle2 className="w-3.5 h-3.5" />{' '}
                                    Authenticated
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2 mb-8">
                                {tailor.specialization.map((spec, i) => (
                                    <span
                                        key={i}
                                        className="px-5 py-1.5 bg-section-bg rounded-lg text-[11px] font-semibold text-text-secondary uppercase tracking-widest"
                                    >
                                        {spec}
                                    </span>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8 border-y border-border-subtle mb-10">
                                <Stat
                                    icon={Layers}
                                    label="Mastery"
                                    value={`${tailor.experience}Y Exp`}
                                />
                                <Stat
                                    icon={MapPin}
                                    label="Base"
                                    value={tailor.city}
                                />
                                <Stat
                                    icon={UserPlus}
                                    label="Network"
                                    value={`${tailor.connectedShops?.length || 0} People`}
                                />
                                <div className="space-y-1">
                                    <p className="text-[10px] font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-2">
                                        <Star className="w-4 h-4 text-accent" />{' '}
                                        Rating
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-text-primary font-bold text-xl">
                                            {averageRating}
                                        </span>
                                        <span className="text-text-muted text-[11px] font-medium uppercase">
                                            ({tailor.reviews.length} Reviews)
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-5">
                                {(!currentUser ||
                                    currentUser.role === 'user') && (
                                    <button
                                        onClick={handleConnectTailor}
                                        disabled={isConnecting}
                                        className={cn(
                                            'flex-1 sm:flex-none px-12 py-5 rounded-full text-[13px] font-bold uppercase tracking-wider card-shadow transition-all flex items-center justify-center gap-4 disabled:opacity-60',
                                            isConnectedToTailor
                                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                                : 'bg-accent text-white hover:bg-accent-hover hover:-translate-y-0.5',
                                        )}
                                    >
                                        <UserPlus className="w-5 h-5" />
                                        {isConnecting
                                            ? 'Connecting...'
                                            : isConnectedToTailor
                                              ? 'Connected'
                                              : 'Connect Now'}
                                    </button>
                                )}
                                <button className="flex-1 sm:flex-none px-12 py-5 bg-btn-inactive text-text-primary rounded-full text-[13px] font-bold uppercase tracking-wider transition-all hover:bg-border-subtle flex items-center justify-center gap-4 group">
                                    <MessageCircle className="w-5 h-5" />{' '}
                                    Message
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Scrolling Content Sections */}
                    <div className="space-y-32">
                        {/* About Section */}
                        <section className="scroll-mt-32" id="about">
                            <SectionHeader
                                title="The Art of Perfection"
                                subtitle="EXPERT PROFILE & SPECIALIZATION"
                            />
                            <div className="grid md:grid-cols-2 gap-12 bg-section-bg p-10 md:p-16 rounded-[2.5rem]">
                                <div className="space-y-6">
                                    <h3 className="text-xl font-bold text-text-primary uppercase tracking-tight flex items-center gap-3">
                                        <Info className="w-5 h-5 text-accent" />{' '}
                                        Professional Bio
                                    </h3>
                                    <p className="text-text-secondary text-lg leading-relaxed">
                                        {tailor.bio ||
                                            'Crafting excellence through precision and passion. We define contemporary style with deep artisanal roots, ensuring every stitch tells a story of perfection and durability.'}
                                    </p>
                                </div>
                                <div className="flex flex-col justify-center gap-8 border-l border-border-subtle pl-12 hidden md:flex">
                                    <div className="space-y-4">
                                        <p className="text-[11px] font-bold text-accent uppercase tracking-widest">
                                            Guaranteed Craftsmanship
                                        </p>
                                        <h4 className="text-3xl font-bold text-text-primary tracking-tight leading-tight">
                                            Focusing on details that matter{' '}
                                            <span className="text-accent">
                                                to you
                                            </span>
                                            .
                                        </h4>
                                        <p className="text-text-secondary text-sm leading-relaxed max-w-sm">
                                            Our workshop uses only
                                            high-integrity materials and
                                            time-honored techniques perfected
                                            over years of dedicated practice.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Portfolio Section */}
                        <section className="scroll-mt-32" id="portfolio">
                            <SectionHeader
                                title="Showcase Gallery"
                                subtitle="ARTISANAL PORTFOLIO & PREVIOUS WORK"
                            />

                            {tailor.portfolio && tailor.portfolio.length > 0 ? (
                                <div className="relative group/gallery">
                                    {tailor.portfolio.length > 3 ? (
                                        <div className="overflow-x-auto pb-8 -mx-6 px-6 no-scrollbar">
                                            <div className="flex gap-8 min-w-[max-content]">
                                                {tailor.portfolio.map(
                                                    (item, i) => (
                                                        <PortfolioItem
                                                            key={i}
                                                            item={item}
                                                            i={i}
                                                            onClick={() =>
                                                                setSelectedImage(
                                                                    item.image,
                                                                )
                                                            }
                                                            className="w-[320px] shrink-0"
                                                        />
                                                    ),
                                                )}
                                            </div>
                                            <div className="mt-8 flex justify-center gap-2">
                                                <div className="flex items-center gap-2 px-6 py-2.5 bg-card-bg rounded-full card-shadow border border-border-subtle">
                                                    <ChevronRight className="w-4 h-4 text-accent animate-pulse" />
                                                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">
                                                        Swipe to Explore
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                            {tailor.portfolio.map((item, i) => (
                                                <PortfolioItem
                                                    key={i}
                                                    item={item}
                                                    i={i}
                                                    onClick={() =>
                                                        setSelectedImage(
                                                            item.image,
                                                        )
                                                    }
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="py-32 text-center bg-card-bg rounded-[2rem] card-shadow">
                                    <Building className="w-16 h-16 text-text-muted mx-auto mb-6" />
                                    <p className="text-text-secondary uppercase font-bold tracking-widest text-xs">
                                        Portfolio is being curated
                                    </p>
                                </div>
                            )}
                        </section>

                        {/* Pricing Section */}
                        <section className="scroll-mt-32" id="pricing">
                            <SectionHeader
                                title="Service Menu"
                                subtitle="TRANSPARENT PRICING & CATEGORIES"
                            />
                            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
                                {tailor.pricing && tailor.pricing.length > 0 ? (
                                    tailor.pricing.map((item, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center justify-between p-10 bg-card-bg card-shadow rounded-[1.5rem] border border-transparent hover:border-accent/10 transition-all"
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className="w-10 h-10 rounded-xl bg-accent/5 flex items-center justify-center text-accent">
                                                    <Scissors className="w-5 h-5" />
                                                </div>
                                                <span className="text-text-primary font-bold uppercase tracking-wider text-sm">
                                                    {item.category}
                                                </span>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-1">
                                                    Starts at
                                                </span>
                                                <span className="text-2xl font-bold text-text-primary">
                                                    ₹{item.price}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full py-20 text-center bg-card-bg rounded-[2rem] card-shadow">
                                        <p className="text-text-secondary uppercase font-bold tracking-widest text-[10px]">
                                            Pricing available upon consultation
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Availability Section */}
                        <section className="scroll-mt-32" id="availability">
                            <SectionHeader
                                title="Logistics & Access"
                                subtitle="WORKING HOURS & SMART SERVICES"
                            />
                            <div className="grid lg:grid-cols-2 gap-12 bg-section-bg p-10 md:p-16 rounded-[2.5rem]">
                                <div className="bg-card-bg card-shadow rounded-[2rem] p-10 space-y-8">
                                    <div className="space-y-4">
                                        <h3 className="text-xs font-bold uppercase tracking-[4px] text-accent flex items-center gap-3">
                                            <Clock className="w-5 h-5" />{' '}
                                            Workshop Schedule
                                        </h3>
                                        <div className="flex justify-between items-center bg-main-bg p-6 rounded-xl">
                                            <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest">
                                                Active Processing
                                            </span>
                                            <span className="text-text-primary font-bold tracking-wider">
                                                {
                                                    tailor.availability
                                                        ?.workingHours?.start
                                                }{' '}
                                                —{' '}
                                                {
                                                    tailor.availability
                                                        ?.workingHours?.end
                                                }
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            {tailor.availability?.workingDays?.map(
                                                (day) => (
                                                    <span
                                                        key={day}
                                                        className="px-5 py-2 bg-accent/10 rounded-lg text-[11px] font-bold text-accent uppercase tracking-wider"
                                                    >
                                                        {day}
                                                    </span>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <h3 className="text-xs font-bold uppercase tracking-[4px] text-accent flex items-center gap-3 pl-4">
                                        <Zap className="w-5 h-5" /> Extended
                                        Services
                                    </h3>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <ServiceBadge
                                            icon={Truck}
                                            label="Home Pickup"
                                            active={
                                                tailor.serviceOptions
                                                    ?.homePickup || true
                                            }
                                        />
                                        <ServiceBadge
                                            icon={ShoppingBag}
                                            label="Doorstep Delivery"
                                            active={
                                                tailor.serviceOptions
                                                    ?.deliverySupport || true
                                            }
                                        />
                                        <ServiceBadge
                                            icon={Zap}
                                            label="Urgent Support"
                                            active={
                                                tailor.serviceOptions
                                                    ?.acceptsUrgent || true
                                            }
                                        />
                                        <ServiceBadge
                                            icon={Calendar}
                                            label="Priority Booking"
                                            active={true}
                                        />
                                    </div>
                                    <div className="p-8 bg-card-bg/50 border border-border-subtle rounded-2xl italic">
                                        <p className="text-text-secondary text-sm leading-relaxed">
                                            <Info className="w-4 h-4 inline-block mr-2 text-accent" />
                                            {tailor.serviceNotes ||
                                                'Standard turnaround time is 7-10 working days. We ensure multi-level quality checks before every delivery.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Seller Network Section */}
                        {tailor.connectedShops &&
                            tailor.connectedShops.length > 0 && (
                                <section className="scroll-mt-32" id="network">
                                    <SectionHeader
                                        title="Seller Network"
                                        subtitle="CONNECTED BUSINESS PARTNERS"
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                        {tailor.connectedShops.map(
                                            (shop, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{
                                                        opacity: 0,
                                                        scale: 0.95,
                                                    }}
                                                    whileInView={{
                                                        opacity: 1,
                                                        scale: 1,
                                                    }}
                                                    transition={{
                                                        delay: i * 0.1,
                                                    }}
                                                    className="bg-card-bg card-shadow rounded-[1.5rem] p-8 transition-all hover:bg-neutral-50 group border border-transparent hover:border-accent/10"
                                                >
                                                    <div className="w-16 h-16 rounded-2xl overflow-hidden mb-6 card-shadow">
                                                        <img
                                                            src={
                                                                shop.profileImage ||
                                                                `https://picsum.photos/seed/${shop._id}/200/200`
                                                            }
                                                            className="w-full h-full object-cover"
                                                            alt={
                                                                shop.businessName
                                                            }
                                                        />
                                                    </div>
                                                    <h4 className="text-text-primary font-bold tracking-tight uppercase mb-2 line-clamp-1">
                                                        {shop.businessName}
                                                    </h4>
                                                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mb-6 flex items-center gap-2">
                                                        <MapPin className="w-3.5 h-3.5 text-accent" />{' '}
                                                        {shop.city}
                                                    </p>
                                                    <button
                                                        onClick={() =>
                                                            navigate(
                                                                `/shop/${shop._id}`,
                                                            )
                                                        }
                                                        className="w-full py-4 border border-border-subtle text-[11px] font-bold text-text-primary uppercase tracking-widest rounded-xl hover:bg-white hover:border-accent transition-all"
                                                    >
                                                        Explore Store
                                                    </button>
                                                </motion.div>
                                            ),
                                        )}
                                    </div>
                                </section>
                            )}

                        {/* Reviews Section */}
                        <section className="scroll-mt-32 pb-20" id="reviews">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                                <div>
                                    <SectionHeader
                                        title="Public Feedback"
                                        subtitle="CLIENT REVIEWS & TRUST METRICS"
                                    />
                                </div>
                                {isOwnTailorProfile ? (
                                    <div className="px-10 py-5 bg-main-bg border border-border-subtle text-text-muted rounded-full text-[12px] font-bold uppercase tracking-wider">
                                        Self review is not allowed
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setShowReviewModal(true)}
                                        className="px-10 py-5 bg-accent text-white rounded-full text-[13px] font-bold uppercase tracking-wider hover:bg-accent-hover transition-all card-shadow flex items-center gap-3"
                                    >
                                        <Star className="w-4 h-4" /> Write a
                                        Review
                                    </button>
                                )}
                            </div>

                            <div className="grid lg:grid-cols-4 gap-12">
                                {/* Review Summary */}
                                <div className="lg:col-span-1 space-y-8">
                                    <div className="p-12 bg-card-bg card-shadow rounded-[2rem] text-center space-y-4">
                                        <p className="text-[11px] font-bold text-text-secondary uppercase tracking-widest">
                                            Overall Rating
                                        </p>
                                        <h4 className="text-6xl font-black text-text-primary tracking-tighter leading-none mb-2">
                                            {averageRating}
                                        </h4>
                                        <div className="flex justify-center gap-1.5">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <Star
                                                    key={s}
                                                    className={cn(
                                                        'w-5 h-5',
                                                        s <=
                                                            parseFloat(
                                                                averageRating,
                                                            )
                                                            ? 'text-accent fill-accent'
                                                            : 'text-border-subtle',
                                                    )}
                                                />
                                            ))}
                                        </div>
                                        <p className="text-xs font-semibold text-text-muted mt-2 uppercase tracking-wide">
                                            Based on {tailor.reviews.length}{' '}
                                            clients
                                        </p>
                                    </div>
                                </div>

                                {/* Review List */}
                                <div className="lg:col-span-3 space-y-8">
                                    {tailor.reviews.length > 0 ? (
                                        tailor.reviews
                                            .slice(0, visibleReviews)
                                            .map((review, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{
                                                        opacity: 0,
                                                        y: 20,
                                                    }}
                                                    whileInView={{
                                                        opacity: 1,
                                                        y: 0,
                                                    }}
                                                    className="p-10 bg-card-bg card-shadow rounded-[2rem] hover:bg-neutral-50 transition-all border border-transparent hover:border-accent/10"
                                                >
                                                    <div className="flex justify-between items-start mb-6">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-12 h-12 bg-section-bg rounded-full flex items-center justify-center font-bold text-accent">
                                                                {review.userName.charAt(
                                                                    0,
                                                                )}
                                                            </div>
                                                            <div>
                                                                <h5 className="text-text-primary font-bold uppercase tracking-wide text-sm">
                                                                    {
                                                                        review.userName
                                                                    }
                                                                </h5>
                                                                <p className="text-[11px] font-medium text-text-secondary uppercase">
                                                                    {new Date(
                                                                        review.date,
                                                                    ).toLocaleDateString()}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-1">
                                                            {[
                                                                1, 2, 3, 4, 5,
                                                            ].map((s) => (
                                                                <Star
                                                                    key={s}
                                                                    className={cn(
                                                                        'w-3.5 h-3.5',
                                                                        s <=
                                                                            review.rating
                                                                            ? 'text-accent fill-accent'
                                                                            : 'text-border-subtle',
                                                                    )}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <p className="text-text-secondary text-base leading-relaxed italic">
                                                        "{review.comment}"
                                                    </p>
                                                </motion.div>
                                            ))
                                    ) : (
                                        <div className="py-24 text-center bg-card-bg rounded-[2rem] card-shadow">
                                            <p className="text-text-secondary uppercase font-bold tracking-widest text-xs">
                                                No reviews yet. Be the first to
                                                rate!
                                            </p>
                                        </div>
                                    )}

                                    {tailor.reviews.length > visibleReviews && (
                                        <button
                                            onClick={() =>
                                                setVisibleReviews(
                                                    (prev) => prev + 3,
                                                )
                                            }
                                            className="w-full py-6 bg-section-bg rounded-2xl text-[11px] font-bold text-text-primary uppercase tracking-widest hover:bg-border-subtle transition-all"
                                        >
                                            See More Testimonials
                                        </button>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </main>

            {/* Review Modal */}
            <AnimatePresence>
                {showReviewModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm"
                            onClick={() => setShowReviewModal(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="relative w-full max-w-xl bg-card-bg rounded-[2.5rem] p-12 overflow-hidden card-shadow"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setShowReviewModal(false)}
                                className="absolute top-8 right-8 w-10 h-10 rounded-full bg-main-bg flex items-center justify-center text-text-primary hover:bg-neutral-100 transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <div className="mb-12 text-center">
                                <h2 className="text-4xl font-bold text-text-primary tracking-tight leading-tight mb-4">
                                    Share your artisanal{' '}
                                    <span className="text-accent underline decoration-accent/10">
                                        story
                                    </span>
                                </h2>
                                <p className="text-text-secondary text-sm">
                                    Rate your experience with {tailor.fullName}
                                </p>
                            </div>

                            {successMessage ? (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="py-16 text-center space-y-6"
                                >
                                    <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mx-auto">
                                        <ThumbsUp className="w-10 h-10" />
                                    </div>
                                    <p className="text-text-primary font-bold uppercase tracking-widest">
                                        {successMessage}
                                    </p>
                                </motion.div>
                            ) : (
                                <form
                                    onSubmit={handleReviewSubmit}
                                    className="space-y-8"
                                >
                                    <div className="space-y-3">
                                        <label className="text-[11px] font-bold text-text-secondary uppercase tracking-widest ml-1">
                                            Reviewer Name
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full bg-main-bg border border-border-subtle rounded-2xl p-6 text-text-primary font-medium focus:border-accent outline-none transition-all placeholder:text-text-muted"
                                            value={
                                                currentUser?.fullName ||
                                                currentUser?.email?.split(
                                                    '@',
                                                )[0] ||
                                                'Logged in user'
                                            }
                                            readOnly
                                            disabled
                                        />
                                    </div>

                                    <div className="space-y-4">
                                        <label className="text-[11px] font-bold text-text-secondary uppercase tracking-widest ml-1">
                                            Experience Rating
                                        </label>
                                        <div className="flex gap-4 justify-center">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <button
                                                    key={s}
                                                    type="button"
                                                    onClick={() =>
                                                        setReviewForm({
                                                            ...reviewForm,
                                                            rating: s,
                                                        })
                                                    }
                                                    className={cn(
                                                        'w-14 h-14 rounded-2xl flex items-center justify-center transition-all',
                                                        s <= reviewForm.rating
                                                            ? 'bg-accent/10 text-accent scale-110'
                                                            : 'bg-main-bg text-text-muted hover:bg-neutral-100',
                                                    )}
                                                >
                                                    <Star
                                                        className={cn(
                                                            'w-7 h-7',
                                                            s <=
                                                                reviewForm.rating &&
                                                                'fill-accent',
                                                        )}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[11px] font-bold text-text-secondary uppercase tracking-widest ml-1">
                                            Testimonial
                                        </label>
                                        <textarea
                                            required
                                            rows={4}
                                            className="w-full bg-main-bg border border-border-subtle rounded-2xl p-6 text-text-primary font-medium focus:border-accent outline-none transition-all resize-none placeholder:text-text-muted"
                                            placeholder="How was the fitting? Mention craftsmanship & behavior..."
                                            value={reviewForm.comment}
                                            onChange={(e) =>
                                                setReviewForm({
                                                    ...reviewForm,
                                                    comment: e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <button
                                        disabled={isSubmittingReview}
                                        className="w-full py-6 bg-accent text-white rounded-full text-[13px] font-bold uppercase tracking-wider card-shadow transition-all hover:bg-accent-hover disabled:opacity-50 flex items-center justify-center gap-3"
                                    >
                                        {isSubmittingReview ? (
                                            'Submitting...'
                                        ) : (
                                            <>
                                                Submit Review{' '}
                                                <Send className="w-4 h-4" />
                                            </>
                                        )}
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Lightbox Modal */}
            <AnimatePresence>
                {selectedImage && (
                    <div
                        className="fixed inset-0 z-[200] bg-neutral-900/90 backdrop-blur-sm flex items-center justify-center p-6"
                        onClick={() => setSelectedImage(null)}
                    >
                        <button className="absolute top-10 right-10 w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all">
                            <X className="w-6 h-6" />
                        </button>
                        <motion.img
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            src={selectedImage}
                            className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain"
                        />
                    </div>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
}

function PortfolioItem({
    item,
    i,
    onClick,
    className,
}: {
    item: any;
    i: number;
    onClick: () => void;
    className?: string;
    key?: React.Key;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className={cn(
                'group relative aspect-square rounded-[1.5rem] overflow-hidden card-shadow cursor-pointer transition-all hover:-translate-y-1',
                className,
            )}
            onClick={onClick}
        >
            <img
                src={item.image}
                alt={item.description}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-8">
                <span className="text-[10px] font-bold text-accent uppercase tracking-widest mb-1">
                    {item.category || 'Bespoke Creation'}
                </span>
                <p className="text-white text-sm font-bold uppercase tracking-tight">
                    {item.description}
                </p>
            </div>
        </motion.div>
    );
}

function SectionHeader({
    title,
    subtitle,
}: {
    title: string;
    subtitle: string;
}) {
    return (
        <div className="mb-12 space-y-2">
            <p className="text-[11px] font-bold text-accent uppercase tracking-[6px] ml-1">
                {subtitle}
            </p>
            <h2 className="text-4xl md:text-5xl font-bold text-text-primary tracking-tight leading-tight">
                {title}
            </h2>
        </div>
    );
}

function Stat({
    icon: Icon,
    label,
    value,
}: {
    icon: any;
    label: string;
    value: string;
}) {
    return (
        <div className="space-y-1">
            <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-2 mb-1.5">
                <Icon className="w-4 h-4 text-accent/60" /> {label}
            </p>
            <p className="text-text-primary font-bold text-xl leading-none">
                {value}
            </p>
        </div>
    );
}

function ServiceBadge({
    icon: Icon,
    label,
    active,
}: {
    icon: any;
    label: string;
    active: boolean;
}) {
    if (!active) return null;
    return (
        <div className="p-6 bg-card-bg card-shadow rounded-[1.5rem] group hover:border-accent/10 transition-all flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/5 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                <Icon className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-0.5">
                    Standard Option
                </span>
                <span className="text-text-primary font-bold uppercase tracking-wider text-xs">
                    {label}
                </span>
            </div>
        </div>
    );
}
