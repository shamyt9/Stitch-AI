import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Scissors,
    User as UserIcon,
    LogOut,
    Briefcase,
    MapPin,
    Layers,
    Phone,
    Mail,
    ShoppingBag,
    Clock,
    CheckCircle2,
    XCircle,
    Tag,
    Image as ImageIcon,
    Calendar,
    Settings,
    Shield,
    Plus,
    Trash2,
    ChevronRight,
    TrendingUp,
    LayoutDashboard,
    Users,
    Building,
    Camera,
    Save,
    Clock3,
    Truck,
    Package,
    Zap,
    Search,
    UserPlus,
    UserMinus,
    Check,
    X,
    Link,
    Store,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { getBrowserLocation } from '../../lib/location';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

type Tab =
    | 'overview'
    | 'orders'
    | 'pricing'
    | 'portfolio'
    | 'availability'
    | 'profile'
    | 'network'
    | 'security';

export default function TailorDashboard() {
    const navigate = useNavigate();
    const [userProfile, setUserProfile] = useState<any>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('overview');
    const [updateLoading, setUpdateLoading] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [showAllDiscovery, setShowAllDiscovery] = useState(false);
    const [newPortfolio, setNewPortfolio] = useState({
        title: '',
        image: '',
        description: '',
    });
    const [showUploadForm, setShowUploadForm] = useState(false);
    const [networkData, setNetworkData] = useState<{
        connected: any[];
        requests: any[];
        discovery: any[];
        customers: any[];
    }>({ connected: [], requests: [], discovery: [], customers: [] });
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        fetchData(controller.signal);

        return () => controller.abort();
    }, []);

    // Add a safety timeout to progress if it hangs too long
    useEffect(() => {
        if (!loading) return;

        const timer = setTimeout(() => {
            if (loading) {
                setLoading(false);
                console.log('Dashboard loading safety timeout triggered');
            }
        }, 5000); // 5 seconds safety

        return () => clearTimeout(timer);
    }, [loading]);

    const fetchData = async (signal?: AbortSignal) => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        try {
            // Parallel fetch with better error handling and AbortSignal
            const [profileRes, ordersRes] = await Promise.all([
                fetch('/api/user/profile', {
                    headers: { Authorization: `Bearer ${token}` },
                    signal,
                }),
                fetch('/api/tailor/orders', {
                    headers: { Authorization: `Bearer ${token}` },
                    signal,
                }),
            ]);

            if (profileRes.status === 401 || profileRes.status === 403) {
                localStorage.removeItem('stitch_token');
                navigate('/auth');
                return;
            }

            if (profileRes.ok) {
                const profile = await profileRes.json();
                setUserProfile(profile);

                // Fetch real discovery sellers
                const discoveryRes = await fetch('/api/shops', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const customerConnectionsRes = await fetch(
                    '/api/tailor/connections',
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    },
                );

                let connectedCustomers: any[] = [];
                if (customerConnectionsRes.ok) {
                    connectedCustomers = await customerConnectionsRes.json();
                }

                if (discoveryRes.ok) {
                    const allSellers = await discoveryRes.json();
                    // Filter out already connected shops
                    const connectedIds =
                        profile.connectedShops?.map((s: any) => s._id) || [];
                    const discoverySellers = allSellers.filter(
                        (s: any) =>
                            !connectedIds.includes(s._id) &&
                            s._id !== profile._id,
                    );

                    setNetworkData((prev) => ({
                        ...prev,
                        discovery: discoverySellers,
                        connected: profile.connectedShops || [],
                        customers: connectedCustomers,
                        requests: [], // We don't have a real requests API yet, but we can clear mock data
                    }));
                }
            } else {
                console.error('Profile fetch failed:', profileRes.status);
            }

            if (ordersRes.ok) {
                const ordersData = await ordersRes.json();
                setOrders(ordersData);
            } else {
                console.error('Orders fetch failed:', ordersRes.status);
            }
        } catch (err: any) {
            if (err.name === 'AbortError') {
                console.log('Fetch aborted');
            } else {
                console.error('Fetch data error:', err);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (orderId: string, status: string) => {
        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch(`/api/tailor/orders/${orderId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status }),
            });
            if (res.ok) {
                // Optimistic update
                setOrders((prev) =>
                    prev.map((o) => (o._id === orderId ? { ...o, status } : o)),
                );
            }
        } catch (err) {
            console.error('Update status error:', err);
        }
    };

    const handleNetworkAction = async (action: string, sellerId: string) => {
        setUpdateLoading(true);
        const token = localStorage.getItem('stitch_token');
        try {
            if (action === 'request' || action === 'accept') {
                const res = await fetch('/api/tailor/network/connect', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ sellerId }),
                });
                if (res.ok) {
                    const profile = await res.json();
                    setUserProfile(profile);
                    fetchData(); // Refresh all data
                    setShowSuccess(true);
                    setTimeout(() => setShowSuccess(false), 3000);
                }
            } else if (action === 'disconnect' || action === 'reject') {
                const res = await fetch('/api/tailor/network/disconnect', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ sellerId }),
                });
                if (res.ok) {
                    const profile = await res.json();
                    setUserProfile(profile);
                    fetchData(); // Refresh all data
                }
            }
        } catch (err) {
            console.error('Network action error:', err);
        } finally {
            setUpdateLoading(false);
        }
    };

    const handleUpdateProfile = async (data: any) => {
        setUpdateLoading(true);
        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch('/api/tailor/profile', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(data),
            });
            if (res.ok) {
                const updated = await res.json();
                setUserProfile(updated);
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            }
        } catch (err) {
            console.error('Update profile error:', err);
        } finally {
            setUpdateLoading(false);
        }
    };

    const handleUpdateSettings = async (data: any) => {
        setUpdateLoading(true);
        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch('/api/tailor/settings', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(data),
            });
            if (res.ok) {
                const updated = await res.json();
                setUserProfile(updated);
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            }
        } catch (err) {
            console.error('Update settings error:', err);
        } finally {
            setUpdateLoading(false);
        }
    };

    const handleUpdatePricing = async (pricing: any[]) => {
        setUpdateLoading(true);
        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch('/api/tailor/pricing', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ pricing }),
            });
            if (res.ok) {
                const updated = await res.json();
                setUserProfile(updated);
            }
        } catch (err) {
            console.error('Update pricing error:', err);
        } finally {
            setUpdateLoading(false);
        }
    };

    const handleAddPortfolio = async () => {
        if (!newPortfolio.image) return;
        setUpdateLoading(true);
        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch('/api/tailor/portfolio', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(newPortfolio),
            });
            if (res.ok) {
                const updated = await res.json();
                setUserProfile(updated);
                setNewPortfolio({ title: '', image: '', description: '' });
                setShowUploadForm(false);
            }
        } catch (err) {
            console.error('Add portfolio error:', err);
        } finally {
            setUpdateLoading(false);
        }
    };

    const handleDeletePortfolio = async (id: string) => {
        setUpdateLoading(true);
        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch(`/api/tailor/portfolio/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const updated = await res.json();
                setUserProfile(updated);
            }
        } catch (err) {
            console.error('Delete portfolio error:', err);
        } finally {
            setUpdateLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('stitch_token');
        navigate('/auth');
    };

    const handleRefreshLocation = async () => {
        const token = localStorage.getItem('stitch_token');
        if (!token) return;

        setLocationLoading(true);
        try {
            const coords = await getBrowserLocation({
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            });

            const res = await fetch('/api/user/location', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    currentLatitude: coords.latitude,
                    currentLongitude: coords.longitude,
                    locationLabel:
                        userProfile?.locationLabel ||
                        userProfile?.city ||
                        userProfile?.fullAddress ||
                        '',
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Failed to update location');
            }

            setUserProfile(data);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (err: any) {
            console.error('Tailor location update error:', err);
        } finally {
            setLocationLoading(false);
        }
    };

    if (loading || !userProfile) {
        return (
            <div className="min-h-screen bg-immersive">
                <Header />
                <main className="pt-24 pb-16 px-6 md:px-12 lg:px-24">
                    <div className="max-w-[1400px] mx-auto">
                        <div className="glass-effect glass-border rounded-[2rem] p-6 md:p-8 text-black/80">
                            <p className="text-[10px] md:text-xs uppercase font-bold tracking-widest">
                                Loading dashboard data...
                            </p>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const navItems = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'pricing', label: 'Pricing List', icon: Tag },
        { id: 'portfolio', label: 'Showcase Work', icon: ImageIcon },
        { id: 'availability', label: 'Shop Settings', icon: Calendar },
        { id: 'network', label: 'Seller Network', icon: Building },
        { id: 'profile', label: 'Edit Profile', icon: Settings },
        { id: 'security', label: 'Account Security', icon: Shield },
    ];

    const stats = {
        total: orders.length,
        pending: orders.filter((o) => o.status === 'pending').length,
        active: orders.filter((o) =>
            ['accepted', 'in-progress', 'ready'].includes(o.status),
        ).length,
        completed: orders.filter((o) => o.status === 'completed').length,
    };

    return (
        <div className="min-h-screen bg-immersive">
            {/* Success Notification */}
            <AnimatePresence>
                {showSuccess && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, x: 20 }}
                        animate={{ opacity: 1, y: 0, x: 0 }}
                        exit={{ opacity: 0, y: -20, x: 20 }}
                        className="fixed top-24 right-6 z-[100] bg-green-500 text-black px-8 py-4 rounded-2xl shadow-2xl font-bold uppercase tracking-widest text-xs flex items-center gap-3 border border-white/20"
                    >
                        <Check className="w-5 h-5" />
                        Profile Saved Successfully
                    </motion.div>
                )}
            </AnimatePresence>

            <Header />

            <main className="pt-24 pb-16 px-6 md:px-12 lg:px-24">
                <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row gap-8">
                    {/* Sidebar Navigation */}
                    <aside className="w-full lg:w-72 flex-shrink-0">
                        <div className="glass-effect glass-border rounded-[2rem] p-6 sticky top-28">
                            <div className="flex items-center gap-4 mb-10 px-2 lg:px-4">
                                <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-accent/20">
                                    <img
                                        src={
                                            userProfile?.profileImage ||
                                            'https://picsum.photos/seed/tailor/200/200'
                                        }
                                        alt="Tailor"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div>
                                    <h2 className="text-rose-500 font-bold text-sm tracking-tight">
                                        {userProfile?.fullName}
                                    </h2>
                                    <p className="text-text-dim text-[10px] uppercase tracking-widest font-bold">
                                        Master Tailor
                                    </p>
                                </div>
                            </div>

                            <nav className="space-y-1">
                                {navItems.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() =>
                                            setActiveTab(item.id as Tab)
                                        }
                                        className={cn(
                                            'w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[11px] font-bold uppercase tracking-widest transition-all group',
                                            activeTab === item.id
                                                ? 'bg-accent text-black accent-glow'
                                                : 'text-text-dim hover:text-black hover:bg-white/5',
                                        )}
                                    >
                                        <item.icon
                                            className={cn(
                                                'w-4 h-4 transition-colors',
                                                activeTab === item.id
                                                    ? 'text-black'
                                                    : 'text-text-dim group-hover:text-black',
                                            )}
                                        />
                                        {item.label}
                                    </button>
                                ))}
                            </nav>

                            <div className="mt-10 border-t border-white/5 pt-6">
                                <button
                                    onClick={handleRefreshLocation}
                                    disabled={locationLoading}
                                    className="w-full mb-3 flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[11px] font-bold uppercase tracking-widest text-accent hover:text-black hover:bg-accent/10 transition-all disabled:opacity-60"
                                >
                                    <MapPin className="w-4 h-4" />
                                    {locationLoading
                                        ? 'Updating Location...'
                                        : 'Update Location'}
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[11px] font-bold uppercase tracking-widest text-red-400 hover:text-black hover:bg-red-500/10 transition-all"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <section className="flex-1 min-w-0">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-8"
                            >
                                {/* 1. OVERVIEW */}
                                {activeTab === 'overview' && (
                                    <div className="space-y-10">
                                        {/* Profile Completion Summary */}
                                        <div className="glass-effect glass-border rounded-[2.5rem] p-8 overflow-hidden relative">
                                            <div className="absolute -right-16 -top-16 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
                                            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                                                <div className="flex-1 space-y-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                                                            <UserIcon className="w-8 h-8" />
                                                        </div>
                                                        <div>
                                                            <h2 className="text-2xl font-bold text-black uppercase tracking-tight">
                                                                Profile Status
                                                            </h2>
                                                            <p className="text-text-dim text-sm">
                                                                Complete your
                                                                profile to
                                                                unlock more
                                                                opportunities.
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap gap-3">
                                                        {!(
                                                            userProfile?.pricing
                                                                ?.length > 0
                                                        ) && (
                                                            <span className="px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                                                                <Tag className="w-3 h-3" />{' '}
                                                                Missing Pricing
                                                            </span>
                                                        )}
                                                        {!(
                                                            userProfile
                                                                ?.portfolio
                                                                ?.length > 0
                                                        ) && (
                                                            <span className="px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                                                                <ImageIcon className="w-3 h-3" />{' '}
                                                                Missing
                                                                Portfolio
                                                            </span>
                                                        )}
                                                        {!userProfile?.bio && (
                                                            <span className="px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                                                                <Layers className="w-3 h-3" />{' '}
                                                                Missing Bio
                                                            </span>
                                                        )}
                                                        {userProfile?.pricing
                                                            ?.length > 0 &&
                                                            userProfile
                                                                ?.portfolio
                                                                ?.length > 0 &&
                                                            userProfile?.bio && (
                                                                <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                                                                    <CheckCircle2 className="w-3 h-3" />{' '}
                                                                    Profile
                                                                    Optimized
                                                                </span>
                                                            )}
                                                    </div>
                                                </div>

                                                <div className="flex flex-col items-center gap-4">
                                                    <div className="relative w-24 h-24 flex items-center justify-center">
                                                        <svg className="w-full h-full -rotate-90">
                                                            <circle
                                                                cx="48"
                                                                cy="48"
                                                                r="40"
                                                                fill="transparent"
                                                                stroke="currentColor"
                                                                strokeWidth="8"
                                                                className="text-black/5"
                                                            />
                                                            <circle
                                                                cx="48"
                                                                cy="48"
                                                                r="40"
                                                                fill="transparent"
                                                                stroke="currentColor"
                                                                strokeWidth="8"
                                                                className="text-accent"
                                                                strokeDasharray={
                                                                    2 *
                                                                    Math.PI *
                                                                    40
                                                                }
                                                                strokeDashoffset={
                                                                    2 *
                                                                    Math.PI *
                                                                    40 *
                                                                    (1 -
                                                                        ((userProfile
                                                                            ?.pricing
                                                                            ?.length >
                                                                        0
                                                                            ? 1
                                                                            : 0) +
                                                                            (userProfile
                                                                                ?.portfolio
                                                                                ?.length >
                                                                            0
                                                                                ? 1
                                                                                : 0) +
                                                                            (userProfile?.bio
                                                                                ? 1
                                                                                : 0) +
                                                                            (userProfile?.city
                                                                                ? 1
                                                                                : 0)) /
                                                                            4)
                                                                }
                                                                strokeLinecap="round"
                                                            />
                                                        </svg>
                                                        <span className="absolute text-xl font-bold text-black uppercase tracking-tighter">
                                                            {Math.round(
                                                                (((userProfile
                                                                    ?.pricing
                                                                    ?.length > 0
                                                                    ? 1
                                                                    : 0) +
                                                                    (userProfile
                                                                        ?.portfolio
                                                                        ?.length >
                                                                    0
                                                                        ? 1
                                                                        : 0) +
                                                                    (userProfile?.bio
                                                                        ? 1
                                                                        : 0) +
                                                                    (userProfile?.city
                                                                        ? 1
                                                                        : 0)) /
                                                                    4) *
                                                                    100,
                                                            )}
                                                            %
                                                        </span>
                                                    </div>
                                                    <button
                                                        onClick={() =>
                                                            setActiveTab(
                                                                'profile',
                                                            )
                                                        }
                                                        className="px-6 py-2 bg-accent text-black rounded-xl text-[10px] font-bold uppercase tracking-widest accent-glow"
                                                    >
                                                        Complete Profile
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Quick Actions */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 ">
                                            {[
                                                {
                                                    id: 'pricing',
                                                    label: 'Add Pricing',
                                                    icon: Tag,
                                                    tab: 'pricing',
                                                },
                                                {
                                                    id: 'work',
                                                    label: 'Upload Work',
                                                    icon: ImageIcon,
                                                    tab: 'portfolio',
                                                },
                                                {
                                                    id: 'profile',
                                                    label: 'Edit Profile',
                                                    icon: Settings,
                                                    tab: 'profile',
                                                },
                                                {
                                                    id: 'availability',
                                                    label: 'Manage Shop',
                                                    icon: Calendar,
                                                    tab: 'availability',
                                                },
                                            ].map((action) => (
                                                <button
                                                    key={action.id}
                                                    onClick={() =>
                                                        setActiveTab(
                                                            action.tab as any,
                                                        )
                                                    }
                                                    className="glass-effect  rounded-3xl p-6 flex flex-col items-center gap-3 hover:bg-accent/5 hover:scale-[1.02] transition-all group bg-amber-100 border-2 border-amber-400"
                                                >
                                                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-text-dim group-hover:text-accent group-hover:bg-accent/10 transition-all border border-white/10 group-hover:border-accent/20">
                                                        <action.icon className="w-6 h-6" />
                                                    </div>
                                                    <span className="text-[10px] font-bold text-black uppercase tracking-widest">
                                                        {action.label}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>

                                        <div className="grid lg:grid-cols-2 gap-8">
                                            {/* Profile Snapshot */}
                                            <div className="glass-effect glass-border rounded-[2.5rem] p-8 flex flex-col justify-between">
                                                <div className="space-y-6">
                                                    <div className="flex items-center gap-6">
                                                        <div className="w-24 h-24 rounded-3xl overflow-hidden shadow-2xl border-2 border-accent/20">
                                                            <img
                                                                src={
                                                                    userProfile?.profileImage ||
                                                                    'https://picsum.photos/seed/tailor/200/200'
                                                                }
                                                                alt=""
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <InputField
                                                                label="Full Name"
                                                                icon={UserIcon}
                                                                value={
                                                                    userProfile?.fullName ||
                                                                    ''
                                                                }
                                                                onChange={(
                                                                    e: any,
                                                                ) =>
                                                                    setUserProfile(
                                                                        {
                                                                            ...userProfile,
                                                                            fullName:
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                        },
                                                                    )
                                                                }
                                                            />
                                                            <p className="text-accent text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                                                                <Zap className="w-3 h-3" />{' '}
                                                                Master Craftsman
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        {userProfile?.specialization?.map(
                                                            (s: string) => (
                                                                <span
                                                                    key={s}
                                                                    className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-black/60 text-[9px] font-bold uppercase tracking-widest"
                                                                >
                                                                    {s}
                                                                </span>
                                                            ),
                                                        )}
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-4 pb-6 border-b border-white/5">
                                                        <div className="flex items-center gap-3 text-text-dim">
                                                            <MapPin className="w-4 h-4 text-accent" />
                                                            <span className="text-xs font-bold uppercase tracking-widest">
                                                                {
                                                                    userProfile?.city
                                                                }
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-3 text-text-dim">
                                                            <Layers className="w-4 h-4 text-accent" />
                                                            <span className="text-xs font-bold uppercase tracking-widest">
                                                                {
                                                                    userProfile?.experience
                                                                }{' '}
                                                                Years Exp.
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest">
                                                            About the Artist
                                                        </p>
                                                        <p className="text-gray-950/60 text-xs leading-relaxed italic line-clamp-4">
                                                            {userProfile?.bio
                                                                ? `"${userProfile.bio}"`
                                                                : 'No professional bio added yet. Add your story to connect with customers.'}
                                                        </p>
                                                    </div>
                                                </div>

                                                {!userProfile?.bio && (
                                                    <button
                                                        onClick={() =>
                                                            setActiveTab(
                                                                'profile',
                                                            )
                                                        }
                                                        className="mt-6 text-[10px] font-bold text-accent uppercase tracking-widest hover:underline flex items-center gap-2"
                                                    >
                                                        Add Bio{' '}
                                                        <ChevronRight className="w-3 h-3" />
                                                    </button>
                                                )}
                                            </div>

                                            {/* Simple Availability */}
                                            <div className="glass-effect glass-border rounded-[2.5rem] p-8 space-y-8">
                                                <div className="flex items-center justify-between">
                                                    <h3 className="text-sm font-bold text-black uppercase tracking-[2px]">
                                                        Availability
                                                    </h3>
                                                    <button
                                                        onClick={() =>
                                                            setActiveTab(
                                                                'availability',
                                                            )
                                                        }
                                                        className="text-[10px] font-bold text-accent uppercase tracking-widest"
                                                    >
                                                        Manage
                                                    </button>
                                                </div>

                                                <div className="space-y-6">
                                                    <div className="p-6 bg-white/5 border border-white/10 rounded-3xl space-y-4">
                                                        <div className="flex justify-between items-center">
                                                            <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest">
                                                                Working Days
                                                            </p>
                                                            <div className="flex gap-1">
                                                                {[
                                                                    'Mon',
                                                                    'Tue',
                                                                    'Wed',
                                                                    'Thu',
                                                                    'Fri',
                                                                    'Sat',
                                                                    'Sun',
                                                                ].map((d) => {
                                                                    const isActive =
                                                                        userProfile?.availability?.workingDays?.some(
                                                                            (
                                                                                wd: string,
                                                                            ) =>
                                                                                wd.startsWith(
                                                                                    d,
                                                                                ),
                                                                        );
                                                                    return (
                                                                        <div
                                                                            key={
                                                                                d
                                                                            }
                                                                            className={cn(
                                                                                'w-7 h-7 rounded-lg flex items-center justify-center text-[8px] font-bold border',
                                                                                isActive
                                                                                    ? 'bg-accent/20 border-accent/30 text-accent'
                                                                                    : 'bg-white/5 border-white/10 text-black/20',
                                                                            )}
                                                                        >
                                                                            {
                                                                                d[0]
                                                                            }
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest">
                                                                Standard Hours
                                                            </p>
                                                            <p className="text-xs font-mono text-black">
                                                                {
                                                                    userProfile
                                                                        ?.availability
                                                                        ?.workingHours
                                                                        ?.start
                                                                }{' '}
                                                                -{' '}
                                                                {
                                                                    userProfile
                                                                        ?.availability
                                                                        ?.workingHours
                                                                        ?.end
                                                                }
                                                            </p>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest">
                                                                Daily Capacity
                                                            </p>
                                                            <p className="text-sm font-bold text-black">
                                                                {userProfile
                                                                    ?.availability
                                                                    ?.orderCapacity ||
                                                                    10}{' '}
                                                                Orders
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Seller Network Summary */}
                                                    <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-3xl space-y-4">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-3">
                                                                <Building className="w-5 h-5 text-indigo-400" />
                                                                <p className="text-[10px] font-bold text-black uppercase tracking-widest">
                                                                    Seller
                                                                    Network
                                                                </p>
                                                            </div>
                                                            <button
                                                                onClick={() =>
                                                                    setActiveTab(
                                                                        'network',
                                                                    )
                                                                }
                                                                className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest"
                                                            >
                                                                Explore
                                                            </button>
                                                        </div>
                                                        <div className="flex items-center justify-around py-2">
                                                            <div className="text-center">
                                                                <p className="text-2xl font-bold text-amber-600 tracking-tighter">
                                                                    04
                                                                </p>
                                                                <p className="text-[8px] font-bold text-text-dim uppercase tracking-widest">
                                                                    Connections
                                                                </p>
                                                            </div>
                                                            <div className="w-px h-8 bg-white/5" />
                                                            <div className="text-center">
                                                                <p className="text-2xl font-bold text-amber-400 tracking-tighter">
                                                                    01
                                                                </p>
                                                                <p className="text-[8px] font-bold text-text-dim uppercase tracking-widest">
                                                                    Pending
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Portfolio Preview */}
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-sm font-bold text-black uppercase tracking-[2px]">
                                                    Portfolio Preview
                                                </h3>
                                                <button
                                                    onClick={() =>
                                                        setActiveTab(
                                                            'portfolio',
                                                        )
                                                    }
                                                    className="text-[10px] font-bold text-accent uppercase tracking-widest flex items-center gap-2"
                                                >
                                                    Full Portfolio{' '}
                                                    <ChevronRight className="w-3 h-3" />
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                                {userProfile?.portfolio
                                                    ?.slice(0, 6)
                                                    .map((item: any) => (
                                                        <div
                                                            key={item._id}
                                                            className="aspect-square rounded-2xl overflow-hidden border border-white/10 group cursor-pointer"
                                                        >
                                                            <img
                                                                src={item.image}
                                                                alt=""
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                            />
                                                        </div>
                                                    ))}
                                                {(!userProfile?.portfolio ||
                                                    userProfile.portfolio
                                                        .length === 0) && (
                                                    <button
                                                        onClick={() =>
                                                            setActiveTab(
                                                                'portfolio',
                                                            )
                                                        }
                                                        className="col-span-full aspect-[4/1] rounded-[2rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 hover:bg-white/5 transition-all text-text-dim"
                                                    >
                                                        <ImageIcon className="w-8 h-8 opacity-20" />
                                                        <span className="text-[10px] font-bold uppercase tracking-widest">
                                                            Upload your first
                                                            masterpiece
                                                        </span>
                                                    </button>
                                                )}
                                                {userProfile?.portfolio
                                                    ?.length > 0 &&
                                                    userProfile.portfolio
                                                        .length < 6 && (
                                                        <button
                                                            onClick={() =>
                                                                setActiveTab(
                                                                    'portfolio',
                                                                )
                                                            }
                                                            className="aspect-square rounded-2xl border-2 border-dashed border-white/10 flex items-center justify-center group hover:bg-white/5 transition-all"
                                                        >
                                                            <Plus className="w-6 h-6 text-black/10 group-hover:text-accent transition-colors" />
                                                        </button>
                                                    )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* 2. PRICING */}
                                {activeTab === 'pricing' && (
                                    <div className="space-y-10">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                            <div>
                                                <h2 className="text-2xl font-bold text-black uppercase tracking-tight mb-2">
                                                    Pricing List
                                                </h2>
                                                <p className="text-text-dim text-sm">
                                                    Define your stitching
                                                    charges for different
                                                    clothing categories.
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const updated = [
                                                        ...(userProfile?.pricing ||
                                                            []),
                                                        {
                                                            category:
                                                                'New Item',
                                                            price: 0,
                                                            isRange: false,
                                                            note: '',
                                                        },
                                                    ];
                                                    // We don't save immediately to allow the user to edit first
                                                    setUserProfile({
                                                        ...userProfile,
                                                        pricing: updated,
                                                    });
                                                }}
                                                className="px-6 py-3 bg-accent text-black rounded-xl text-[10px] font-bold uppercase tracking-widest accent-glow flex items-center gap-2 self-start md:self-auto"
                                            >
                                                <Plus className="w-4 h-4" /> Add
                                                Price Link
                                            </button>
                                        </div>

                                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 ">
                                            <AnimatePresence mode="popLayout">
                                                {userProfile?.pricing?.map(
                                                    (
                                                        item: any,
                                                        idx: number,
                                                    ) => (
                                                        <motion.div
                                                            layout
                                                            initial={{
                                                                opacity: 0,
                                                                y: 20,
                                                            }}
                                                            animate={{
                                                                opacity: 1,
                                                                y: 0,
                                                            }}
                                                            exit={{
                                                                opacity: 0,
                                                                scale: 0.95,
                                                            }}
                                                            key={idx}
                                                            className="glass-effect  rounded-[2rem] p-6 relative group hover:border-accent/30 transition-all border-2 border-amber-200"
                                                        >
                                                            <div className="flex items-start justify-between mb-6">
                                                                <div className="p-3 rounded-2xl bg-accent/10 border border-accent/20 text-accent group-hover:bg-accent group-hover:text-black transition-all ">
                                                                    <Tag className="w-5 h-5" />
                                                                </div>
                                                                <button
                                                                    onClick={() => {
                                                                        const updated =
                                                                            userProfile.pricing.filter(
                                                                                (
                                                                                    _: any,
                                                                                    i: number,
                                                                                ) =>
                                                                                    i !==
                                                                                    idx,
                                                                            );
                                                                        setUserProfile(
                                                                            {
                                                                                ...userProfile,
                                                                                pricing:
                                                                                    updated,
                                                                            },
                                                                        );
                                                                    }}
                                                                    className="p-2 text-text-dim hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>

                                                            <div className="space-y-5">
                                                                <div className="space-y-1.5">
                                                                    <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                                        Category
                                                                        Name
                                                                    </label>
                                                                    <input
                                                                        placeholder="e.g. Designer Blouse"
                                                                        value={
                                                                            item.category
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) => {
                                                                            const updated =
                                                                                [
                                                                                    ...userProfile.pricing,
                                                                                ];
                                                                            updated[
                                                                                idx
                                                                            ].category =
                                                                                e.target.value;
                                                                            setUserProfile(
                                                                                {
                                                                                    ...userProfile,
                                                                                    pricing:
                                                                                        updated,
                                                                                },
                                                                            );
                                                                        }}
                                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-black font-bold text-sm tracking-tight outline-none focus:border-accent/50 transition-all"
                                                                    />
                                                                </div>

                                                                <div className="space-y-3">
                                                                    <div className="flex items-center justify-between px-1">
                                                                        <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest">
                                                                            Pricing
                                                                            Mode
                                                                        </label>
                                                                        <button
                                                                            onClick={() => {
                                                                                const updated =
                                                                                    [
                                                                                        ...userProfile.pricing,
                                                                                    ];
                                                                                updated[
                                                                                    idx
                                                                                ].isRange =
                                                                                    !updated[
                                                                                        idx
                                                                                    ]
                                                                                        .isRange;
                                                                                if (
                                                                                    updated[
                                                                                        idx
                                                                                    ]
                                                                                        .isRange
                                                                                ) {
                                                                                    updated[
                                                                                        idx
                                                                                    ].minPrice =
                                                                                        updated[
                                                                                            idx
                                                                                        ]
                                                                                            .price ||
                                                                                        0;
                                                                                    updated[
                                                                                        idx
                                                                                    ].maxPrice =
                                                                                        (updated[
                                                                                            idx
                                                                                        ]
                                                                                            .price ||
                                                                                            0) +
                                                                                        500;
                                                                                }
                                                                                setUserProfile(
                                                                                    {
                                                                                        ...userProfile,
                                                                                        pricing:
                                                                                            updated,
                                                                                    },
                                                                                );
                                                                            }}
                                                                            className={cn(
                                                                                'text-[9px] font-bold px-2 py-1 rounded-lg border transition-all',
                                                                                item.isRange
                                                                                    ? 'bg-accent/10 border-accent/20 text-accent'
                                                                                    : 'bg-white/5 border-white/10 text-black/40',
                                                                            )}
                                                                        >
                                                                            {item.isRange
                                                                                ? 'Price Range'
                                                                                : 'Fixed Price'}
                                                                        </button>
                                                                    </div>

                                                                    {item.isRange ? (
                                                                        <div className="grid grid-cols-2 gap-3">
                                                                            <div className="relative">
                                                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20 font-mono text-sm">
                                                                                    ₹
                                                                                </span>
                                                                                <input
                                                                                    type="number"
                                                                                    placeholder="Min"
                                                                                    value={
                                                                                        item.minPrice
                                                                                    }
                                                                                    onChange={(
                                                                                        e,
                                                                                    ) => {
                                                                                        const updated =
                                                                                            [
                                                                                                ...userProfile.pricing,
                                                                                            ];
                                                                                        updated[
                                                                                            idx
                                                                                        ].minPrice =
                                                                                            Number(
                                                                                                e
                                                                                                    .target
                                                                                                    .value,
                                                                                            );
                                                                                        setUserProfile(
                                                                                            {
                                                                                                ...userProfile,
                                                                                                pricing:
                                                                                                    updated,
                                                                                            },
                                                                                        );
                                                                                    }}
                                                                                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-8 pr-4 py-3 text-black font-mono text-sm font-bold outline-none focus:border-accent/50"
                                                                                />
                                                                            </div>
                                                                            <div className="relative">
                                                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20 font-mono text-sm">
                                                                                    ₹
                                                                                </span>
                                                                                <input
                                                                                    type="number"
                                                                                    placeholder="Max"
                                                                                    value={
                                                                                        item.maxPrice
                                                                                    }
                                                                                    onChange={(
                                                                                        e,
                                                                                    ) => {
                                                                                        const updated =
                                                                                            [
                                                                                                ...userProfile.pricing,
                                                                                            ];
                                                                                        updated[
                                                                                            idx
                                                                                        ].maxPrice =
                                                                                            Number(
                                                                                                e
                                                                                                    .target
                                                                                                    .value,
                                                                                            );
                                                                                        setUserProfile(
                                                                                            {
                                                                                                ...userProfile,
                                                                                                pricing:
                                                                                                    updated,
                                                                                            },
                                                                                        );
                                                                                    }}
                                                                                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-8 pr-4 py-3 text-black font-mono text-sm font-bold outline-none focus:border-accent/50"
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="relative">
                                                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20 font-mono text-lg">
                                                                                ₹
                                                                            </span>
                                                                            <input
                                                                                type="number"
                                                                                placeholder="0.00"
                                                                                value={
                                                                                    item.price
                                                                                }
                                                                                onChange={(
                                                                                    e,
                                                                                ) => {
                                                                                    const updated =
                                                                                        [
                                                                                            ...userProfile.pricing,
                                                                                        ];
                                                                                    updated[
                                                                                        idx
                                                                                    ].price =
                                                                                        Number(
                                                                                            e
                                                                                                .target
                                                                                                .value,
                                                                                        );
                                                                                    setUserProfile(
                                                                                        {
                                                                                            ...userProfile,
                                                                                            pricing:
                                                                                                updated,
                                                                                        },
                                                                                    );
                                                                                }}
                                                                                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-4 text-black font-mono text-xl font-bold outline-none focus:border-accent focus:bg-white/10 transition-all"
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="space-y-1.5">
                                                                    <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                                        Special
                                                                        Note
                                                                        (Optional)
                                                                    </label>
                                                                    <input
                                                                        placeholder="e.g. Starting from, depends on design"
                                                                        value={
                                                                            item.note
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) => {
                                                                            const updated =
                                                                                [
                                                                                    ...userProfile.pricing,
                                                                                ];
                                                                            updated[
                                                                                idx
                                                                            ].note =
                                                                                e.target.value;
                                                                            setUserProfile(
                                                                                {
                                                                                    ...userProfile,
                                                                                    pricing:
                                                                                        updated,
                                                                                },
                                                                            );
                                                                        }}
                                                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-black/60 text-xs outline-none focus:border-accent/30 transition-all font-sans"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    ),
                                                )}
                                            </AnimatePresence>

                                            {(!userProfile?.pricing ||
                                                userProfile.pricing.length ===
                                                    0) && (
                                                <div className="col-span-full py-24 text-center border-2 border-dashed border-white/10 rounded-[3rem]">
                                                    <Tag className="w-12 h-12 text-black/5 mx-auto mb-4" />
                                                    <p className="text-text-dim text-sm italic">
                                                        No categories added to
                                                        your pricing list yet.
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {userProfile?.pricing?.length > 0 && (
                                            <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                                                <p className="text-xs text-text-dim max-w-sm italic">
                                                    <Zap className="w-3 h-3 inline mr-1 text-accent" />
                                                    Prices are clearly displayed
                                                    to customers. Make sure to
                                                    keep them competitive but
                                                    fair for your craftsmanship.
                                                </p>
                                                <button
                                                    disabled={updateLoading}
                                                    onClick={() =>
                                                        handleUpdatePricing(
                                                            userProfile.pricing,
                                                        )
                                                    }
                                                    className="w-full md:w-auto px-12 py-5 bg-emerald-500 text-black rounded-[2rem] text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)] flex items-center justify-center gap-3"
                                                >
                                                    {updateLoading ? (
                                                        <Clock className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Save className="w-4 h-4" />
                                                    )}
                                                    Commit Pricing List
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* 3. SHOWCASE WORK */}
                                {activeTab === 'portfolio' && (
                                    <div className="space-y-10">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                            <div>
                                                <h2 className="text-2xl font-bold text-black uppercase tracking-tight mb-2">
                                                    Showcase Work
                                                </h2>
                                                <p className="text-text-dim text-sm">
                                                    Visualize your craftsmanship
                                                    to build character and
                                                    client trust.
                                                </p>
                                            </div>
                                            <button
                                                onClick={() =>
                                                    setShowUploadForm(
                                                        !showUploadForm,
                                                    )
                                                }
                                                className={cn(
                                                    'px-8 py-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2',
                                                    showUploadForm
                                                        ? 'bg-white/5 border border-white/10 text-black'
                                                        : 'bg-accent text-black accent-glow hover:bg-accent/90',
                                                )}
                                            >
                                                {showUploadForm ? (
                                                    <LogOut className="w-4 h-4 rotate-90" />
                                                ) : (
                                                    <Plus className="w-4 h-4" />
                                                )}
                                                {showUploadForm
                                                    ? 'Cancel Upload'
                                                    : 'Upload New Work'}
                                            </button>
                                        </div>

                                        <AnimatePresence>
                                            {showUploadForm && (
                                                <motion.div
                                                    initial={{
                                                        opacity: 0,
                                                        height: 0,
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        height: 'auto',
                                                    }}
                                                    exit={{
                                                        opacity: 0,
                                                        height: 0,
                                                    }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="glass-effect glass-border rounded-[2.5rem] p-8 mb-10">
                                                        <div className="grid md:grid-cols-2 gap-10">
                                                            <div className="aspect-video md:aspect-square rounded-[2rem] bg-white/5 border-2 border-dashed border-white/10 flex flex-col items-center justify-center relative overflow-hidden group cursor-pointer">
                                                                {newPortfolio.image ? (
                                                                    <img
                                                                        src={
                                                                            newPortfolio.image
                                                                        }
                                                                        alt=""
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <>
                                                                        <Camera className="w-10 h-10 text-black/10 mb-4 group-hover:text-accent group-hover:scale-110 transition-all" />
                                                                        <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest text-center">
                                                                            Tap
                                                                            to
                                                                            select
                                                                            masterpiece
                                                                            image
                                                                            <br />
                                                                            <span className="text-accent/40 font-normal mt-1 block">
                                                                                HD
                                                                                High-res
                                                                                recommended
                                                                            </span>
                                                                        </p>
                                                                    </>
                                                                )}
                                                                <input
                                                                    type="file"
                                                                    accept="image/*"
                                                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                                                    onChange={(
                                                                        e,
                                                                    ) => {
                                                                        const file =
                                                                            e
                                                                                .target
                                                                                .files?.[0];
                                                                        if (
                                                                            file
                                                                        ) {
                                                                            const reader =
                                                                                new FileReader();
                                                                            reader.onloadend =
                                                                                () =>
                                                                                    setNewPortfolio(
                                                                                        {
                                                                                            ...newPortfolio,
                                                                                            image: reader.result as string,
                                                                                        },
                                                                                    );
                                                                            reader.readAsDataURL(
                                                                                file,
                                                                            );
                                                                        }
                                                                    }}
                                                                />
                                                            </div>

                                                            <div className="space-y-6 flex flex-col justify-center">
                                                                <div className="space-y-2">
                                                                    <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                                        Work
                                                                        Title /
                                                                        Category
                                                                    </label>
                                                                    <input
                                                                        placeholder="e.g. Silk Bridal Lehenga"
                                                                        value={
                                                                            newPortfolio.title
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            setNewPortfolio(
                                                                                {
                                                                                    ...newPortfolio,
                                                                                    title: e
                                                                                        .target
                                                                                        .value,
                                                                                },
                                                                            )
                                                                        }
                                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-black font-bold text-lg outline-none focus:border-accent/50 transition-all"
                                                                    />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                                        Craftsmanship
                                                                        Details
                                                                    </label>
                                                                    <textarea
                                                                        placeholder="Describe the fabric, design complexity, or special customizations done for the client."
                                                                        value={
                                                                            newPortfolio.description
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            setNewPortfolio(
                                                                                {
                                                                                    ...newPortfolio,
                                                                                    description:
                                                                                        e
                                                                                            .target
                                                                                            .value,
                                                                                },
                                                                            )
                                                                        }
                                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-black text-sm outline-none focus:border-accent/50 transition-all min-h-[120px] font-sans"
                                                                    />
                                                                </div>
                                                                <button
                                                                    onClick={
                                                                        handleAddPortfolio
                                                                    }
                                                                    disabled={
                                                                        !newPortfolio.image ||
                                                                        !newPortfolio.title ||
                                                                        updateLoading
                                                                    }
                                                                    className="w-full py-5 bg-accent text-black rounded-2xl text-xs font-bold uppercase tracking-widest accent-glow hover:bg-accent/90 disabled:opacity-50 transition-all"
                                                                >
                                                                    {updateLoading ? (
                                                                        <Clock className="w-4 h-4 animate-spin mx-auto" />
                                                                    ) : (
                                                                        'Publish Work to Portfolio'
                                                                    )}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                                            {userProfile?.portfolio?.map(
                                                (item: any) => (
                                                    <div
                                                        key={item._id}
                                                        className="group glass-effect glass-border rounded-[2.5rem] overflow-hidden flex flex-col"
                                                    >
                                                        <div className="aspect-[4/5] relative overflow-hidden">
                                                            <img
                                                                src={item.image}
                                                                alt=""
                                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                            />
                                                            <div className="absolute top-4 right-4 flex gap-2">
                                                                <button
                                                                    onClick={() =>
                                                                        handleDeletePortfolio(
                                                                            item._id,
                                                                        )
                                                                    }
                                                                    className="w-10 h-10 rounded-xl bg-black/50 backdrop-blur-md border border-white/10 text-black hover:bg-red-500 hover:border-red-500 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <div className="p-8 space-y-4">
                                                            <div className="space-y-1">
                                                                <span className="text-[10px] font-bold text-accent uppercase tracking-widest">
                                                                    Masterpiece
                                                                </span>
                                                                <h3 className="text-xl font-bold text-black uppercase tracking-tight line-clamp-1">
                                                                    {item.title ||
                                                                        'Untitiled Work'}
                                                                </h3>
                                                            </div>
                                                            <p className="text-text-dim text-xs leading-relaxed line-clamp-3 italic">
                                                                {item.description ||
                                                                    'No description provided for this craft.'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ),
                                            )}

                                            {(!userProfile?.portfolio ||
                                                userProfile.portfolio.length ===
                                                    0) && (
                                                <div className="col-span-full py-32 text-center glass-effect glass-border rounded-[3rem] border-dashed">
                                                    <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
                                                        <ImageIcon className="w-10 h-10 text-black/10" />
                                                    </div>
                                                    <h3 className="text-xl font-bold text-black uppercase tracking-tight mb-2">
                                                        No work uploaded yet
                                                    </h3>
                                                    <p className="text-text-dim text-sm max-w-sm mx-auto mb-8">
                                                        Your portfolio is the
                                                        strongest bridge of
                                                        trust between you and
                                                        your customers. Upload
                                                        your first work to start
                                                        building your legacy.
                                                    </p>
                                                    <button
                                                        onClick={() =>
                                                            setShowUploadForm(
                                                                true,
                                                            )
                                                        }
                                                        className="px-8 py-4 bg-white/5 border border-white/10 text-black rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all"
                                                    >
                                                        Start Uploading
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* 4. SHOP SETTINGS */}
                                {activeTab === 'availability' && (
                                    <div className="space-y-10">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div>
                                                <h2 className="text-2xl font-bold text-black uppercase tracking-tight mb-2">
                                                    Shop Settings
                                                </h2>
                                                <p className="text-text-dim text-sm">
                                                    Control your operational
                                                    status and service
                                                    offerings.
                                                </p>
                                            </div>
                                            <button
                                                onClick={() =>
                                                    handleUpdateSettings({
                                                        availability:
                                                            userProfile.availability,
                                                        serviceOptions:
                                                            userProfile.serviceOptions,
                                                        isAvailable:
                                                            userProfile.isAvailable,
                                                        serviceNotes:
                                                            userProfile.serviceNotes,
                                                    })
                                                }
                                                className="px-8 py-3 bg-accent text-black rounded-xl text-[10px] font-bold uppercase tracking-widest accent-glow flex items-center gap-2"
                                            >
                                                <Save className="w-4 h-4" />{' '}
                                                Save Operation Settings
                                            </button>
                                        </div>

                                        {/* Service Status Toggle */}
                                        <div className="glass-effect glass-border rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-accent/20">
                                            <div className="flex items-center gap-6">
                                                <div
                                                    className={cn(
                                                        'w-16 h-16 rounded-3xl flex items-center justify-center transition-all duration-500',
                                                        userProfile?.isAvailable
                                                            ? 'bg-emerald-500/10 text-emerald-400'
                                                            : 'bg-red-500/10 text-red-400',
                                                    )}
                                                >
                                                    {userProfile?.isAvailable ? (
                                                        <CheckCircle2 className="w-8 h-8" />
                                                    ) : (
                                                        <XCircle className="w-8 h-8" />
                                                    )}
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-black uppercase tracking-tight">
                                                        Service Status
                                                    </h3>
                                                    <p className="text-text-dim text-xs uppercase tracking-widest font-bold mt-1">
                                                        Current Status:{' '}
                                                        <span
                                                            className={
                                                                userProfile?.isAvailable
                                                                    ? 'text-emerald-400'
                                                                    : 'text-red-400'
                                                            }
                                                        >
                                                            {userProfile?.isAvailable
                                                                ? 'Online & Accepting Work'
                                                                : 'Offline / Not Accepting Work'}
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4 bg-white/5 rounded-2xl p-2 pr-6">
                                                <button
                                                    onClick={() =>
                                                        setUserProfile({
                                                            ...userProfile,
                                                            isAvailable:
                                                                !userProfile.isAvailable,
                                                        })
                                                    }
                                                    className={cn(
                                                        'w-16 h-8 rounded-full p-1 transition-all duration-300 relative',
                                                        userProfile?.isAvailable
                                                            ? 'bg-emerald-500'
                                                            : 'bg-white/20',
                                                    )}
                                                >
                                                    <div
                                                        className={cn(
                                                            'w-6 h-6 rounded-full bg-white transition-all duration-300 shadow-lg',
                                                            userProfile?.isAvailable
                                                                ? 'translate-x-8'
                                                                : 'translate-x-0',
                                                        )}
                                                    />
                                                </button>
                                                <span className="text-[10px] font-bold text-black uppercase tracking-widest">
                                                    {userProfile?.isAvailable
                                                        ? 'Available'
                                                        : 'Not Available'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-8">
                                            {/* Service Options */}
                                            <div className="glass-effect glass-border rounded-[2.5rem] p-8 space-y-8">
                                                <h3 className="text-xs font-bold text-black uppercase tracking-widest border-b border-white/10 pb-4 flex items-center gap-3 ">
                                                    <Truck className="w-4 h-4 text-accent" />{' '}
                                                    Service Options
                                                </h3>

                                                <div className="space-y-4 ">
                                                    {[
                                                        {
                                                            id: 'homePickup',
                                                            label: 'Home Pickup Available',
                                                            icon: MapPin,
                                                        },
                                                        {
                                                            id: 'deliverySupport',
                                                            label: 'Delivery Support Available',
                                                            icon: Package,
                                                        },
                                                        {
                                                            id: 'acceptsUrgent',
                                                            label: 'Accept Urgent Orders',
                                                            icon: Zap,
                                                        },
                                                    ].map((option) => (
                                                        <div
                                                            key={option.id}
                                                            className="flex items-center justify-between p-5 rounded-3xl border border-white/10 hover:border-accent/30 transition-all bg-fuchsia-200"
                                                        >
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                                                                    <option.icon className="w-5 h-5" />
                                                                </div>
                                                                <p className="text-sm font-bold text-black uppercase tracking-tight">
                                                                    {
                                                                        option.label
                                                                    }
                                                                </p>
                                                            </div>
                                                            <button
                                                                onClick={() => {
                                                                    const updated =
                                                                        {
                                                                            ...userProfile.serviceOptions,
                                                                            [option.id]:
                                                                                !userProfile
                                                                                    .serviceOptions[
                                                                                    option
                                                                                        .id
                                                                                ],
                                                                        };
                                                                    setUserProfile(
                                                                        {
                                                                            ...userProfile,
                                                                            serviceOptions:
                                                                                updated,
                                                                        },
                                                                    );
                                                                }}
                                                                className={cn(
                                                                    'w-12 h-6 rounded-full p-1 transition-all duration-300',
                                                                    userProfile
                                                                        ?.serviceOptions[
                                                                        option
                                                                            .id
                                                                    ]
                                                                        ? 'bg-accent'
                                                                        : 'bg-white/10',
                                                                )}
                                                            >
                                                                <div
                                                                    className={cn(
                                                                        'w-4 h-4 rounded-full bg-white transition-all duration-300',
                                                                        userProfile
                                                                            ?.serviceOptions[
                                                                            option
                                                                                .id
                                                                        ]
                                                                            ? 'translate-x-6'
                                                                            : 'translate-x-0',
                                                                    )}
                                                                />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="space-y-4 pt-4">
                                                    <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                        Special Instructions /
                                                        Notes
                                                    </p>
                                                    <textarea
                                                        placeholder="e.g. Measurements must be provided clearly. Delivery charges are extra based on location."
                                                        value={
                                                            userProfile?.serviceNotes ||
                                                            ''
                                                        }
                                                        onChange={(e) =>
                                                            setUserProfile({
                                                                ...userProfile,
                                                                serviceNotes:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-sm text-black placeholder:text-black/20 outline-none focus:border-accent/40 transition-all font-sans min-h-[120px]"
                                                    />
                                                </div>
                                            </div>

                                            {/* Availability Setup */}
                                            <div className="glass-effect glass-border rounded-[2.5rem] p-8 space-y-8">
                                                <h3 className="text-xs font-bold text-black uppercase tracking-widest border-b border-white/10 pb-4 flex items-center gap-3">
                                                    <Calendar className="w-4 h-4 text-accent" />{' '}
                                                    Availability Setup
                                                </h3>

                                                <div className="space-y-4">
                                                    <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                        Working Days
                                                    </p>
                                                    <div className="grid grid-cols-4 gap-2">
                                                        {[
                                                            'Monday',
                                                            'Tuesday',
                                                            'Wednesday',
                                                            'Thursday',
                                                            'Friday',
                                                            'Saturday',
                                                            'Sunday',
                                                        ].map((day) => {
                                                            const isActive =
                                                                userProfile?.availability?.workingDays?.includes(
                                                                    day,
                                                                );
                                                            return (
                                                                <button
                                                                    key={day}
                                                                    onClick={() => {
                                                                        const current =
                                                                            userProfile
                                                                                .availability
                                                                                .workingDays ||
                                                                            [];
                                                                        const updated =
                                                                            current.includes(
                                                                                day,
                                                                            )
                                                                                ? current.filter(
                                                                                      (
                                                                                          d: string,
                                                                                      ) =>
                                                                                          d !==
                                                                                          day,
                                                                                  )
                                                                                : [
                                                                                      ...current,
                                                                                      day,
                                                                                  ];
                                                                        setUserProfile(
                                                                            {
                                                                                ...userProfile,
                                                                                availability:
                                                                                    {
                                                                                        ...userProfile.availability,
                                                                                        workingDays:
                                                                                            updated,
                                                                                    },
                                                                            },
                                                                        );
                                                                    }}
                                                                    className={cn(
                                                                        'py-2 px-1 rounded-xl text-[9px] font-bold uppercase tracking-widest transition-all border',
                                                                        isActive
                                                                            ? 'bg-accent border-accent text-black shadow-lg'
                                                                            : 'bg-white/5 border-white/10 text-black/40',
                                                                    )}
                                                                >
                                                                    {day.slice(
                                                                        0,
                                                                        3,
                                                                    )}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                            Start Time
                                                        </p>
                                                        <input
                                                            type="time"
                                                            value={
                                                                userProfile
                                                                    ?.availability
                                                                    ?.workingHours
                                                                    ?.start
                                                            }
                                                            onChange={(e) =>
                                                                setUserProfile({
                                                                    ...userProfile,
                                                                    availability:
                                                                        {
                                                                            ...userProfile.availability,
                                                                            workingHours:
                                                                                {
                                                                                    ...userProfile
                                                                                        .availability
                                                                                        .workingHours,
                                                                                    start: e
                                                                                        .target
                                                                                        .value,
                                                                                },
                                                                        },
                                                                })
                                                            }
                                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-black font-mono font-bold focus:border-accent outline-none"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                            End Time
                                                        </p>
                                                        <input
                                                            type="time"
                                                            value={
                                                                userProfile
                                                                    ?.availability
                                                                    ?.workingHours
                                                                    ?.end
                                                            }
                                                            onChange={(e) =>
                                                                setUserProfile({
                                                                    ...userProfile,
                                                                    availability:
                                                                        {
                                                                            ...userProfile.availability,
                                                                            workingHours:
                                                                                {
                                                                                    ...userProfile
                                                                                        .availability
                                                                                        .workingHours,
                                                                                    end: e
                                                                                        .target
                                                                                        .value,
                                                                                },
                                                                        },
                                                                })
                                                            }
                                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-black font-mono font-bold focus:border-accent outline-none"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-4 pt-4">
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                            Order Capacity (Per
                                                            Week)
                                                        </p>
                                                        <span className="text-xl font-bold text-accent font-mono">
                                                            {userProfile
                                                                ?.availability
                                                                ?.orderCapacity ||
                                                                10}
                                                        </span>
                                                    </div>
                                                    <div className="relative pt-4">
                                                        <input
                                                            type="range"
                                                            min="1"
                                                            max="50"
                                                            step="1"
                                                            value={
                                                                userProfile
                                                                    ?.availability
                                                                    ?.orderCapacity ||
                                                                10
                                                            }
                                                            onChange={(e) =>
                                                                setUserProfile({
                                                                    ...userProfile,
                                                                    availability:
                                                                        {
                                                                            ...userProfile.availability,
                                                                            orderCapacity:
                                                                                parseInt(
                                                                                    e
                                                                                        .target
                                                                                        .value,
                                                                                ),
                                                                        },
                                                                })
                                                            }
                                                            className="w-full appearance-none bg-white/10 h-2 rounded-full outline-none transition-all accent-accent cursor-pointer"
                                                        />
                                                        <div className="flex justify-between mt-2">
                                                            <span className="text-[8px] font-bold text-black/20">
                                                                01
                                                            </span>
                                                            <span className="text-[8px] font-bold text-black/20">
                                                                50+
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex justify-end pt-6">
                                            <button
                                                disabled={updateLoading}
                                                onClick={() =>
                                                    handleUpdateSettings({
                                                        availability:
                                                            userProfile.availability,
                                                        serviceOptions:
                                                            userProfile.serviceOptions,
                                                        isAvailable:
                                                            userProfile.isAvailable,
                                                        serviceNotes:
                                                            userProfile.serviceNotes,
                                                    })
                                                }
                                                className="w-full md:w-auto px-12 py-5 bg-accent text-black rounded-[2rem] text-xs font-bold uppercase tracking-widest accent-glow hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-3"
                                            >
                                                {updateLoading ? (
                                                    <Clock className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <Save className="w-4 h-4" />
                                                )}
                                                Apply Shop Settings
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* 5. EDIT PROFILE */}
                                {activeTab === 'profile' && (
                                    <div className="space-y-10 max-w-3xl mx-auto">
                                        <div>
                                            <h2 className="text-2xl font-bold text-black uppercase tracking-tight mb-2">
                                                Edit Profile
                                            </h2>
                                            <p className="text-text-dim text-sm">
                                                Keep your professional identity
                                                up to date for potential
                                                customers.
                                            </p>
                                        </div>

                                        <div className="glass-effect glass-border rounded-[2.5rem] p-8 md:p-12 space-y-8">
                                            <div className="flex flex-col md:flex-row gap-10 items-center border-b border-white/5 pb-10">
                                                <div className="w-32 h-32 rounded-[2rem] overflow-hidden border-4 border-accent/20 relative group">
                                                    <img
                                                        src={
                                                            userProfile?.profileImage ||
                                                            'https://picsum.photos/seed/tailor/200/200'
                                                        }
                                                        alt=""
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                                        <Camera className="w-6 h-6 text-black" />
                                                    </div>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                                        onChange={(e) => {
                                                            const file =
                                                                e.target
                                                                    .files?.[0];
                                                            if (file) {
                                                                const reader =
                                                                    new FileReader();
                                                                reader.onloadend =
                                                                    () => {
                                                                        setUserProfile(
                                                                            {
                                                                                ...userProfile,
                                                                                profileImage:
                                                                                    reader.result as string,
                                                                            },
                                                                        );
                                                                    };
                                                                reader.readAsDataURL(
                                                                    file,
                                                                );
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                <div className="flex-1 space-y-4 text-center md:text-left">
                                                    <InputField
                                                        label="Full Name"
                                                        icon={UserIcon}
                                                        value={
                                                            userProfile?.fullName ||
                                                            ''
                                                        }
                                                        onChange={(e: any) =>
                                                            setUserProfile({
                                                                ...userProfile,
                                                                fullName:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                    <p className="text-text-dim text-xs font-bold uppercase tracking-widest">
                                                        Master Tailor Rank •
                                                        Member since{' '}
                                                        {new Date(
                                                            userProfile?.createdAt,
                                                        ).getFullYear()}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                        Professional Bio /
                                                        Description
                                                    </label>
                                                    <textarea
                                                        value={
                                                            userProfile?.bio ||
                                                            ''
                                                        }
                                                        onChange={(e) =>
                                                            setUserProfile({
                                                                ...userProfile,
                                                                bio: e.target
                                                                    .value,
                                                            })
                                                        }
                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-sm text-black focus:border-accent outline-none font-sans min-h-[120px] transition-all"
                                                        placeholder="Tell customers about your craftsmanship history, specialization, and why they should choose your shop."
                                                    />
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-6">
                                                    <InputField
                                                        label="City"
                                                        icon={MapPin}
                                                        value={
                                                            userProfile?.city
                                                        }
                                                        onChange={(e: any) =>
                                                            setUserProfile({
                                                                ...userProfile,
                                                                city: e.target
                                                                    .value,
                                                            })
                                                        }
                                                    />
                                                    <InputField
                                                        label="Years Experience"
                                                        icon={Layers}
                                                        type="number"
                                                        value={
                                                            userProfile?.experience
                                                        }
                                                        onChange={(e: any) =>
                                                            setUserProfile({
                                                                ...userProfile,
                                                                experience:
                                                                    Number(
                                                                        e.target
                                                                            .value,
                                                                    ),
                                                            })
                                                        }
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                                                        Full Workshop Address
                                                    </label>
                                                    <textarea
                                                        value={
                                                            userProfile?.fullAddress ||
                                                            ''
                                                        }
                                                        onChange={(e) =>
                                                            setUserProfile({
                                                                ...userProfile,
                                                                fullAddress:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-sm text-black focus:border-accent outline-none font-sans min-h-[100px] transition-all"
                                                        placeholder="Full address for measurements and pickups."
                                                    />
                                                </div>

                                                <div className="flex justify-end pt-4">
                                                    <button
                                                        disabled={updateLoading}
                                                        onClick={() =>
                                                            handleUpdateProfile(
                                                                userProfile,
                                                            )
                                                        }
                                                        className="px-12 py-4 bg-accent text-black rounded-xl text-xs font-bold uppercase tracking-widest accent-glow transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {updateLoading ? (
                                                            <Clock className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <Save className="w-4 h-4" />
                                                        )}
                                                        Save Profile Changes
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* 6. SELLER NETWORK */}
                                {activeTab === 'network' && (
                                    <div className="space-y-10">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div>
                                                <h2 className="text-2xl font-bold text-black uppercase tracking-tight mb-2">
                                                    Seller Network
                                                </h2>
                                                <p className="text-text-dim text-sm">
                                                    Manage business
                                                    relationships with fabric
                                                    and accessory suppliers.
                                                </p>
                                            </div>
                                        </div>

                                        {/* Summary Bar */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                            <div className="glass-effect glass-border rounded-[2rem] p-6 text-center">
                                                <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest mb-1">
                                                    Connected
                                                </p>
                                                <p className="text-3xl font-bold text-black tracking-tighter">
                                                    {
                                                        networkData.connected
                                                            .length
                                                    }
                                                </p>
                                            </div>
                                            <div className="glass-effect glass-border rounded-[2rem] p-6 text-center">
                                                <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest mb-1">
                                                    Pending
                                                </p>
                                                <p className="text-3xl font-bold text-accent tracking-tighter">
                                                    {
                                                        networkData.requests
                                                            .length
                                                    }
                                                </p>
                                            </div>
                                            <div className="glass-effect glass-border rounded-[2rem] p-6 text-center">
                                                <p className="text-[10px] font-bold text-text-dim uppercase tracking-widest mb-1">
                                                    Connected Users
                                                </p>
                                                <p className="text-3xl font-bold text-black tracking-tighter">
                                                    {
                                                        networkData.customers
                                                            .length
                                                    }
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid lg:grid-cols-3 gap-10">
                                            <div className="lg:col-span-2 space-y-12">
                                                {/* Incoming Requests */}
                                                {networkData.requests.length >
                                                    0 && (
                                                    <section className="space-y-6">
                                                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                                            <h3 className="text-xs font-bold text-black uppercase tracking-widest flex items-center gap-2">
                                                                <UserPlus className="w-4 h-4 text-accent" />{' '}
                                                                Incoming
                                                                Requests
                                                            </h3>
                                                            <span className="bg-accent/10 text-accent text-[10px] font-bold px-3 py-1 rounded-full">
                                                                {
                                                                    networkData
                                                                        .requests
                                                                        .length
                                                                }{' '}
                                                                New
                                                            </span>
                                                        </div>
                                                        <div className="space-y-4">
                                                            {networkData.requests.map(
                                                                (req) => (
                                                                    <div
                                                                        key={
                                                                            req._id
                                                                        }
                                                                        className="glass-effect glass-border rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-accent/20 transition-all"
                                                                    >
                                                                        <div className="flex items-center gap-5">
                                                                            <div className="w-14 h-14 rounded-[1.25rem] bg-accent/5 flex items-center justify-center text-accent ring-1 ring-accent/20">
                                                                                <Store className="w-6 h-6" />
                                                                            </div>
                                                                            <div>
                                                                                <h4 className="text-black font-bold text-lg leading-tight">
                                                                                    {req.businessName ||
                                                                                        req.shopName}
                                                                                </h4>
                                                                                <p className="text-xs text-text-dim font-bold uppercase tracking-widest mt-1">
                                                                                    {
                                                                                        req.name
                                                                                    }{' '}
                                                                                    •{' '}
                                                                                    {
                                                                                        req.city
                                                                                    }
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                        <div className="flex gap-3">
                                                                            <button
                                                                                onClick={() =>
                                                                                    handleNetworkAction(
                                                                                        'accept',
                                                                                        req._id,
                                                                                    )
                                                                                }
                                                                                className="px-6 py-3 bg-accent text-black rounded-xl text-[10px] font-bold uppercase tracking-widest accent-glow flex items-center gap-2"
                                                                            >
                                                                                <Check className="w-4 h-4" />{' '}
                                                                                Accept
                                                                            </button>
                                                                            <button
                                                                                onClick={() =>
                                                                                    handleNetworkAction(
                                                                                        'reject',
                                                                                        req._id,
                                                                                    )
                                                                                }
                                                                                className="px-6 py-3 bg-white/5 border border-white/10 text-text-dim hover:text-black rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2"
                                                                            >
                                                                                <X className="w-4 h-4" />{' '}
                                                                                Reject
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    </section>
                                                )}

                                                {/* Connected Sellers */}
                                                <section className="space-y-6">
                                                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                                        <h3 className="text-xs font-bold text-black uppercase tracking-widest flex items-center gap-2">
                                                            <Link className="w-4 h-4 text-accent" />{' '}
                                                            Professional Network
                                                        </h3>
                                                    </div>

                                                    {networkData.connected
                                                        .length > 0 ? (
                                                        <div className="grid md:grid-cols-2 gap-6">
                                                            {networkData.connected.map(
                                                                (seller) => (
                                                                    <div
                                                                        key={
                                                                            seller._id
                                                                        }
                                                                        className="group glass-effect border-2 border-accent/40 glass-border rounded-[2.5rem] p-8 space-y-6 transition-all bg-fuchsia-200"
                                                                    >
                                                                        <div className="flex justify-between items-start">
                                                                            <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-500/10 flex items-center justify-center text-indigo-400 ring-1 ring-indigo-500/20">
                                                                                <Store className="w-8 h-8" />
                                                                            </div>
                                                                            <button
                                                                                onClick={() =>
                                                                                    handleNetworkAction(
                                                                                        'disconnect',
                                                                                        seller._id,
                                                                                    )
                                                                                }
                                                                                className="w-10 h-10 rounded-xl bg-red-500/5 text-red-500/40 hover:bg-red-500 hover:text-black border border-red-500/10 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
                                                                            >
                                                                                <UserMinus className="w-5 h-5" />
                                                                            </button>
                                                                        </div>
                                                                        <div>
                                                                            <div className="flex items-center gap-2 mb-1">
                                                                                <h4 className="text-xl font-bold text-black uppercase tracking-tight">
                                                                                    {seller.businessName ||
                                                                                        seller.shopName}
                                                                                </h4>
                                                                                <span className="flex items-center gap-1 text-[10px] font-bold text-accent">
                                                                                    ★{' '}
                                                                                    {
                                                                                        seller.rating
                                                                                    }
                                                                                </span>
                                                                            </div>
                                                                            <p className="text-xs text-text-dim font-bold uppercase tracking-widest">
                                                                                {
                                                                                    seller.city
                                                                                }{' '}
                                                                                •
                                                                                Verified
                                                                                Supplier
                                                                            </p>
                                                                        </div>
                                                                        <button className="w-full py-4 bg-white/5 border border-white/10 text-black rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-accent hover:border-accent transition-all">
                                                                            View
                                                                            Full
                                                                            Profile
                                                                        </button>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className="py-24 text-center glass-effect glass-border rounded-[3rem] border-dashed">
                                                            <Users className="w-16 h-16 text-black/5 mx-auto mb-6" />
                                                            <h4 className="text-xl font-bold text-black uppercase tracking-tight mb-2">
                                                                No Connections
                                                                Yet
                                                            </h4>
                                                            <p className="text-text-dim text-sm max-w-xs mx-auto">
                                                                Build your
                                                                professional
                                                                legacy by
                                                                connecting with
                                                                top-rated
                                                                suppliers on the
                                                                platform.
                                                            </p>
                                                        </div>
                                                    )}
                                                </section>

                                                {/* Connected Users */}
                                                <section className="space-y-6">
                                                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                                        <h3 className="text-xs font-bold text-black uppercase tracking-widest flex items-center gap-2">
                                                            <Users className="w-4 h-4 text-accent" />{' '}
                                                            Connected Users
                                                        </h3>
                                                    </div>

                                                    {networkData.customers
                                                        .length > 0 ? (
                                                        <div className="grid md:grid-cols-2 gap-6">
                                                            {networkData.customers.map(
                                                                (customer) => (
                                                                    <div
                                                                        key={
                                                                            customer._id
                                                                        }
                                                                        className="glass-effect glass-border rounded-3xl p-6 space-y-3"
                                                                    >
                                                                        <div className="flex items-center gap-3">
                                                                            <img
                                                                                src={
                                                                                    customer.profileImage ||
                                                                                    `https://picsum.photos/seed/${customer._id}/80/80`
                                                                                }
                                                                                className="w-12 h-12 rounded-xl object-cover border border-white/10"
                                                                                referrerPolicy="no-referrer"
                                                                            />
                                                                            <div>
                                                                                <p className="text-black font-bold uppercase tracking-tight text-sm">
                                                                                    {customer.fullName ||
                                                                                        'User'}
                                                                                </p>
                                                                                <p className="text-[10px] text-text-dim font-bold tracking-wide">
                                                                                    Joined{' '}
                                                                                    {new Date(
                                                                                        customer.createdAt,
                                                                                    ).toLocaleDateString()}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                        <p className="text-[11px] text-text-dim font-medium flex items-center gap-2">
                                                                            <Mail className="w-3.5 h-3.5" />
                                                                            {customer.email ||
                                                                                'N/A'}
                                                                        </p>
                                                                        <p className="text-[11px] text-text-dim font-medium flex items-center gap-2">
                                                                            <Phone className="w-3.5 h-3.5" />
                                                                            {customer.phoneNumber ||
                                                                                'N/A'}
                                                                        </p>
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className="py-14 text-center glass-effect glass-border rounded-3xl border-dashed">
                                                            <Users className="w-10 h-10 text-black/10 mx-auto mb-3" />
                                                            <p className="text-[10px] font-bold uppercase tracking-widest text-text-dim">
                                                                No connected
                                                                users yet
                                                            </p>
                                                        </div>
                                                    )}
                                                </section>
                                            </div>

                                            {/* Discover Sellers Section */}
                                            <div className="space-y-8">
                                                <section className="glass-effect glass-border rounded-[2.5rem] p-8 space-y-6">
                                                    <h3 className="text-xs font-bold text-black uppercase tracking-widest flex items-center gap-2">
                                                        <Search className="w-4 h-4 text-accent" />{' '}
                                                        Discover Suppliers
                                                    </h3>

                                                    <div className="relative">
                                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20" />
                                                        <input
                                                            placeholder="Search by city or name..."
                                                            value={searchQuery}
                                                            onChange={(e) =>
                                                                setSearchQuery(
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm text-black focus:border-accent outline-none font-sans"
                                                        />
                                                    </div>

                                                    <div className="space-y-4">
                                                        {networkData.discovery
                                                            .filter((s) =>
                                                                (
                                                                    s.businessName ||
                                                                    s.shopName ||
                                                                    ''
                                                                )
                                                                    .toLowerCase()
                                                                    .includes(
                                                                        searchQuery.toLowerCase(),
                                                                    ),
                                                            )
                                                            .slice(
                                                                0,
                                                                showAllDiscovery
                                                                    ? undefined
                                                                    : 3,
                                                            )
                                                            .map((seller) => (
                                                                <div
                                                                    key={
                                                                        seller._id
                                                                    }
                                                                    className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all flex items-center justify-between"
                                                                >
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                                                                            <Building className="w-5 h-5 text-text-dim" />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-black font-bold text-sm leading-none mb-1">
                                                                                {seller.businessName ||
                                                                                    seller.shopName}
                                                                            </p>
                                                                            <p className="text-[10px] text-text-dim font-bold uppercase tracking-widest">
                                                                                {
                                                                                    seller.city
                                                                                }
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <button
                                                                        onClick={() =>
                                                                            handleNetworkAction(
                                                                                'request',
                                                                                seller._id,
                                                                            )
                                                                        }
                                                                        className="w-10 h-10 rounded-xl bg-accent/10 text-accent hover:bg-accent hover:text-black transition-all flex items-center justify-center ring-1 ring-accent/20"
                                                                    >
                                                                        <UserPlus className="w-5 h-5" />
                                                                    </button>
                                                                </div>
                                                            ))}

                                                        {networkData.discovery
                                                            .length > 3 && (
                                                            <button
                                                                onClick={() =>
                                                                    setShowAllDiscovery(
                                                                        !showAllDiscovery,
                                                                    )
                                                                }
                                                                className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-text-dim uppercase tracking-widest hover:text-black hover:bg-white/10 transition-all mt-2"
                                                            >
                                                                {showAllDiscovery
                                                                    ? 'Show Less'
                                                                    : `See All (${networkData.discovery.length})`}
                                                            </button>
                                                        )}
                                                    </div>
                                                </section>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* 8. SECURITY */}
                                {activeTab === 'security' && (
                                    <div className="space-y-10 max-w-xl mx-auto">
                                        <div>
                                            <h2 className="text-2xl font-bold text-black uppercase tracking-tight mb-2">
                                                Account Security
                                            </h2>
                                            <p className="text-text-dim text-sm">
                                                Keep your professional account
                                                safe and secure.
                                            </p>
                                        </div>

                                        <div className="glass-effect glass-border rounded-[2.5rem] p-8 md:p-12 space-y-8">
                                            <div className="space-y-6">
                                                <InputField
                                                    label="Phone Number"
                                                    icon={Phone}
                                                    value={
                                                        userProfile?.phoneNumber
                                                    }
                                                    placeholder="+1 234 567 890"
                                                />
                                                <div className="pt-4 border-t border-white/5 space-y-6">
                                                    <InputField
                                                        label="Current Password"
                                                        icon={Shield}
                                                        type="password"
                                                        placeholder="••••••••"
                                                    />
                                                    <InputField
                                                        label="New Password"
                                                        icon={Lock}
                                                        type="password"
                                                        placeholder="••••••••"
                                                    />
                                                    <InputField
                                                        label="Confirm New Password"
                                                        icon={Lock}
                                                        type="password"
                                                        placeholder="••••••••"
                                                    />
                                                </div>
                                                <div className="flex justify-end pt-4">
                                                    <button className="px-12 py-4 bg-white/5 border border-white/10 text-black rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 hover:border-white/20 transition-all">
                                                        Update Account Data
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </section>
                </div>
            </main>

            <Footer />
        </div>
    );
}

function InputField({
    label,
    icon: Icon,
    rightIcon,
    ...props
}: {
    label: string;
    icon: any;
    rightIcon?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div className="space-y-1.5 flex flex-col">
            <label className="text-[10px] font-bold text-text-dim uppercase tracking-widest ml-1">
                {label}
            </label>
            <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim group-focus-within:text-accent transition-colors">
                    <Icon className="w-4 h-4" />
                </div>
                <input
                    {...props}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-base text-black focus:border-accent focus:bg-white/10 outline-none transition-all placeholder:text-text-dim/40 font-sans tracking-tight"
                />
                {rightIcon && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-text-dim hover:text-black transition-colors">
                        {rightIcon}
                    </div>
                )}
            </div>
        </div>
    );
}
