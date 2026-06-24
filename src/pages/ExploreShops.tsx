import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import {
    Store,
    MapPin,
    Search,
    Loader2,
    ChevronRight,
    CheckCircle2,
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { cn } from '../lib/utils';

interface Shop {
    _id: string;
    businessName: string;
    businessAddress: string;
    storeDescription: string;
    profileImage: string;
    connectedShops: string[];
    locationLabel?: string;
}

export default function ExploreShops() {
    const SHOPS_CACHE_KEY = 'stitch_shops_cache_v1';
    const [shops, setShops] = useState<Shop[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [userProfile, setUserProfile] = useState<any>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const cached = sessionStorage.getItem(SHOPS_CACHE_KEY);
        if (cached) {
            try {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed)) {
                    setShops(parsed);
                    setLoading(false);
                }
            } catch (err) {
                console.error('Invalid shops cache:', err);
            }
        }

        void fetchShops();
        fetchUserProfile();
    }, []);

    const fetchShops = async () => {
        try {
            const res = await fetch('/api/shops');
            const data = await res.json();
            if (Array.isArray(data)) {
                setShops(data);
                sessionStorage.setItem(SHOPS_CACHE_KEY, JSON.stringify(data));
            } else {
                setShops([]);
            }
        } catch (err) {
            console.error('Error fetching shops:', err);
            setShops([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserProfile = async () => {
        const token = localStorage.getItem('stitch_token');
        if (token) {
            try {
                const res = await fetch('/api/user/profile?lite=1', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                setUserProfile(data);
            } catch (err) {
                console.error('Error fetching profile:', err);
            }
        }
    };

    const handleConnect = async (e: React.MouseEvent, shopId: string) => {
        e.stopPropagation();
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        try {
            const res = await fetch(`/api/shops/${shopId}/connect`, {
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

    const handleViewShop = (shop: Shop) => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
        } else {
            navigate(`/shop/${shop._id}`, {
                state: {
                    shopPreview: {
                        _id: shop._id,
                        businessName: shop.businessName,
                        businessAddress: shop.businessAddress,
                        storeDescription: shop.storeDescription,
                        profileImage: shop.profileImage,
                        shopBanners: [],
                    },
                },
            });
        }
    };

    const isConnected = (shopId: string) => {
        if (!userProfile?.connectedShops) return false;
        return userProfile.connectedShops.some(
            (shop: any) =>
                (typeof shop === 'string' ? shop : shop._id) === shopId,
        );
    };

    const filteredShops = shops.filter(
        (shop) =>
            shop.businessName
                ?.toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
            shop.storeDescription
                ?.toLowerCase()
                .includes(searchQuery.toLowerCase()),
    );

    const connectedShops = filteredShops.filter((shop) =>
        isConnected(shop._id),
    );
    const otherShops = filteredShops.filter((shop) => !isConnected(shop._id));

    return (
        <div className="min-h-screen bg-main-bg pb-20 pt-20">
            <Header />

            {/* Header Section */}
            <section className="pt-32 pb-12 px-6">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-12"
                    >
                        <h1 className="text-4xl md:text-6xl font-black text-text-primary mb-6 uppercase tracking-tight">
                            Explore{' '}
                            <span className="text-accent underline decoration-accent/20 underline-offset-8">
                                Shops
                            </span>
                        </h1>
                        <p className="text-text-secondary max-w-2xl text-lg leading-relaxed font-medium">
                            Discover unique fabric collections and fashion
                            stores. Connect with sellers to stay updated on
                            their latest arrivals and exclusive offers.
                        </p>
                    </motion.div>

                    {/* Search Bar */}
                    <div className="relative max-w-xl group">
                        <div className="absolute inset-0 bg-accent/20 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
                        <div className="relative flex items-center bg-white card-shadow border border-border-subtle rounded-2xl p-2 pr-4 pl-6 transition-all group-focus-within:border-accent">
                            <Search className="w-5 h-5 text-text-muted" />
                            <input
                                type="text"
                                placeholder="Search for shops, fabrics, or locations..."
                                className="bg-transparent border-none focus:outline-none text-text-primary px-4 py-3 w-full font-bold placeholder:text-text-muted/50"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Grid Section */}
            <section className="px-6 pb-20">
                <div className="max-w-7xl mx-auto space-y-20">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="w-12 h-12 text-accent animate-spin" />
                            <span className="text-text-secondary uppercase tracking-[4px] font-bold text-[10px]">
                                Filtering Sellers...
                            </span>
                        </div>
                    ) : filteredShops.length === 0 ? (
                        <div className="text-center py-20 bg-white card-shadow border border-border-subtle rounded-3xl">
                            <Store className="w-16 h-16 text-text-muted/20 mx-auto mb-6" />
                            <p className="text-text-secondary text-lg font-medium">
                                No shops found matching your search.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Connected Shops Section */}
                            {connectedShops.length > 0 && (
                                <div className="space-y-10">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-0.5 bg-accent/30" />
                                        <h2 className="text-sm font-black uppercase tracking-[5px] text-text-primary/90">
                                            Your Connections
                                        </h2>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {connectedShops.map((shop, i) => (
                                            <ShopCard
                                                key={shop._id}
                                                shop={shop}
                                                index={i}
                                                isConnected={true}
                                                onConnect={handleConnect}
                                                onView={handleViewShop}
                                                role={userProfile?.role}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Other Shops Section */}
                            <div className="space-y-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-0.5 bg-border-subtle" />
                                    <h2 className="text-sm font-black uppercase tracking-[5px] text-text-muted">
                                        Discover New Shops
                                    </h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {otherShops.map((shop, i) => (
                                        <ShopCard
                                            key={shop._id}
                                            shop={shop}
                                            index={i + 10}
                                            isConnected={false}
                                            onConnect={handleConnect}
                                            onView={handleViewShop}
                                            role={userProfile?.role}
                                        />
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </section>
            <Footer />
        </div>
    );
}

function ShopCard({
    shop,
    index,
    isConnected,
    onConnect,
    onView,
    role,
}: {
    shop: any;
    index: number;
    isConnected: boolean;
    onConnect: any;
    onView: any;
    role?: string;
    key?: string;
}) {
    const canConnect = role === 'user';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -8 }}
            className="group relative h-full flex flex-col bg-white card-shadow rounded-[2.5rem] overflow-hidden border border-border-subtle/50 transition-all hover:bg-neutral-50/30"
        >
            {/* Shop Image / Logo */}
            <div className="h-48 relative overflow-hidden">
                {shop.profileImage ? (
                    <img
                        src={shop.profileImage}
                        alt={shop.businessName}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                    />
                ) : (
                    <div className="w-full h-full bg-section-bg flex items-center justify-center">
                        <Store className="w-14 h-14 text-text-muted/40" />
                    </div>
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

                {isConnected && (
                    <div className="absolute top-4 left-4 px-3 py-1 bg-white border border-emerald-500/20 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest text-emerald-600 flex items-center gap-1.5 z-10 card-shadow">
                        <CheckCircle2 className="w-3 h-3" /> Connected
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-8 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-bold text-text-primary tracking-tight leading-none flex items-center gap-2">
                        {shop.businessName || 'Unnamed Shop'}
                        {isConnected && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 animate-in zoom-in duration-300" />
                        )}
                    </h3>
                </div>

                <div className="flex items-center gap-2 text-text-muted text-sm mb-6">
                    <MapPin className="w-4 h-4 text-accent/60" />
                    <span className="truncate font-medium">
                        {shop.businessAddress ||
                            shop.locationLabel ||
                            'Online Only'}
                    </span>
                </div>
                <p className="text-text-secondary text-sm line-clamp-2 mb-8 flex-1 leading-relaxed font-sans font-medium">
                    {shop.storeDescription || 'No description provided yet.'}
                </p>

                <div className="flex gap-4 mt-auto">
                    {canConnect && (
                        <button
                            onClick={(e) => onConnect(e, shop._id)}
                            className={`flex-1 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                                isConnected
                                    ? 'bg-emerald-50 text-black shadow-lg shadow-emerald-500/20'
                                    : 'bg-btn-inactive text-text-primary hover:bg-border-subtle'
                            }`}
                        >
                            {isConnected ? (
                                <>
                                    <CheckCircle2 className="w-3.5 h-3.5" />{' '}
                                    Connected
                                </>
                            ) : (
                                'Connect'
                            )}
                        </button>
                    )}
                    <button
                        onClick={() => onView(shop)}
                        className={cn(
                            'py-4 bg-accent text-white rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-accent/20 hover:bg-accent-hover transition-all flex items-center justify-center gap-2',
                            canConnect ? 'flex-[1.5]' : 'flex-1',
                        )}
                    >
                        View Shop <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
