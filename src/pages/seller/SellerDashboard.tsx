import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    LayoutDashboard,
    ShoppingBag,
    ArrowLeftRight,
    CreditCard,
    Users,
    BarChart3,
    Star,
    Settings,
    LogOut,
    Search,
    Bell,
    ChevronDown,
    Package,
    ArrowRight,
    TrendingUp,
    Plus,
    Edit2,
    Trash2,
    CheckCircle2,
    Eye,
    Filter,
    Menu,
    X,
    PlusCircle,
    Clock,
    Shirt,
    Camera,
    Loader2,
    Lock,
    ChevronLeft,
    ChevronRight,
    User as UserIcon,
    LayoutGrid,
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
} from 'recharts';
import { useNavigate, Link } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { getBrowserLocation } from '../../lib/location';

// --- TYPES ---
type MenuTab =
    | 'dashboard'
    | 'catalog'
    | 'requests'
    | 'credits'
    | 'customers'
    | 'reviews'
    | 'settings';

// --- MOCK DATA ---
// --- CONSTANTS ---
const CATEGORY_OPTIONS = [
    'Women Ethnic',
    'Women Casual',
    'Women Party',
    'Men Casual',
    'Men Formal',
    'Kids Ethnic',
    'Accessories',
];
const FABRIC_TYPE_OPTIONS = [
    'Cotton',
    'Silk',
    'Linen',
    'Wool',
    'Denim',
    'Rayon',
    'Polyester',
    'Nylon',
    'Georgette',
    'Chiffon',
    'Velvet',
    'Satin',
    'Net',
    'Organza',
    'Blend',
];
const WEIGHT_OPTIONS = ['Lightweight', 'Medium', 'Heavy'];
const THICKNESS_OPTIONS = ['Thin', 'Medium', 'Thick'];
const STRETCH_OPTIONS = ['Non-Stretch', '2-Way Stretch', '4-Way Stretch'];
const TRANSPARENCY_OPTIONS = ['Opaque', 'Semi-Transparent', 'Transparent'];
const PATTERN_OPTIONS = [
    'Solid',
    'Printed',
    'Striped',
    'Checked',
    'Floral',
    'Embroidered',
    'Textured',
    'Abstract',
];
const SUITABLE_FOR_OPTIONS = [
    'Shirts',
    'T-Shirts',
    'Dresses',
    'Sarees',
    'Kurtis',
    'Suits',
    'Jackets',
    'Upholstery',
    'Curtains',
];
const SEASON_OPTIONS = ['Summer', 'Winter', 'All Season'];
const GENDER_OPTIONS = ['Men', 'Women', 'Unisex', 'Kids'];

const CHART_DATA = [
    { name: 'Jan', tryons: 400, sales: 240 },
    { name: 'Feb', tryons: 600, sales: 300 },
    { name: 'Mar', tryons: 800, sales: 400 },
    { name: 'Apr', tryons: 1200, sales: 700 },
    { name: 'May', tryons: 1100, sales: 650 },
    { name: 'Jun', tryons: 1400, sales: 900 },
    { name: 'Jul', tryons: 1800, sales: 1200 },
];

const DASHBOARD_CHART_FALLBACK = [
    { name: 'Jan', users: 0, tryons: 0 },
    { name: 'Feb', users: 0, tryons: 0 },
    { name: 'Mar', users: 0, tryons: 0 },
    { name: 'Apr', users: 0, tryons: 0 },
    { name: 'May', users: 0, tryons: 0 },
    { name: 'Jun', users: 0, tryons: 0 },
    { name: 'Jul', users: 0, tryons: 0 },
];

const SELLER_PROFILE_CACHE_KEY = 'stitch_seller_profile_cache_v1';

const toSellerCacheSnapshot = (profile: any) => {
    if (!profile || typeof profile !== 'object') return null;

    // Keep cache payload intentionally compact to avoid localStorage quota issues.
    const profileImage =
        typeof profile.profileImage === 'string' &&
        !profile.profileImage.startsWith('data:')
            ? profile.profileImage
            : undefined;

    return {
        _id: profile._id,
        fullName: profile.fullName,
        businessName: profile.businessName,
        role: profile.role,
        city: profile.city,
        state: profile.state,
        country: profile.country,
        businessAddress: profile.businessAddress,
        locationLabel: profile.locationLabel,
        phoneNumber: profile.phoneNumber,
        storeDescription: profile.storeDescription,
        creditsPerNewUser: profile.creditsPerNewUser,
        profileImage,
        updatedAt: profile.updatedAt,
    };
};

const setCachedSellerProfile = (profile: any) => {
    try {
        const snapshot = toSellerCacheSnapshot(profile);
        if (!snapshot) return;
        localStorage.setItem(
            SELLER_PROFILE_CACHE_KEY,
            JSON.stringify(snapshot),
        );
    } catch {
        // If storage is full, clear only this cache entry and continue app flow.
        try {
            localStorage.removeItem(SELLER_PROFILE_CACHE_KEY);
        } catch {
            // no-op
        }
    }
};

const getCachedSellerProfile = () => {
    try {
        const cached = localStorage.getItem(SELLER_PROFILE_CACHE_KEY);
        if (!cached) return null;
        const parsed = JSON.parse(cached);
        return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
        return null;
    }
};

export default function SellerDashboard() {
    const [activeTab, setActiveTab] = useState<MenuTab>('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
    const [loading, setLoading] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const [user, setUser] = useState<any>(() => getCachedSellerProfile());
    const [message, setMessage] = useState<{
        type: 'success' | 'error';
        text: string;
    } | null>(null);

    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        // Basic role verification from token
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(window.atob(base64));

            if (payload.role !== 'seller') {
                navigate('/');
                return;
            }
        } catch (e) {
            console.error('Token decoding error:', e);
            localStorage.removeItem('stitch_token');
            navigate('/auth');
            return;
        }

        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        const token = localStorage.getItem('stitch_token');

        try {
            const profileRes = await fetch('/api/user/profile?lite=1', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (profileRes.status === 401) {
                localStorage.removeItem('stitch_token');
                navigate('/auth');
                return;
            }

            if (!profileRes.ok) {
                throw new Error('Failed to load profile');
            }

            const profileData = await profileRes.json();
            setUser(profileData);
            setCachedSellerProfile(profileData);
            setLoading(false);

            // Stats are non-blocking for first paint; fetch them after profile.
            const statsRes = await fetch('/api/seller/stats', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (statsRes.status === 401) {
                localStorage.removeItem('stitch_token');
                navigate('/auth');
                return;
            }

            if (statsRes.ok) {
                const statsData = await statsRes.json();
                setStats(statsData);
            }

            const fullProfileRes = await fetch('/api/user/profile', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (fullProfileRes.ok) {
                const fullProfileData = await fullProfileRes.json();
                setUser(fullProfileData);
                setCachedSellerProfile(fullProfileData);
            }
        } catch (err: any) {
            console.error('Dashboard fetch error:', err);
            showFeedback(
                'error',
                'Connection slow. some data might be missing.',
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth < 1024;
            setIsMobile(mobile);
            if (mobile) setIsSidebarOpen(false);
            else setIsSidebarOpen(true);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('stitch_token');
        window.location.href = '/';
    };

    const showFeedback = (type: 'success' | 'error', text: string) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleUpdatePhoto = () => fileInputRef.current?.click();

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
                        user?.locationLabel ||
                        user?.businessAddress ||
                        user?.city ||
                        '',
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Failed to update location');
            }

            setUser(data);
            setCachedSellerProfile(data);
            showFeedback('success', 'Location updated successfully');
        } catch (err: any) {
            showFeedback('error', err.message || 'Unable to update location');
        } finally {
            setLocationLoading(false);
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            showFeedback('error', 'File too large. Max 5MB.');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64String = reader.result as string;
            try {
                const token = localStorage.getItem('stitch_token');
                const res = await fetch('/api/user/profile', {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ profileImage: base64String }),
                });
                if (!res.ok) throw new Error('Update failed');
                const updatedUser = await res.json();
                setUser(updatedUser);
                setCachedSellerProfile(updatedUser);
                showFeedback('success', 'Profile photo updated');
            } catch (err: any) {
                showFeedback('error', err.message);
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="min-h-screen bg-black text-white flex overflow-hidden font-sans">
            {/* Sidebar */}
            <aside
                className={cn(
                    'fixed inset-y-0 left-0 bg-gray-900 border-r border-gray-800 z-[70] transition-all duration-300 ease-in-out lg:static lg:translate-x-0 shadow-xl',
                    isSidebarOpen
                        ? 'translate-x-0 w-72'
                        : '-translate-x-full lg:translate-x-0 w-0 lg:w-20',
                )}
            >
                <div className="flex flex-col h-full p-4 sm:p-6 overflow-hidden">
                    <Link
                        to="/"
                        className="flex items-center gap-2 mb-10 px-2 group transition-all shrink-0"
                    >
                        <div className="w-10 h-10 bg-rose-500 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/25 group-hover:scale-110 transition-transform">
                            <Shirt className="w-6 h-6 text-white" />
                        </div>
                        {isSidebarOpen && (
                            <span className="text-2xl font-bold tracking-tight text-white whitespace-nowrap">
                                Stitch<span className="text-rose-500">AI</span>
                            </span>
                        )}
                    </Link>

                    <nav className="flex-1 space-y-1">
                        <SidebarItem
                            icon={LayoutDashboard}
                            label="Dashboard"
                            id="dashboard"
                            active={activeTab}
                            onClick={setActiveTab}
                            collapsed={!isSidebarOpen}
                        />
                        <SidebarItem
                            icon={ShoppingBag}
                            label="Catalog"
                            id="catalog"
                            active={activeTab}
                            onClick={setActiveTab}
                            collapsed={!isSidebarOpen}
                        />
                        <SidebarItem
                            icon={ArrowLeftRight}
                            label="Try-On"
                            id="requests"
                            active={activeTab}
                            onClick={setActiveTab}
                            collapsed={!isSidebarOpen}
                        />
                        <SidebarItem
                            icon={CreditCard}
                            label="Credits"
                            id="credits"
                            active={activeTab}
                            onClick={setActiveTab}
                            collapsed={!isSidebarOpen}
                        />
                        <SidebarItem
                            icon={Users}
                            label="Customers"
                            id="customers"
                            active={activeTab}
                            onClick={setActiveTab}
                            collapsed={!isSidebarOpen}
                        />
                        <SidebarItem
                            icon={Star}
                            label="Reviews"
                            id="reviews"
                            active={activeTab}
                            onClick={setActiveTab}
                            collapsed={!isSidebarOpen}
                        />
                        <SidebarItem
                            icon={Settings}
                            label="Settings"
                            id="settings"
                            active={activeTab}
                            onClick={setActiveTab}
                            collapsed={!isSidebarOpen}
                        />
                    </nav>

                    <div className="mt-auto space-y-4">
                        {isSidebarOpen ? (
                            <div className="p-5 rounded-2xl bg-gray-800/50 border border-gray-700">
                                <div className="flex justify-between items-center mb-2.5">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                                        Credits Used
                                    </span>
                                    <span className="text-[10px] font-bold text-rose-500">
                                        84%
                                    </span>
                                </div>
                                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden mb-4">
                                    <div className="h-full bg-rose-500 w-[84%] rounded-full" />
                                </div>
                                <button className="w-full py-3 bg-gray-800 text-white border border-gray-700 rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-rose-500 hover:border-rose-500 transition-all">
                                    Add Credits
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2 mb-2">
                                <div className="w-1.5 h-16 bg-gray-800 rounded-full overflow-hidden relative">
                                    <div className="absolute bottom-0 w-full bg-rose-500 h-[84%]" />
                                </div>
                                <span className="text-[9px] font-bold text-rose-500">
                                    84%
                                </span>
                            </div>
                        )}
                        <button
                            onClick={handleLogout}
                            className={cn(
                                'w-full flex items-center text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all font-bold uppercase tracking-wider text-[10px]',
                                isSidebarOpen
                                    ? 'gap-4 px-5 py-4'
                                    : 'justify-center p-4',
                            )}
                        >
                            <LogOut className="w-5 h-5" />
                            {isSidebarOpen && 'Logout'}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden transition-all duration-300">
                {/* Top Navbar */}
                <header className="h-20 border-b border-gray-800 flex items-center justify-between px-6 lg:px-10 sticky top-0 bg-black/80 backdrop-blur-xl z-50">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2.5 bg-gray-800 border border-gray-700 hover:bg-gray-700 rounded-xl transition-all text-gray-400 group"
                        >
                            <Menu className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </button>
                        <div className="hidden md:flex items-center gap-3 bg-gray-800/50 border border-gray-700 px-4 py-2.5 rounded-xl w-96 transition-all group focus-within:border-rose-500/50 focus-within:ring-1 focus-within:ring-rose-500/50">
                            <Search className="w-4 h-4 text-gray-500 transition-colors group-focus-within:text-rose-500" />
                            <input
                                type="text"
                                placeholder="Search products, orders..."
                                className="bg-transparent border-none outline-none text-xs font-medium w-full text-white placeholder:text-gray-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <button
                            onClick={handleRefreshLocation}
                            disabled={locationLoading}
                            className="px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl hover:bg-gray-700 transition-all text-[10px] font-bold uppercase tracking-wider text-gray-300 disabled:opacity-60"
                        >
                            {locationLoading
                                ? 'Updating...'
                                : 'Update Location'}
                        </button>
                        <button className="relative p-2.5 bg-gray-800 border border-gray-700 rounded-xl hover:bg-gray-700 transition-all">
                            <Bell className="w-5 h-5 text-gray-400" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-gray-900" />
                        </button>
                        <div className="flex items-center gap-4 pl-6 border-l border-gray-800">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-white leading-none">
                                    {user?.businessName ||
                                        user?.fullName ||
                                        'Loading profile...'}
                                </p>
                                <p className="text-[9px] text-rose-500 font-bold uppercase tracking-wider mt-1.5 flex items-center justify-end gap-1.5">
                                    <CheckCircle2 className="w-2.5 h-2.5" />
                                    Seller
                                </p>
                            </div>
                            <div
                                className="relative group cursor-pointer"
                                onClick={handleUpdatePhoto}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    accept="image/*"
                                    className="hidden"
                                />
                                <div className="w-11 h-11 rounded-xl bg-gray-800 border border-gray-700 overflow-hidden shadow-md p-0.5 relative">
                                    {user?.profileImage ? (
                                        <img
                                            src={user.profileImage}
                                            alt="Avatar"
                                            className="w-full h-full object-cover rounded-[10px]"
                                        />
                                    ) : (
                                        <div className="w-full h-full rounded-[10px] bg-gray-700 flex items-center justify-center text-white font-bold text-xs uppercase">
                                            {String(
                                                user?.businessName ||
                                                    user?.fullName ||
                                                    'S',
                                            ).charAt(0)}
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-rose-500/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-[10px]">
                                        <Camera className="w-4 h-4 text-white" />
                                    </div>
                                </div>
                            </div>
                            <ChevronDown className="w-4 h-4 text-gray-500 cursor-pointer" />
                        </div>
                    </div>
                </header>

                {/* Viewport */}
                <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-10 custom-scrollbar bg-black">
                    {/* Toast Message */}
                    <AnimatePresence>
                        {message && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className={cn(
                                    'fixed top-24 right-10 z-[100] px-6 py-4 rounded-xl border font-bold text-[10px] uppercase tracking-wider shadow-2xl backdrop-blur-md',
                                    message.type === 'success'
                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                        : 'bg-rose-500/10 border-rose-500/20 text-rose-400',
                                )}
                            >
                                {message.text}
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {activeTab === 'dashboard' && (
                                <DashboardView stats={stats} />
                            )}
                            {activeTab === 'catalog' && (
                                <CatalogView showFeedback={showFeedback} />
                            )}
                            {activeTab === 'requests' && (
                                <RequestsView showFeedback={showFeedback} />
                            )}
                            {activeTab === 'credits' && <CreditsView />}
                            {activeTab === 'customers' && (
                                <CustomersView showFeedback={showFeedback} />
                            )}
                            {activeTab === 'reviews' && (
                                <ReviewsView showFeedback={showFeedback} />
                            )}
                            {activeTab === 'settings' && (
                                <SettingsView
                                    user={user}
                                    setUser={setUser}
                                    showFeedback={showFeedback}
                                />
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
}

// --- SUB-VIEWS ---

function DashboardView({ stats }: { stats: any }) {
    const engagementSeries =
        stats?.engagementSeries?.length > 0
            ? stats.engagementSeries
            : DASHBOARD_CHART_FALLBACK;

    return (
        <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black font-display uppercase tracking-tighter text-text-primary">
                        Operational Hub
                    </h1>
                    <p className="text-text-secondary text-[11px] font-black uppercase tracking-[3px] mt-1.5 anim-shine">
                        Real-time aggregate retail intelligence
                    </p>
                </div>
                {/* <button className="px-8 py-4 bg-accent text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-accent-hover hover:-translate-y-0.5 active:scale-[0.98] transition-all accent-glow">
                    Sync Intel Report
                </button> */}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <StatCard
                    title="Active Inventory"
                    value={stats?.totalProducts || '0'}
                    icon={Package}
                    color="from-indigo-600 to-indigo-700"
                />
                <StatCard
                    title="Total Try-Ons"
                    value={stats?.totalTryOns || '0'}
                    icon={ArrowLeftRight}
                    color="from-emerald-600 to-emerald-700"
                />
                <StatCard
                    title="Stitch Credits"
                    value={stats?.creditsUsed || '0'}
                    icon={CreditCard}
                    color="from-amber-500 to-amber-600"
                />
                <StatCard
                    title="User Reach"
                    value={stats?.activeUsers || '0'}
                    icon={Users}
                    color="from-rose-600 to-rose-700"
                />
            </div>

            <div className="space-y-8">
                <div className="bg-white border border-border-subtle rounded-[2.5rem] p-8 md:p-10 card-shadow relative overflow-hidden">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-xl font-black font-display uppercase  --font-display text-rose-500">
                                Engagement Stream
                            </h3>
                            <p className="text-text-muted text-[9px] font-black uppercase tracking-[3px] mt-1">
                                Try-on frequency analysis
                            </p>
                        </div>
                        <div className="flex gap-2.5">
                            <button className="px-4 py-2 bg-accent text-white text-[9px] font-black rounded-lg uppercase tracking-widest shadow-lg shadow-accent/20">
                                Weekly
                            </button>
                            <button className="px-4 py-2 bg-section-bg border border-border-subtle text-text-muted text-[9px] font-black rounded-lg uppercase tracking-widest hover:bg-border-subtle transition-all">
                                Monthly
                            </button>
                        </div>
                    </div>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                            minWidth={0}
                            minHeight={260}
                        >
                            <AreaChart data={engagementSeries}>
                                <defs>
                                    <linearGradient
                                        id="colorTryons"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="#F05A28"
                                            stopOpacity={0.15}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#F05A28"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                    <linearGradient
                                        id="colorUsers"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="#4A4A4A"
                                            stopOpacity={0.2}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#4A4A4A"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    stroke="#E8DCD0"
                                    strokeDasharray="4 6"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="name"
                                    tick={{ fill: '#6f6f6f', fontSize: 10 }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    tick={{ fill: '#6f6f6f', fontSize: 10 }}
                                    tickLine={false}
                                    axisLine={false}
                                    width={30}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#fff',
                                        border: '1px solid #E2E2E2',
                                        borderRadius: '16px',
                                        boxShadow:
                                            '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                    }}
                                    itemStyle={{
                                        color: '#1C1C1C',
                                        fontWeight: 800,
                                        fontSize: '10px',
                                        textTransform: 'uppercase',
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="tryons"
                                    stroke="#F05A28"
                                    strokeWidth={4}
                                    fillOpacity={1}
                                    fill="url(#colorTryons)"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="users"
                                    stroke="#4A4A4A"
                                    strokeWidth={2.5}
                                    fillOpacity={1}
                                    fill="url(#colorUsers)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

function CatalogView({ showFeedback }: { showFeedback: any }) {
    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [products, setProducts] = useState<any[]>([]);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [editingProduct, setEditingProduct] = useState<any>(null);

    const [pagination, setPagination] = useState({
        page: 1,
        pages: 1,
        total: 0,
    });

    const [productForm, setProductForm] = useState({
        name: '',
        category: '',
        fabricType: '',
        price: '',
        colors: [] as string[],
        fabricSize: '',
        weightCategory: '',
        thickness: '',
        stretchability: '',
        transparency: '',
        pattern: '',
        suitableFor: [] as string[],
        season: '',
        gender: '',
        stockQuantity: '',
        description: '',
        status: 'active',
        images: [] as string[],
    });

    const [previews, setPreviews] = useState<string[]>([]);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        fetchProducts(pagination.page);
    }, [pagination.page]);

    const [selectedViewProduct, setSelectedViewProduct] = useState<any>(null);
    const [detailsProduct, setDetailsProduct] = useState<any>(null);

    const fetchProducts = async (page: number) => {
        setIsDataLoading(true);
        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch(`/api/products?page=${page}&limit=8`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error('Failed to fetch products');
            const data = await res.json();
            setProducts(data.products);
            setPagination(data.pagination);
        } catch (err) {
            console.error(err);
            showFeedback('error', 'Failed to load catalog');
        } finally {
            setIsDataLoading(false);
        }
    };

    const resetForm = () => {
        setProductForm({
            name: '',
            category: '',
            fabricType: '',
            price: '',
            colors: [],
            fabricSize: '',
            weightCategory: '',
            thickness: '',
            stretchability: '',
            transparency: '',
            pattern: '',
            suitableFor: [],
            season: '',
            gender: '',
            stockQuantity: '',
            description: '',
            status: 'active',
            images: [],
        });
        setPreviews([]);
        setEditingProduct(null);
        setFormErrors({});
    };

    const handleEdit = (product: any) => {
        setEditingProduct(product);
        setProductForm({
            name: product.name,
            category: product.category,
            fabricType: product.fabricType,
            price: product.price.toString(),
            colors: product.colors || [],
            fabricSize: product.fabricSize || '',
            weightCategory: product.weightCategory || '',
            thickness: product.thickness || '',
            stretchability: product.stretchability || '',
            transparency: product.transparency || '',
            pattern: product.pattern || '',
            suitableFor: product.suitableFor || [],
            season: product.season || '',
            gender: product.gender || '',
            stockQuantity: product.stockQuantity?.toString() || '',
            description: product.description,
            status: product.status || 'active',
            images: product.images || [],
        });
        setPreviews(product.images || []);
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this product?'))
            return;

        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch(`/api/products/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error('Delete failed');
            showFeedback('success', 'Product deleted successfully');
            fetchProducts(pagination.page);
        } catch (err) {
            showFeedback('error', 'Failed to delete product');
        }
    };

    const handleInputChange = (e: any) => {
        const { name, value } = e.target;
        setProductForm((prev) => ({ ...prev, [name]: value }));
        if (formErrors[name]) {
            setFormErrors((prev) => {
                const next = { ...prev };
                delete next[name];
                return next;
            });
        }
    };

    const handleImageUpload = (files: FileList | null) => {
        if (!files) return;

        const newFiles = Array.from(files);
        if (productForm.images.length + newFiles.length > 5) {
            showFeedback('error', 'Maximum 5 images allowed');
            return;
        }

        newFiles.forEach((file) => {
            // Size check (Max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showFeedback(
                    'error',
                    `Image ${file.name} is too large (Max 5MB)`,
                );
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result as string;
                setProductForm((prev) => ({
                    ...prev,
                    images: [...prev.images, base64],
                }));
                setPreviews((prev) => [...prev, base64]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index: number) => {
        setProductForm((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index),
        }));
        setPreviews((prev) => prev.filter((_, i) => i !== index));
    };

    const validate = () => {
        const errors: Record<string, string> = {};
        if (!productForm.name) errors.name = 'Required';
        if (!productForm.category) errors.category = 'Required';
        if (!productForm.fabricType) errors.fabricType = 'Required';
        if (!productForm.price || Number(productForm.price) <= 0)
            errors.price = 'Invalid Price';
        if (productForm.colors.length === 0) errors.colors = 'Color required';
        if (!productForm.fabricSize) errors.fabricSize = 'Size required';
        if (productForm.images.length < 2) errors.images = 'Min 2 images';
        if (!productForm.description) errors.description = 'Required';

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setIsSubmitting(true);
        const token = localStorage.getItem('stitch_token');
        const method = editingProduct ? 'PATCH' : 'POST';
        const url = editingProduct
            ? `/api/products/${editingProduct._id}`
            : '/api/products';

        try {
            const res = await fetch(url, {
                method,
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(productForm),
            });

            if (!res.ok) throw new Error('Failed to save product');

            showFeedback(
                'success',
                editingProduct ? 'Product updated!' : 'Product published!',
            );
            setShowModal(false);
            resetForm();
            fetchProducts(pagination.page);
        } catch (err) {
            showFeedback('error', 'Failed to submut product');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Inventory Hub
                    </h1>
                    <p className="text-gray-500 text-[11px] font-medium uppercase tracking-wider mt-1">
                        Organize and publish your textiles
                    </p>
                </div>
                <button
                    onClick={() => {
                        resetForm();
                        setShowModal(true);
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-rose-500 text-white rounded-lg text-xs font-medium transition-all shadow-lg shadow-rose-500/20 hover:bg-rose-600"
                >
                    <PlusCircle className="w-4 h-4" /> Add Product
                </button>
            </div>

            {isDataLoading ? (
                <div className="flex items-center justify-center py-32">
                    <Loader2 className="w-10 h-10 text-rose-500 animate-spin" />
                </div>
            ) : products.length === 0 ? (
                <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-16 flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6 border border-gray-700">
                        <Package className="w-10 h-10 text-gray-600" />
                    </div>
                    <p className="text-xl font-bold text-white mb-2">
                        No Products Yet
                    </p>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-gray-500 max-w-xs">
                        Start by adding your first product to the catalog
                    </p>
                    <button
                        onClick={() => {
                            resetForm();
                            setShowModal(true);
                        }}
                        className="mt-8 px-8 py-3 bg-rose-500 text-white rounded-lg text-xs font-medium shadow-lg shadow-rose-500/20 hover:bg-rose-600"
                    >
                        Add First Product
                    </button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {products.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                onView={setSelectedViewProduct}
                                onShowDetails={setDetailsProduct}
                            />
                        ))}
                    </div>

                    <AnimatePresence>
                        {detailsProduct && (
                            <ProductDetailsModal
                                product={detailsProduct}
                                onClose={() => setDetailsProduct(null)}
                            />
                        )}
                    </AnimatePresence>

                    <AnimatePresence>
                        {selectedViewProduct && (
                            <ImageViewerModal
                                product={selectedViewProduct}
                                onClose={() => setSelectedViewProduct(null)}
                            />
                        )}
                    </AnimatePresence>

                    {pagination.pages > 1 && (
                        <div className="flex items-center justify-center gap-3 mt-8">
                            <button
                                disabled={pagination.page === 1}
                                onClick={() =>
                                    setPagination((prev) => ({
                                        ...prev,
                                        page: prev.page - 1,
                                    }))
                                }
                                className="p-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <div className="flex items-center gap-1.5 px-3">
                                {Array.from({ length: pagination.pages }).map(
                                    (_, i) => (
                                        <button
                                            key={i}
                                            onClick={() =>
                                                setPagination((prev) => ({
                                                    ...prev,
                                                    page: i + 1,
                                                }))
                                            }
                                            className={cn(
                                                'w-8 h-8 rounded-lg text-[10px] font-medium transition-all border',
                                                pagination.page === i + 1
                                                    ? 'bg-rose-500 border-rose-500 text-white'
                                                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700',
                                            )}
                                        >
                                            {i + 1}
                                        </button>
                                    ),
                                )}
                            </div>
                            <button
                                disabled={pagination.page === pagination.pages}
                                onClick={() =>
                                    setPagination((prev) => ({
                                        ...prev,
                                        page: prev.page + 1,
                                    }))
                                }
                                className="p-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Add/Edit Product Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-hidden">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="w-full max-w-4xl bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden relative shadow-2xl flex flex-col max-h-[90vh]"
                        >
                            <header className="p-5 border-b border-gray-800 flex items-center justify-between bg-gray-900">
                                <div>
                                    <h2 className="text-xl font-bold text-white">
                                        {editingProduct
                                            ? 'Edit Product'
                                            : 'Add New Product'}
                                    </h2>
                                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">
                                        Complete all details for better
                                        visibility
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-2 hover:bg-gray-800 rounded-lg transition-all"
                                >
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </header>

                            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-6">
                                {/* Basic Info Section */}
                                <section className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Package className="w-4 h-4 text-rose-500" />
                                            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                                                Basic Info
                                            </h3>
                                        </div>
                                        <div className="flex items-center gap-2 bg-gray-800 p-0.5 rounded-lg border border-gray-700">
                                            <button
                                                onClick={() =>
                                                    setProductForm((prev) => ({
                                                        ...prev,
                                                        status: 'active',
                                                    }))
                                                }
                                                className={cn(
                                                    'px-3 py-1 text-[9px] font-bold uppercase tracking-wider rounded-md transition-all',
                                                    productForm.status ===
                                                        'active'
                                                        ? 'bg-emerald-500 text-white'
                                                        : 'text-gray-500 hover:text-white',
                                                )}
                                            >
                                                Active
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setProductForm((prev) => ({
                                                        ...prev,
                                                        status: 'inactive',
                                                    }))
                                                }
                                                className={cn(
                                                    'px-3 py-1 text-[9px] font-bold uppercase tracking-wider rounded-md transition-all',
                                                    productForm.status ===
                                                        'inactive'
                                                        ? 'bg-rose-500 text-white'
                                                        : 'text-gray-500 hover:text-white',
                                                )}
                                            >
                                                Inactive
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <InputField
                                            label="Product Name"
                                            name="name"
                                            value={productForm.name}
                                            onChange={handleInputChange}
                                            placeholder="e.g. Premium Silk Red Fabric"
                                            error={formErrors.name}
                                        />
                                        <SelectField
                                            label="Category"
                                            name="category"
                                            value={productForm.category}
                                            options={CATEGORY_OPTIONS}
                                            onChange={handleInputChange}
                                            error={formErrors.category}
                                        />
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <SelectField
                                            label="Fabric Type"
                                            name="fabricType"
                                            value={productForm.fabricType}
                                            options={FABRIC_TYPE_OPTIONS}
                                            onChange={handleInputChange}
                                            error={formErrors.fabricType}
                                        />
                                        <InputField
                                            label="Price ($)"
                                            name="price"
                                            type="number"
                                            value={productForm.price}
                                            onChange={handleInputChange}
                                            placeholder="0.00"
                                            error={formErrors.price}
                                        />
                                    </div>
                                </section>

                                {/* Colors Section */}
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Filter className="w-4 h-4 text-rose-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                                            Colors
                                        </h3>
                                    </div>
                                    <ColorMultiPicker
                                        label="Available Colors"
                                        name="colors"
                                        value={productForm.colors}
                                        onChange={handleInputChange}
                                        error={formErrors.colors}
                                    />
                                </section>

                                {/* Fabric Details Section */}
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Shirt className="w-4 h-4 text-rose-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                                            Fabric Details
                                        </h3>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <InputField
                                            label="Fabric Size"
                                            name="fabricSize"
                                            value={productForm.fabricSize}
                                            onChange={handleInputChange}
                                            placeholder="e.g. 2.5m x 110cm"
                                            error={formErrors.fabricSize}
                                        />
                                        <SelectField
                                            label="Weight"
                                            name="weightCategory"
                                            value={productForm.weightCategory}
                                            options={WEIGHT_OPTIONS}
                                            onChange={handleInputChange}
                                        />
                                        <SelectField
                                            label="Thickness"
                                            name="thickness"
                                            value={productForm.thickness}
                                            options={THICKNESS_OPTIONS}
                                            onChange={handleInputChange}
                                        />
                                        <SelectField
                                            label="Stretchability"
                                            name="stretchability"
                                            value={productForm.stretchability}
                                            options={STRETCH_OPTIONS}
                                            onChange={handleInputChange}
                                        />
                                        <SelectField
                                            label="Transparency"
                                            name="transparency"
                                            value={productForm.transparency}
                                            options={TRANSPARENCY_OPTIONS}
                                            onChange={handleInputChange}
                                        />
                                        <SelectField
                                            label="Pattern"
                                            name="pattern"
                                            value={productForm.pattern}
                                            options={PATTERN_OPTIONS}
                                            onChange={handleInputChange}
                                        />
                                        <SelectField
                                            label="Season"
                                            name="season"
                                            value={productForm.season}
                                            options={SEASON_OPTIONS}
                                            onChange={handleInputChange}
                                        />
                                        <SelectField
                                            label="Gender"
                                            name="gender"
                                            value={productForm.gender}
                                            options={GENDER_OPTIONS}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </section>

                                {/* Suitable For Section */}
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <TrendingUp className="w-4 h-4 text-rose-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                                            Suitable For
                                        </h3>
                                    </div>
                                    <MultiSelectField
                                        label="Suitable For"
                                        name="suitableFor"
                                        value={productForm.suitableFor}
                                        options={SUITABLE_FOR_OPTIONS}
                                        onChange={handleInputChange}
                                    />
                                </section>

                                {/* Stock Section */}
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Package className="w-4 h-4 text-rose-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                                            Inventory
                                        </h3>
                                    </div>
                                    <InputField
                                        label="Stock Quantity"
                                        name="stockQuantity"
                                        type="number"
                                        value={productForm.stockQuantity}
                                        onChange={handleInputChange}
                                        placeholder="0"
                                    />
                                </section>

                                {/* Description Section */}
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Edit2 className="w-4 h-4 text-rose-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                                            Description
                                        </h3>
                                    </div>
                                    <InputField
                                        label="Description"
                                        name="description"
                                        isTextArea
                                        value={productForm.description}
                                        onChange={handleInputChange}
                                        placeholder="Describe the fabric's feel, fall, and recommended usage..."
                                        error={formErrors.description}
                                    />
                                </section>

                                {/* Images Section */}
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Camera className="w-4 h-4 text-rose-500" />
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                                            Images
                                        </h3>
                                    </div>
                                    <div
                                        className={cn(
                                            'border-2 border-dashed rounded-xl p-8 transition-all flex flex-col items-center justify-center text-center gap-3 bg-gray-800/30 relative group cursor-pointer',
                                            isDragging
                                                ? 'border-rose-500 bg-rose-500/5'
                                                : 'border-gray-700 hover:border-gray-600',
                                            formErrors.images
                                                ? 'border-rose-500'
                                                : '',
                                        )}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setIsDragging(true);
                                        }}
                                        onDragLeave={() => setIsDragging(false)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDragging(false);
                                            handleImageUpload(
                                                e.dataTransfer.files,
                                            );
                                        }}
                                        onClick={() =>
                                            document
                                                .getElementById('imageUpload')
                                                ?.click()
                                        }
                                    >
                                        <input
                                            id="imageUpload"
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) =>
                                                handleImageUpload(
                                                    e.target.files,
                                                )
                                            }
                                        />
                                        <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <Plus className="w-6 h-6 text-gray-500" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-white">
                                                Upload Images
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Min 2, Max 5 images (Drag &
                                                Drop)
                                            </p>
                                        </div>
                                    </div>
                                    {formErrors.images && (
                                        <p className="text-[10px] text-rose-500 font-medium uppercase tracking-wider">
                                            {formErrors.images}
                                        </p>
                                    )}

                                    {previews.length > 0 && (
                                        <div className="grid grid-cols-5 gap-3">
                                            {previews.map((src, i) => (
                                                <div
                                                    key={i}
                                                    className="aspect-square rounded-lg overflow-hidden relative group border border-gray-700"
                                                >
                                                    <img
                                                        src={src}
                                                        className="w-full h-full object-cover"
                                                        alt={`Preview ${i}`}
                                                    />
                                                    <button
                                                        onClick={() =>
                                                            removeImage(i)
                                                        }
                                                        className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            </div>

                            <footer className="p-5 border-t border-gray-800 flex gap-3 bg-gray-900">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs font-medium transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={isSubmitting}
                                    className="flex-[2] py-3 bg-rose-500 text-white rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 hover:bg-rose-600"
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                    )}
                                    {isSubmitting
                                        ? 'Saving...'
                                        : 'Save Product'}
                                </button>
                            </footer>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

function RequestsView() {
    const [fittings, setFittings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchFittings = async () => {
        setLoading(true);
        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch('/api/admin/try-ons', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setFittings(data);
            }
        } catch (err) {
            console.error('Error fetching fittings:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFittings();
    }, []);

    return (
        <div className="space-y-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black font-display uppercase italic tracking-tighter text-text-primary">
                        Fitting Network
                    </h1>
                    <p className="text-text-secondary text-[11px] font-black uppercase tracking-[3px] mt-1.5">
                        Real-time tracker of AI fashion transformations
                    </p>
                </div>
                <button
                    onClick={fetchFittings}
                    className="p-3.5 bg-white border border-border-subtle hover:bg-section-bg rounded-xl text-accent transition-all shadow-sm"
                >
                    <Loader2
                        className={cn('w-5 h-5', loading && 'animate-spin')}
                    />
                </button>
            </div>

            {loading ? (
                <div className="py-40 flex flex-col items-center justify-center gap-6">
                    <Loader2 className="w-16 h-16 text-accent animate-spin" />
                    <p className="text-[11px] font-black uppercase tracking-[6px] text-text-muted animate-pulse">
                        Syncing Visual Intelligence...
                    </p>
                </div>
            ) : fittings.length === 0 ? (
                <div className="bg-white border border-border-subtle rounded-[3rem] p-40 flex flex-col items-center text-center card-shadow">
                    <div className="w-24 h-24 bg-section-bg rounded-full flex items-center justify-center mb-8 border border-border-subtle">
                        <Shirt className="w-12 h-12 text-text-muted/20" />
                    </div>
                    <p className="text-2xl font-black text-text-primary mb-3 uppercase italic tracking-tighter font-display">
                        No Transformations Recorded
                    </p>
                    <p className="text-[11px] font-black uppercase tracking-[3px] text-text-muted">
                        Users have not yet engaged with your textile catalog for
                        AI virtual fittings.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {fittings.map((fitt) => (
                        <div
                            key={fitt._id}
                            className="bg-white rounded-[2.5rem] border border-border-subtle p-7 card-shadow-sm flex flex-col gap-8 group hover:card-shadow transition-all"
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center text-accent font-black border border-accent/20 italic shadow-sm">
                                        {fitt.userId?.fullName?.charAt(0) ||
                                            'U'}
                                    </div>
                                    <div>
                                        <h4 className="font-black text-text-primary tracking-tight italic uppercase">
                                            {fitt.userId?.fullName ||
                                                'Anonymous'}
                                        </h4>
                                        <p className="text-[10px] text-text-muted font-black uppercase tracking-widest mt-1 mb-3">
                                            Ref: {fitt._id.slice(-8)}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] px-3 py-1 bg-section-bg text-text-primary rounded-full border border-border-subtle font-black uppercase tracking-widest">
                                                {fitt.clothingType}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <span
                                    className={cn(
                                        'text-[9px] font-black uppercase px-3 py-1.5 rounded-full border tracking-widest',
                                        fitt.visibility === 'public'
                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                            : 'bg-neutral-50 text-text-muted border-neutral-200',
                                    )}
                                >
                                    {fitt.visibility}
                                </span>
                            </div>

                            <div className="aspect-square rounded-[2rem] bg-section-bg overflow-hidden relative border border-border-subtle card-shadow-inner">
                                {fitt.resultImage === 'HIDDEN_PRIVATE' ? (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-center p-10 italic bg-white/50 backdrop-blur-sm">
                                        <Lock className="w-12 h-12 text-text-muted/20 mb-6" />
                                        <p className="text-text-muted text-[10px] font-black uppercase tracking-widest leading-relaxed">
                                            Private Transformation
                                            <br />
                                            <span className="opacity-60 font-medium lowercase tracking-normal">
                                                Content visibility restricted by
                                                architect.
                                            </span>
                                        </p>
                                    </div>
                                ) : (
                                    <img
                                        src={fitt.resultImage}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                                        referrerPolicy="no-referrer"
                                    />
                                )}
                                <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/60 to-transparent">
                                    <div className="flex justify-between items-center">
                                        <span className="text-[11px] font-black text-white uppercase tracking-widest italic">
                                            {fitt.productId?.name}
                                        </span>
                                        <button className="p-2.5 bg-white/20 backdrop-blur-md text-white rounded-xl border border-white/30 hover:bg-accent transition-all shadow-xl">
                                            <Eye className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-text-muted">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4" />{' '}
                                    {new Date(fitt.createdAt).toLocaleString(
                                        [],
                                        {
                                            dateStyle: 'short',
                                            timeStyle: 'short',
                                        },
                                    )}
                                </div>
                                <div className="flex -space-x-3">
                                    <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white bg-white card-shadow-sm">
                                        <img
                                            src={fitt.fabricImage}
                                            className="w-full h-full object-cover"
                                            referrerPolicy="no-referrer"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function CreditsView() {
    return (
        <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black font-display uppercase italic tracking-tighter text-text-primary">
                        Capital Management
                    </h1>
                    <p className="text-text-secondary text-[11px] font-black uppercase tracking-[3px] mt-1.5">
                        Fuel your visual innovation pipeline
                    </p>
                </div>
                <div className="flex gap-4">
                    <div className="px-6 py-4 bg-white border border-border-subtle text-text-primary rounded-2xl font-black font-mono text-2xl shadow-sm flex items-center gap-3">
                        <span className="text-accent underline decoration-accent/30 underline-offset-8">
                            8,420
                        </span>
                        <span className="text-[10px] uppercase font-black tracking-widest text-text-muted">
                            Credits Available
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {[
                    {
                        name: 'Starter Asset',
                        amount: 100,
                        price: 29,
                        popular: false,
                        desc: 'For independent retailers',
                    },
                    {
                        name: 'Market Velocity',
                        amount: 500,
                        price: 99,
                        popular: true,
                        desc: 'Professional growth suite',
                    },
                    {
                        name: 'Legacy Scale',
                        amount: 2000,
                        price: 299,
                        popular: false,
                        desc: 'Enterprise manufacturing tier',
                    },
                ].map((pkg, i) => (
                    <div
                        key={i}
                        className={cn(
                            'p-12 rounded-[3rem] border flex flex-col items-center text-center relative overflow-hidden transition-all hover:translate-y-[-8px] group',
                            pkg.popular
                                ? 'bg-accent border-accent shadow-2xl shadow-accent/30 text-white'
                                : 'bg-white border-border-subtle card-shadow text-text-primary',
                        )}
                    >
                        {pkg.popular && (
                            <div className="absolute top-6 right-[-2.5rem] bg-white text-accent text-[9px] font-black uppercase tracking-widest py-1.5 px-12 rotate-45 shadow-lg">
                                Precision Tier
                            </div>
                        )}
                        <p
                            className={cn(
                                'text-[10px] font-black uppercase tracking-[4px] mb-10 italic',
                                pkg.popular ? 'text-white/70' : 'text-accent',
                            )}
                        >
                            {pkg.name}
                        </p>
                        <div className="relative mb-6">
                            <h4 className="text-6xl font-black italic tracking-tighter font-display uppercase group-hover:scale-110 transition-transform">
                                {pkg.amount}
                            </h4>
                        </div>
                        <p
                            className={cn(
                                'text-[11px] font-black uppercase tracking-[2px] mb-12',
                                pkg.popular
                                    ? 'text-white/80'
                                    : 'text-text-muted',
                            )}
                        >
                            {pkg.desc}
                        </p>
                        <div className="text-center mb-12">
                            <div className="flex items-start justify-center">
                                <span className="text-xl font-black mt-1">
                                    $
                                </span>
                                <span className="text-6xl font-black italic tracking-tighter font-display">
                                    {pkg.price}
                                </span>
                                <span className="text-[10px] font-black text-white/50 self-end mb-2 tracking-widest">
                                    /USD
                                </span>
                            </div>
                        </div>
                        <button
                            className={cn(
                                'w-full py-5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all shadow-xl',
                                pkg.popular
                                    ? 'bg-white text-accent hover:bg-neutral-50'
                                    : 'bg-accent text-white hover:bg-accent-hover shadow-accent/20',
                            )}
                        >
                            Manifest Credits
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function CustomersView() {
    const [connections, setConnections] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const fetchConnections = async () => {
        setLoading(true);
        const token = localStorage.getItem('stitch_token');
        try {
            const res = await fetch('/api/admin/connections', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setConnections(data);
            }
        } catch (err) {
            console.error('Error fetching connections:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConnections();
    }, []);

    const filtered = connections.filter(
        (c) =>
            c.fullName?.toLowerCase().includes(search.toLowerCase()) ||
            c.email?.toLowerCase().includes(search.toLowerCase()),
    );

    return (
        <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black font-display uppercase italic tracking-tighter text-text-primary">
                        Executive Registry
                    </h1>
                    <p className="text-text-secondary text-[11px] font-black uppercase tracking-[3px] mt-1.5">
                        Direct relationships with active fashion architects
                    </p>
                </div>
                <button
                    onClick={fetchConnections}
                    className="p-3.5 bg-white border border-border-subtle hover:bg-section-bg rounded-xl text-accent transition-all shadow-sm"
                >
                    <Loader2
                        className={cn('w-5 h-5', loading && 'animate-spin')}
                    />
                </button>
            </div>

            <div className="bg-white border border-border-subtle rounded-[2.5rem] overflow-hidden card-shadow">
                <div className="p-8 border-b border-border-subtle flex flex-col md:flex-row gap-6 items-center justify-between">
                    <div className="flex items-center gap-4 bg-section-bg border border-border-subtle px-6 py-4 rounded-2xl w-full md:w-96 shadow-inner">
                        <Search className="w-5 h-5 text-text-muted" />
                        <input
                            type="text"
                            placeholder="Locate Subscriber..."
                            className="bg-transparent border-none outline-none text-xs w-full text-text-primary font-medium placeholder:text-text-muted/40 uppercase tracking-widest placeholder:tracking-normal"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="px-6 py-3 bg-accent/5 border border-accent/10 text-accent rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                        {connections.length} Professional Connections
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="py-32 flex flex-col items-center justify-center gap-6">
                            <Loader2 className="w-16 h-16 text-accent animate-spin" />
                            <p className="text-[11px] font-black uppercase tracking-[6px] text-text-muted animate-pulse">
                                Scanning Global Architecture...
                            </p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="py-32 text-center">
                            <div className="w-20 h-20 bg-section-bg rounded-full flex items-center justify-center mx-auto mb-6 border border-border-subtle">
                                <Users className="w-10 h-10 text-text-muted/20" />
                            </div>
                            <p className="text-text-secondary text-[11px] font-black uppercase tracking-[3px]">
                                Registry Empty
                            </p>
                            <p className="text-[10px] text-text-muted/60 mt-2 lowercase">
                                No subscribers discovered matching your
                                criteria.
                            </p>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-section-bg border-b border-border-subtle text-[10px] font-black uppercase tracking-[3px] text-text-muted">
                                <tr>
                                    <th className="px-10 py-7 text-left">
                                        Architect
                                    </th>
                                    <th className="px-10 py-7 text-left">
                                        Internal Email
                                    </th>
                                    <th className="px-10 py-7 text-left">
                                        Contact
                                    </th>
                                    <th className="px-10 py-7 text-left">
                                        Onboarded
                                    </th>
                                    <th className="px-10 py-7 text-left">
                                        Network Span
                                    </th>
                                    <th className="px-10 py-7 text-right">
                                        Operations
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border-subtle">
                                {filtered.map((customer) => (
                                    <tr
                                        key={customer._id}
                                        className="group hover:bg-neutral-50/50 transition-all"
                                    >
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-4">
                                                <img
                                                    src={
                                                        customer.profileImage ||
                                                        `https://picsum.photos/seed/${customer._id}/40/40`
                                                    }
                                                    className="w-11 h-11 rounded-2xl object-cover transition-all border border-border-subtle shadow-sm group-hover:scale-105"
                                                    referrerPolicy="no-referrer"
                                                />
                                                <span className="font-black text-text-primary text-[13px] tracking-tight italic uppercase font-display">
                                                    {customer.fullName ||
                                                        'Stitch Artisan'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-6 text-xs text-text-muted font-medium">
                                            {customer.email}
                                        </td>
                                        <td className="px-10 py-6 text-xs text-text-muted font-medium">
                                            {customer.phoneNumber || 'N/A'}
                                        </td>
                                        <td className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-text-muted italic">
                                            {new Date(
                                                customer.createdAt,
                                            ).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric',
                                            })}
                                        </td>
                                        <td className="px-10 py-6">
                                            <span className="text-[10px] font-black uppercase bg-accent/5 text-accent px-3 py-1 rounded-full border border-accent/10 italic">
                                                {customer.connectedShops
                                                    ?.length || 0}{' '}
                                                Network Hubs
                                            </span>
                                        </td>
                                        <td className="px-10 py-6 text-right">
                                            <button className="p-3 bg-section-bg rounded-xl text-text-muted hover:text-accent hover:bg-white border border-transparent hover:border-accent/20 transition-all shadow-sm">
                                                <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

function AnalyticsView() {
    return (
        <div className="space-y-10">
            <div>
                <h1 className="text-3xl font-black font-display uppercase italic tracking-tighter text-text-primary">
                    Performance Spectrum
                </h1>
                <p className="text-text-secondary text-[11px] font-black uppercase tracking-[3px] mt-1.5">
                    Analyzing behavioral datasets and conversion velocity
                </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-10">
                <div className="bg-white border border-border-subtle rounded-[3rem] p-10 card-shadow h-[450px]">
                    <h3 className="text-xl font-black font-display uppercase tracking-tighter italic mb-10 text-text-primary">
                        Architectural Growth
                    </h3>
                    <ResponsiveContainer
                        width="100%"
                        height="80%"
                        minWidth={0}
                        minHeight={260}
                    >
                        <LineChart data={CHART_DATA}>
                            <CartesianGrid
                                stroke="#E8DCD0"
                                strokeDasharray="4 6"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="name"
                                tick={{ fill: '#6f6f6f', fontSize: 10 }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                tick={{ fill: '#6f6f6f', fontSize: 10 }}
                                tickLine={false}
                                axisLine={false}
                                width={30}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#ffffff',
                                    border: '1px solid #e2e2e2',
                                    borderRadius: '16px',
                                    fontSize: '10px',
                                    textTransform: 'uppercase',
                                    fontWeight: '900',
                                }}
                            />
                            <Line
                                type="stepAfter"
                                dataKey="sales"
                                stroke="#F05A28"
                                strokeWidth={4}
                                dot={{ fill: '#F05A28', r: 6 }}
                                activeDot={{
                                    r: 10,
                                    fill: '#F05A28',
                                    stroke: '#fff',
                                    strokeWidth: 3,
                                }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="bg-white border border-border-subtle rounded-[3rem] p-10 card-shadow h-[450px]">
                    <h3 className="text-xl font-black font-display uppercase tracking-tighter italic mb-10 text-text-primary">
                        Engagement Pipeline
                    </h3>
                    <div className="space-y-8">
                        <FunnelBar
                            label="Visits"
                            value="45.0k"
                            percent={100}
                            color="bg-accent"
                        />
                        <FunnelBar
                            label="Fittings"
                            value="12.5k"
                            percent={28}
                            color="bg-accent/80"
                        />
                        <FunnelBar
                            label="Shortlisted"
                            value="2.4k"
                            percent={5}
                            color="bg-accent/60"
                        />
                        <FunnelBar
                            label="Acquired"
                            value="980"
                            percent={2}
                            color="bg-accent/40"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

function ReviewsView() {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState<'chronological' | 'rating'>(
        'chronological',
    );

    const fetchReviews = async () => {
        setLoading(true);
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            setReviews([]);
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/seller/reviews', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error('Failed to fetch reviews');
            const data = await res.json();
            setReviews(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching seller reviews:', err);
            setReviews([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const sortedReviews = [...reviews].sort((a, b) => {
        if (sortBy === 'rating') {
            if (b.rating !== a.rating) return b.rating - a.rating;
        }
        return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    });

    const daysAgo = (createdAt: string) => {
        const diff = Date.now() - new Date(createdAt).getTime();
        const days = Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)));
        return `${days} day${days > 1 ? 's' : ''} ago`;
    };

    return (
        <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black font-display uppercase italic tracking-tighter text-text-primary">
                        Aura & Feedback
                    </h1>
                    <p className="text-text-secondary text-[11px] font-black uppercase tracking-[3px] mt-1.5">
                        Direct insights from the Stitch architecture network
                    </p>
                </div>
                <div className="flex bg-section-bg rounded-[1.25rem] p-1.5 items-center border border-border-subtle shadow-inner">
                    <button
                        onClick={() => setSortBy('chronological')}
                        className={cn(
                            'px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                            sortBy === 'chronological'
                                ? 'bg-white text-accent shadow-sm border border-border-subtle'
                                : 'text-text-muted hover:text-text-primary',
                        )}
                    >
                        Chronological
                    </button>
                    <button
                        onClick={() => setSortBy('rating')}
                        className={cn(
                            'px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                            sortBy === 'rating'
                                ? 'bg-white text-accent shadow-sm border border-border-subtle'
                                : 'text-text-muted hover:text-text-primary',
                        )}
                    >
                        Dominant Rating
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="py-24 flex flex-col items-center justify-center gap-4">
                    <Loader2 className="w-12 h-12 text-accent animate-spin" />
                    <p className="text-[10px] font-black uppercase tracking-[4px] text-text-muted">
                        Loading real reviews...
                    </p>
                </div>
            ) : sortedReviews.length === 0 ? (
                <div className="py-20 text-center bg-white border border-border-subtle rounded-[2.5rem] card-shadow-sm">
                    <Star className="w-16 h-16 text-text-muted/20 mx-auto mb-6" />
                    <p className="text-text-secondary text-lg font-medium">
                        No reviews yet for your products.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {sortedReviews.map((review) => (
                        <div
                            key={review._id}
                            className="bg-white border border-border-subtle rounded-[2.5rem] p-8 card-shadow-sm group hover:card-shadow transition-all flex flex-col h-full relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-accent opacity-[0.03] rounded-bl-[4rem]" />
                            <div className="flex justify-between items-start mb-8 relative z-10">
                                <div className="flex gap-4">
                                    {review.userImage ? (
                                        <img
                                            src={review.userImage}
                                            className="w-14 h-14 rounded-2xl object-cover border border-border-subtle shadow-sm transition-transform group-hover:scale-105"
                                            referrerPolicy="no-referrer"
                                        />
                                    ) : (
                                        <div className="w-14 h-14 rounded-2xl border border-border-subtle shadow-sm bg-section-bg flex items-center justify-center text-text-primary font-black uppercase">
                                            {String(
                                                review.userName || 'U',
                                            ).charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <h4 className="font-black text-text-primary italic tracking-tighter uppercase font-display text-lg">
                                            {review.userName}
                                        </h4>
                                        <div className="flex text-amber-400 gap-0.5 mt-1.5">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star
                                                    key={star}
                                                    className={cn(
                                                        'w-3.5 h-3.5',
                                                        star <= review.rating
                                                            ? 'fill-current'
                                                            : 'text-amber-200',
                                                    )}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <span className="text-[10px] text-text-muted font-black uppercase tracking-widest italic">
                                    {daysAgo(review.createdAt)}
                                </span>
                            </div>

                            <p className="text-sm text-text-secondary leading-relaxed mb-8 italic relative z-10 flex-1">
                                "{review.comment}"
                            </p>

                            <div className="flex items-center justify-between pt-6 border-t border-border-subtle">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-section-bg flex items-center justify-center border border-border-subtle">
                                        <Shirt className="w-5 h-5 text-text-muted" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-text-muted uppercase tracking-widest">
                                            Linked Asset
                                        </p>
                                        <p className="text-[11px] font-black text-text-primary uppercase tracking-tighter italic">
                                            {review.productName}
                                        </p>
                                    </div>
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">
                                    {review.likes?.length || 0} Likes
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function SettingsView({
    user,
    setUser,
    showFeedback,
}: {
    user: any;
    setUser: (u: any) => void;
    showFeedback: any;
}) {
    const [updating, setUpdating] = useState(false);
    const [formData, setFormData] = useState({
        businessName: user?.businessName || '',
        storeDescription: user?.storeDescription || '',
        businessAddress: user?.businessAddress || '',
        phoneNumber: user?.phoneNumber || '',
        creditsPerNewUser: user?.creditsPerNewUser || 10,
        profileImage: user?.profileImage || '',
    });

    const [shopBanners, setShopBanners] = useState<string[]>(
        user?.shopBanners || [],
    );
    const [bannerUpdating, setBannerUpdating] = useState(false);

    // Sync state if user prop changes
    useEffect(() => {
        if (user) {
            setFormData({
                businessName: user.businessName || '',
                storeDescription: user.storeDescription || '',
                businessAddress: user.businessAddress || '',
                phoneNumber: user.phoneNumber || '',
                creditsPerNewUser: user.creditsPerNewUser || 10,
                profileImage: user.profileImage || '',
            });
            setShopBanners(user.shopBanners || []);
        }
    }, [user]);

    const [pwData, setPwData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setUpdating(true);
        try {
            const token = localStorage.getItem('stitch_token');
            const normalizedPayload = {
                ...formData,
                creditsPerNewUser: Number(formData.creditsPerNewUser) || 0,
            };
            const res = await fetch('/api/user/profile', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(normalizedPayload),
            });
            if (!res.ok) throw new Error('Update failed');
            const updated = await res.json();
            setUser(updated);
            setCachedSellerProfile(updated);
            showFeedback('success', 'Business profile updated');
        } catch (err: any) {
            showFeedback('error', err.message);
        } finally {
            setUpdating(false);
        }
    };

    const handleUpdateShopSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        setBannerUpdating(true);
        try {
            const token = localStorage.getItem('stitch_token');
            const res = await fetch('/api/user/shop-settings', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ shopBanners }),
            });
            if (!res.ok) throw new Error('Update failed');
            const updated = await res.json();
            setUser(updated);
            setCachedSellerProfile(updated);
            showFeedback('success', 'Shop settings updated');
        } catch (err: any) {
            showFeedback('error', err.message);
        } finally {
            setBannerUpdating(false);
        }
    };

    const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        if (shopBanners.length + files.length > 5) {
            showFeedback('error', 'Maximum 5 banners allowed');
            return;
        }

        Array.from(files).forEach((file: File) => {
            // Size check (e.g., 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showFeedback(
                    'error',
                    `Image ${file.name} is too large (Max 5MB)`,
                );
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setShopBanners((prev) =>
                    [...prev, reader.result as string].slice(0, 5),
                );
            };
            reader.readAsDataURL(file);
        });
    };

    const handleProfileImageUpload = (
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            showFeedback('error', 'Profile image too large (Max 2MB)');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData((prev) => ({
                ...prev,
                profileImage: reader.result as string,
            }));
        };
        reader.readAsDataURL(file);
    };

    const removeBanner = (index: number) => {
        setShopBanners((prev) => prev.filter((_, i) => i !== index));
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (pwData.newPassword !== pwData.confirmPassword) {
            showFeedback('error', "New passwords don't match");
            return;
        }
        setUpdating(true);
        try {
            const token = localStorage.getItem('stitch_token');
            const res = await fetch('/api/user/change-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    currentPassword: pwData.currentPassword,
                    newPassword: pwData.newPassword,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Reset failed');
            showFeedback('success', 'Password reset successfully');
            setPwData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });
        } catch (err: any) {
            showFeedback('error', err.message);
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-white">
                        Operational Hub
                    </h1>
                    <p className="text-gray-500 text-[11px] font-bold uppercase tracking-[3px] mt-1.5">
                        Real-time aggregate retail intelligence
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <StatCard
                    title="Active Inventory"
                    value={stats?.totalProducts || '0'}
                    icon={Package}
                />
                <StatCard
                    title="Total Try-Ons"
                    value={stats?.totalTryOns || '0'}
                    icon={ArrowLeftRight}
                />
                <StatCard
                    title="Stitch Credits"
                    value={stats?.creditsUsed || '0'}
                    icon={CreditCard}
                />
                <StatCard
                    title="User Reach"
                    value={stats?.activeUsers || '0'}
                    icon={Users}
                />
            </div>

            <div className="space-y-8">
                <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-8 md:p-10 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-xl font-bold text-white">
                                Engagement Stream
                            </h3>
                            <p className="text-gray-500 text-[9px] font-bold uppercase tracking-[3px] mt-1">
                                Try-on frequency analysis
                            </p>
                        </div>
                        <div className="flex gap-2.5">
                            <button className="px-4 py-2 bg-rose-500 text-white text-[9px] font-bold rounded-lg uppercase tracking-wider shadow-lg shadow-rose-500/20">
                                Weekly
                            </button>
                            <button className="px-4 py-2 bg-gray-800 border border-gray-700 text-gray-400 text-[9px] font-bold rounded-lg uppercase tracking-wider hover:bg-gray-700 transition-all">
                                Monthly
                            </button>
                        </div>
                    </div>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                            minWidth={0}
                            minHeight={260}
                        >
                            <AreaChart data={engagementSeries}>
                                <defs>
                                    <linearGradient
                                        id="colorTryons"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="#e11d48"
                                            stopOpacity={0.3}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#e11d48"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                    <linearGradient
                                        id="colorUsers"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="#6b7280"
                                            stopOpacity={0.2}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#6b7280"
                                            stopOpacity={0}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid
                                    stroke="#1f1f1f"
                                    strokeDasharray="4 6"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="name"
                                    tick={{ fill: '#6b7280', fontSize: 10 }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    tick={{ fill: '#6b7280', fontSize: 10 }}
                                    tickLine={false}
                                    axisLine={false}
                                    width={30}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1a1a1a',
                                        border: '1px solid #2a2a2a',
                                        borderRadius: '12px',
                                        boxShadow:
                                            '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                                        color: '#fff',
                                    }}
                                    itemStyle={{
                                        color: '#fff',
                                        fontWeight: 800,
                                        fontSize: '10px',
                                        textTransform: 'uppercase',
                                    }}
                                    labelStyle={{
                                        color: '#9ca3af',
                                        fontSize: '10px',
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="tryons"
                                    stroke="#e11d48"
                                    strokeWidth={4}
                                    fillOpacity={1}
                                    fill="url(#colorTryons)"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="users"
                                    stroke="#6b7280"
                                    strokeWidth={2.5}
                                    fillOpacity={1}
                                    fill="url(#colorUsers)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- HELPERS ---

function SidebarItem({
    icon: Icon,
    label,
    id,
    active,
    onClick,
    collapsed,
}: {
    icon: any;
    label: string;
    id: MenuTab;
    active: MenuTab;
    onClick: (id: MenuTab) => void;
    collapsed?: boolean;
}) {
    const isActive = active === id;
    return (
        <button
            onClick={() => onClick(id)}
            className={cn(
                'w-full flex items-center transition-all font-bold uppercase tracking-wider text-[10px] relative',
                collapsed
                    ? 'justify-center p-4 rounded-xl'
                    : 'gap-4 px-6 py-4 rounded-xl',
                isActive
                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                    : 'text-gray-500 hover:text-white hover:bg-gray-800/50',
            )}
        >
            <Icon
                className={cn(
                    'w-5 h-5 shrink-0 transition-transform',
                    !isActive && 'group-hover:scale-110',
                    isActive ? 'text-white' : 'text-gray-500',
                )}
            />
            {!collapsed && label}
        </button>
    );
}

function MultiSelectField({
    label,
    options,
    value,
    onChange,
    name,
    error,
    disabled,
}: any) {
    const toggleOption = (option: string) => {
        const newValue = value.includes(option)
            ? value.filter((v: string) => v !== option)
            : [...value, option];
        onChange({ target: { name, value: newValue } });
    };

    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    {label}
                </label>
                {error && (
                    <span className="text-[10px] text-rose-500 font-bold uppercase animate-pulse">
                        {error}
                    </span>
                )}
            </div>
            <div className="flex flex-wrap gap-2">
                {options.map((opt: string) => (
                    <button
                        key={opt}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleOption(opt)}
                        className={cn(
                            'px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border',
                            value.includes(opt)
                                ? 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-500/20'
                                : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:text-white hover:bg-gray-700',
                        )}
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
}

function ColorMultiPicker({ label, value, onChange, name, error }: any) {
    const [pickerValue, setPickerValue] = useState('#6366f1');

    const addColor = () => {
        if (!value.includes(pickerValue)) {
            onChange({ target: { name, value: [...value, pickerValue] } });
        }
    };

    const removeColor = (color: string) => {
        onChange({
            target: { name, value: value.filter((c: string) => c !== color) },
        });
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    {label}
                </label>
                {error && (
                    <span className="text-[10px] text-rose-500 font-bold uppercase animate-pulse">
                        {error}
                    </span>
                )}
            </div>
            <div className="flex items-center gap-4">
                <div className="flex-1 flex items-center gap-3 bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3">
                    <input
                        type="color"
                        value={pickerValue}
                        onChange={(e) => setPickerValue(e.target.value)}
                        className="w-10 h-10 rounded-lg bg-transparent border-none cursor-pointer"
                    />
                    <input
                        type="text"
                        value={pickerValue}
                        onChange={(e) => setPickerValue(e.target.value)}
                        className="bg-transparent border-none outline-none text-xs w-full font-mono text-white placeholder:text-gray-500"
                    />
                    <button
                        type="button"
                        onClick={addColor}
                        className="p-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
            </div>
            <div className="flex flex-wrap gap-3 mt-2">
                {value.map((color: string) => (
                    <div key={color} className="group relative">
                        <div
                            className="w-10 h-10 rounded-xl border border-gray-700 shadow-lg"
                            style={{ backgroundColor: color }}
                        />
                        <button
                            onClick={() => removeColor(color)}
                            className="absolute -top-2 -right-2 bg-rose-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-600"
                        >
                            <X className="w-2.5 h-2.5" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

function StatCard({ title, value, change, icon: Icon, color }: any) {
    return (
        <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-800 relative overflow-hidden group hover:border-rose-500/50 hover:-translate-y-0.5 transition-all">
            <div
                className={cn(
                    'absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-bl-[4rem] group-hover:bg-rose-500/10 transition-opacity',
                )}
            />
            <div className="flex items-center justify-between mb-6 relative z-10">
                <div className="w-12 h-12 bg-rose-500/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6 text-rose-500" />
                </div>
                <div className="flex flex-col items-end">
                    {change ? (
                        <div className="inline-flex items-center text-[10px] font-bold text-emerald-400 gap-1.5 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                            <TrendingUp className="w-3.5 h-3.5" /> {change}
                        </div>
                    ) : null}
                </div>
            </div>
            <div className="relative z-10">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                    {title}
                </h4>
                <div className="text-2xl font-bold text-white">{value}</div>
            </div>
        </div>
    );
}

function FunnelBar({ label, value, percent, color }: any) {
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-white uppercase tracking-wider">
                    {label}
                </span>
                <span className="text-gray-500 font-mono">
                    {value} ({percent}%)
                </span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                    className={cn(
                        'h-full rounded-full bg-rose-500 transition-all duration-500',
                        color,
                    )}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
}

function ProductCard({
    product,
    onEdit,
    onDelete,
    onView,
    onShowDetails,
}: any) {
    const [currentImgIndex, setCurrentImgIndex] = useState(0);

    useEffect(() => {
        if (!product.images || product.images.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentImgIndex((prev) => (prev + 1) % product.images.length);
        }, 4000);

        return () => clearInterval(interval);
    }, [product.images]);

    return (
        <div className="group bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden hover:border-rose-500/50 hover:-translate-y-1 transition-all relative">
            <div
                className="aspect-[3/4] overflow-hidden relative cursor-zoom-in group"
                onClick={() => onView(product)}
            >
                {/* Try-On Count Badge */}
                {product.tryOnCount > 0 && (
                    <div className="absolute top-4 left-4 z-20 px-3 py-1.5 bg-rose-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider pointer-events-none shadow-xl flex items-center gap-1.5">
                        <Shirt className="w-3 h-3" /> {product.tryOnCount}{' '}
                        Fittings
                    </div>
                )}
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.img
                        key={currentImgIndex}
                        initial={{ opacity: 0, scale: 1.1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 1.8, ease: 'circOut' }}
                        src={
                            product.images[currentImgIndex] ||
                            'https://picsum.photos/seed/fabric/400/500'
                        }
                        alt={product.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                    />
                </AnimatePresence>

                {/* Progress Indicators */}
                {product.images?.length > 1 && (
                    <div className="absolute bottom-6 inset-x-8 flex gap-1.5 z-10">
                        {product.images.map((_: any, i: number) => (
                            <div
                                key={i}
                                className="flex-1 h-0.5 bg-white/20 rounded-full overflow-hidden"
                            >
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{
                                        width:
                                            i === currentImgIndex
                                                ? '100%'
                                                : i < currentImgIndex
                                                  ? '100%'
                                                  : '0%',
                                    }}
                                    className="h-full bg-white"
                                    transition={{
                                        duration:
                                            i === currentImgIndex ? 4 : 0.5,
                                        ease: 'linear',
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                )}

                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-gray-700 z-10">
                    <p
                        className={cn(
                            'text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5',
                            product.status === 'active'
                                ? 'text-emerald-400'
                                : 'text-rose-400',
                        )}
                    >
                        <span
                            className={cn(
                                'w-1.5 h-1.5 rounded-full',
                                product.status === 'active'
                                    ? 'bg-emerald-400 animate-pulse'
                                    : 'bg-rose-400',
                            )}
                        />
                        {product.status}
                    </p>
                </div>
            </div>
            <div className="p-6">
                <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider mb-1">
                    {product.subCategory || product.category}
                </p>
                <h3 className="text-lg font-bold text-white mb-4 line-clamp-1">
                    {product.name}
                </h3>
                <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                    <div className="flex flex-col">
                        <span className="text-gray-500 text-[9px] font-bold uppercase tracking-wider mb-0.5">
                            Retail Value
                        </span>
                        <span className="text-xl font-bold text-white">
                            ${product.price}
                        </span>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onShowDetails(product);
                            }}
                            className="p-2.5 bg-gray-800 hover:bg-emerald-500/10 text-gray-400 hover:text-emerald-400 rounded-lg transition-all border border-gray-700 hover:border-emerald-500/30"
                            title="See Details"
                        >
                            <Eye className="w-4 h-4" />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit(product);
                            }}
                            className="p-2.5 bg-gray-800 hover:bg-rose-500 text-gray-400 hover:text-white rounded-lg transition-all border border-gray-700 hover:border-rose-500"
                        >
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete(product._id);
                            }}
                            className="p-2.5 bg-gray-800 hover:bg-rose-500 text-gray-400 hover:text-white rounded-lg transition-all border border-gray-700 hover:border-rose-500"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ProductDetailsModal({
    product,
    onClose,
}: {
    product: any;
    onClose: () => void;
}) {
    if (!product) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl overflow-hidden">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="w-full max-w-4xl bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden relative shadow-2xl flex flex-col max-h-[90vh]"
            >
                <header className="p-6 border-b border-gray-800 flex items-center justify-between bg-gray-900">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20">
                            <Package className="w-6 h-6 text-rose-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white leading-tight">
                                {product.name}
                            </h2>
                            <div className="flex items-center gap-3 mt-1.5">
                                <span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold px-2 py-0.5 bg-gray-800 rounded-md border border-gray-700">
                                    {product.category}
                                </span>
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-600" />
                                <span className="text-[10px] text-rose-500 uppercase tracking-wider font-bold">
                                    {product.fabricType}
                                </span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-800 rounded-xl transition-all border border-transparent hover:border-gray-700 group"
                    >
                        <X className="w-5 h-5 text-gray-500 group-hover:text-rose-500 transition-colors" />
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-8">
                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Visuals */}
                        <div className="space-y-4">
                            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-gray-800 relative group bg-gray-800">
                                <img
                                    src={product.images[0]}
                                    className="w-full h-full object-cover"
                                    alt=""
                                />
                                <div className="absolute top-4 right-4 bg-rose-500 text-white px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-xl">
                                    ${product.price}
                                </div>
                            </div>
                            <div className="grid grid-cols-4 gap-3">
                                {product.images
                                    .slice(1, 5)
                                    .map((img: string, i: number) => (
                                        <div
                                            key={i}
                                            className="aspect-square rounded-lg overflow-hidden border border-gray-700 shadow-sm hover:scale-105 transition-transform cursor-pointer hover:border-rose-500/50"
                                        >
                                            <img
                                                src={img}
                                                className="w-full h-full object-cover"
                                                alt=""
                                            />
                                        </div>
                                    ))}
                            </div>
                        </div>

                        {/* Properties */}
                        <div className="space-y-6">
                            <section className="space-y-3">
                                <h4 className="text-[10px] font-bold text-rose-500 uppercase tracking-wider border-l-2 border-rose-500 pl-3">
                                    Specifications
                                </h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <DetailItem
                                        label="Fabric Size"
                                        value={product.fabricSize || 'N/A'}
                                    />
                                    <DetailItem
                                        label="Stock Quantity"
                                        value={product.stockQuantity || '0'}
                                    />
                                    <DetailItem
                                        label="Weight"
                                        value={
                                            product.weightCategory || 'Medium'
                                        }
                                    />
                                    <DetailItem
                                        label="Thickness"
                                        value={product.thickness || 'Medium'}
                                    />
                                    <DetailItem
                                        label="Stretchability"
                                        value={
                                            product.stretchability ||
                                            'Non-Stretch'
                                        }
                                    />
                                    <DetailItem
                                        label="Transparency"
                                        value={product.transparency || 'Opaque'}
                                    />
                                </div>
                            </section>

                            <section className="space-y-3">
                                <h4 className="text-[10px] font-bold text-rose-500 uppercase tracking-wider border-l-2 border-rose-500 pl-3">
                                    Metadata
                                </h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <DetailItem
                                        label="Pattern"
                                        value={product.pattern || 'Solid'}
                                    />
                                    <DetailItem
                                        label="Season"
                                        value={product.season || 'All Season'}
                                    />
                                    <DetailItem
                                        label="Gender"
                                        value={product.gender || 'Unisex'}
                                    />
                                    <DetailItem
                                        label="Status"
                                        value={product.status || 'active'}
                                        isStatus
                                    />
                                </div>
                            </section>

                            <section className="space-y-3">
                                <h4 className="text-[10px] font-bold text-rose-500 uppercase tracking-wider border-l-2 border-rose-500 pl-3">
                                    Colors
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {product.colors?.map((color: string) => (
                                        <div
                                            key={color}
                                            className="flex items-center gap-2 bg-gray-800 border border-gray-700 px-2.5 py-1.5 rounded-lg"
                                        >
                                            <div
                                                className="w-3.5 h-3.5 rounded-full border border-gray-600 shadow-inner"
                                                style={{
                                                    backgroundColor: color,
                                                }}
                                            />
                                            <span className="text-[9px] font-mono text-gray-300 uppercase">
                                                {color}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        <section className="space-y-3">
                            <h4 className="text-[10px] font-bold text-rose-500 uppercase tracking-wider border-l-2 border-rose-500 pl-3">
                                Suitable For
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {product.suitableFor?.map((item: string) => (
                                    <span
                                        key={item}
                                        className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-[10px] font-bold uppercase tracking-wider"
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </section>

                        <section className="space-y-3">
                            <h4 className="text-[10px] font-bold text-rose-500 uppercase tracking-wider border-l-2 border-rose-500 pl-3">
                                Description
                            </h4>
                            <p className="text-sm text-gray-400 leading-relaxed">
                                {product.description}
                            </p>
                        </section>
                    </div>
                </div>

                <footer className="p-6 border-t border-gray-800 flex justify-end gap-4 bg-gray-900">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 text-gray-500 text-[10px] font-bold uppercase tracking-wider hover:text-white transition-all"
                    >
                        Close
                    </button>
                    <button
                        className="px-6 py-3 bg-rose-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                        onClick={onClose}
                    >
                        Confirm
                    </button>
                </footer>
            </motion.div>
        </div>
    );
}

function DetailItem({ label, value, isStatus }: any) {
    return (
        <div className="p-4 bg-gray-800/30 border border-gray-800 rounded-lg hover:bg-gray-800/50 hover:border-rose-500/30 transition-all group">
            <p className="text-[9px] text-gray-500 uppercase tracking-wider font-bold mb-1.5">
                {label}
            </p>
            <div className="flex items-center gap-2">
                {isStatus && (
                    <div
                        className={cn(
                            'w-1.5 h-1.5 rounded-full',
                            value === 'active'
                                ? 'bg-emerald-400 animate-pulse'
                                : 'bg-rose-400',
                        )}
                    />
                )}
                <p
                    className={cn(
                        'text-xs font-bold uppercase',
                        isStatus
                            ? value === 'active'
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            : 'text-white',
                    )}
                >
                    {value}
                </p>
            </div>
        </div>
    );
}

function ImageViewerModal({
    product,
    onClose,
}: {
    product: any;
    onClose: () => void;
}) {
    const [index, setIndex] = useState(0);

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 sm:p-20 bg-black/95 backdrop-blur-xl">
            <button
                onClick={onClose}
                className="absolute top-10 right-10 p-3 bg-white/5 hover:bg-rose-500 rounded-full transition-all text-white z-50 border border-white/10 shadow-2xl hover:scale-110"
            >
                <X className="w-6 h-6" />
            </button>

            <div className="relative w-full max-w-6xl aspect-[4/3] sm:aspect-video flex items-center justify-center">
                <AnimatePresence mode="wait">
                    <motion.img
                        key={index}
                        initial={{ opacity: 0, scale: 0.95, x: 20 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 1.05, x: -20 }}
                        src={product.images[index]}
                        className="w-full h-full object-contain drop-shadow-[0_0_50px_rgba(225,29,72,0.2)]"
                    />
                </AnimatePresence>

                {product.images.length > 1 && (
                    <>
                        <button
                            onClick={() =>
                                setIndex((prev) =>
                                    prev > 0
                                        ? prev - 1
                                        : product.images.length - 1,
                                )
                            }
                            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/5 hover:bg-rose-500 text-white rounded-xl border border-white/10 transition-all hover:scale-110 shadow-2xl"
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <button
                            onClick={() =>
                                setIndex((prev) =>
                                    prev < product.images.length - 1
                                        ? prev + 1
                                        : 0,
                                )
                            }
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/5 hover:bg-rose-500 text-white rounded-xl border border-white/10 transition-all hover:scale-110 shadow-2xl"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </>
                )}
            </div>

            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 p-3 bg-black/50 border border-gray-800 rounded-2xl backdrop-blur-md max-w-full overflow-x-auto no-scrollbar">
                {product.images.map((src: string, i: number) => (
                    <button
                        key={i}
                        onClick={() => setIndex(i)}
                        className={cn(
                            'w-16 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 relative group',
                            index === i
                                ? 'border-rose-500 scale-110 shadow-xl shadow-rose-500/20'
                                : 'border-gray-700 grayscale hover:grayscale-0 hover:border-rose-500/50',
                        )}
                    >
                        <img src={src} className="w-full h-full object-cover" />
                        {index === i && (
                            <div className="absolute inset-0 bg-rose-500/20" />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}

function InputField({
    label,
    placeholder,
    type = 'text',
    isTextArea = false,
    defaultValue,
    value,
    onChange,
    disabled,
    readOnly,
    error,
    name,
    prefix,
    suffix,
}: any) {
    const Component = isTextArea ? 'textarea' : 'input';
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    {label}
                </label>
                {error && (
                    <span className="text-[10px] text-rose-500 font-bold uppercase animate-pulse">
                        {error}
                    </span>
                )}
            </div>
            <div className="relative group">
                {prefix && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 font-bold text-[10px] pointer-events-none uppercase tracking-wider">
                        {prefix}
                    </div>
                )}
                <Component
                    type={type}
                    name={name}
                    placeholder={placeholder}
                    defaultValue={defaultValue}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    readOnly={readOnly}
                    className={cn(
                        'w-full bg-gray-800/50 border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500/50 focus:ring-1 focus:ring-rose-500/50 transition-all placeholder:text-gray-600 font-medium text-sm',
                        isTextArea ? 'h-32 resize-none py-3' : '',
                        disabled || readOnly
                            ? 'opacity-50 cursor-not-allowed bg-gray-800'
                            : 'hover:border-gray-600',
                        error
                            ? 'border-rose-500 bg-rose-500/5'
                            : 'border-gray-700',
                        prefix ? 'pl-8' : '',
                        suffix ? 'pr-12' : '',
                    )}
                />
                {suffix && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 font-bold text-[10px] pointer-events-none uppercase tracking-wider">
                        {suffix}
                    </div>
                )}
            </div>
        </div>
    );
}

function SelectField({
    label,
    options,
    value,
    onChange,
    name,
    error,
    disabled,
}: any) {
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    {label}
                </label>
                {error && (
                    <span className="text-[10px] text-rose-500 font-bold uppercase animate-pulse">
                        {error}
                    </span>
                )}
            </div>
            <div className="relative group">
                <select
                    name={name}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    className={cn(
                        'w-full bg-gray-800/50 border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500/50 focus:ring-1 focus:ring-rose-500/50 transition-all appearance-none cursor-pointer font-medium text-sm',
                        disabled
                            ? 'opacity-50 cursor-not-allowed bg-gray-800'
                            : 'hover:border-gray-600',
                        error ? 'border-rose-500' : 'border-gray-700',
                    )}
                >
                    <option value="">Select {label}</option>
                    {options.map((opt: string) => (
                        <option
                            key={opt}
                            value={opt}
                            className="bg-gray-800 text-white"
                        >
                            {opt}
                        </option>
                    ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 transition-colors group-hover:text-rose-500">
                    <ChevronDown className="w-4 h-4" />
                </div>
            </div>
        </div>
    );
}
