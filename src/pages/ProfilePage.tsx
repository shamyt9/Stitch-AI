import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    User,
    Mail,
    Phone,
    Lock,
    Camera,
    Image as ImageIcon,
    ShoppingBag,
    ExternalLink,
    Save,
    X,
    CheckCircle2,
    AlertCircle,
    Loader2,
    ChevronRight,
    LogOut,
    Shirt,
    Sparkles,
    MapPin,
    Clock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import AvatarSetup from '../components/AvatarSetup';
import { getBrowserLocation } from '../lib/location';

type SectionTab =
    | 'overview'
    | 'edit'
    | 'security'
    | 'activity'
    | 'sellers'
    | 'avatar'
    | 'fittings';

export default function ProfilePage() {
    const [activeTab, setActiveTab] = useState<SectionTab>('overview');
    const [loading, setLoading] = useState(false);
    const [profileLoading, setProfileLoading] = useState(true);
    const [tryOns, setTryOns] = useState<any[]>([]);
    const [loadingTryOns, setLoadingTryOns] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);
    const [message, setMessage] = useState<{
        type: 'success' | 'error';
        text: string;
    } | null>(null);
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [user, setUser] = useState<any>({
        fullName: 'Shamshad Ali',
        email: 'akmissi0369@gmail.com',
        phoneNumber: '8840385022',
        profileImage: 'https://picsum.photos/seed/user123/200/200',
        role: 'user',
        connectedShops: [],
        connectedTailors: [],
        avatarSourceImages: {
            frontPortrait: '',
            fullBodyStanding: '',
            sideProfile: '',
        },
        base_avatar_standing: '',
        base_avatar_sitting: '',
        locationLabel: 'Tiwariganj, Lucknow, Uttar Pradesh, 226028, India',
    });

    const [editData, setEditData] = useState({
        fullName: '',
        phoneNumber: '',
        email: '',
    });

    const [securityData, setSecurityData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
    });

    useEffect(() => {
        fetchProfile();
        fetchTryOns();
    }, []);

    const fetchTryOns = async () => {
        const token = localStorage.getItem('stitch_token');
        if (!token) return;
        setLoadingTryOns(true);
        try {
            const res = await fetch('/api/user/try-ons', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            setTryOns(data);
        } catch (err) {
            console.error('Error fetching try-ons:', err);
        } finally {
            setLoadingTryOns(false);
        }
    };

    const toggleVisibility = async (
        tryOnId: string,
        currentVisibility: string,
    ) => {
        const newVisibility =
            currentVisibility === 'public' ? 'private' : 'public';
        try {
            const token = localStorage.getItem('stitch_token');
            const res = await fetch(`/api/try-on/${tryOnId}/visibility`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ visibility: newVisibility }),
            });
            if (res.ok) {
                setTryOns((prev) =>
                    prev.map((to) =>
                        to._id === tryOnId
                            ? { ...to, visibility: newVisibility }
                            : to,
                    ),
                );
            }
        } catch (err) {
            console.error('Visibility toggle error:', err);
        }
    };

    const fetchProfile = async () => {
        const token = localStorage.getItem('stitch_token');
        if (!token) {
            navigate('/auth');
            return;
        }

        try {
            const res = await fetch('/api/user/profile', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('stitch_token');
                navigate('/auth');
                return;
            }

            if (!res.ok) throw new Error('Failed to fetch profile');

            const data = await res.json();
            if (!data || data.error)
                throw new Error(data.error || 'Invalid user data');

            setUser(data);
            setEditData({
                fullName: data.fullName || '',
                phoneNumber: data.phoneNumber || '',
                email: data.email || '',
            });
        } catch (err: any) {
            console.error('Profile fetch error:', err);
            setMessage({
                type: 'error',
                text: 'Unable to load profile data. Try relogging.',
            });
            setProfileLoading(false);
        } finally {
            setProfileLoading(false);
        }
    };

    const handleUpdateProfile = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('stitch_token');
            const res = await fetch('/api/user/profile', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    fullName: editData.fullName,
                    phoneNumber: editData.phoneNumber,
                }),
            });

            if (!res.ok) throw new Error('Update failed');

            const updatedUser = await res.json();
            setUser(updatedUser);
            showFeedback('success', 'Profile updated successfully');
        } catch (err: any) {
            showFeedback('error', err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (securityData.newPassword !== securityData.confirmNewPassword) {
            showFeedback('error', 'New passwords do not match');
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('stitch_token');
            const res = await fetch('/api/user/change-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    currentPassword: securityData.currentPassword,
                    newPassword: securityData.newPassword,
                }),
            });

            const data = await res.json();
            if (!res.ok)
                throw new Error(data.error || 'Password update failed');

            showFeedback('success', 'Password updated successfully');
            setSecurityData({
                currentPassword: '',
                newPassword: '',
                confirmNewPassword: '',
            });
        } catch (err: any) {
            showFeedback('error', err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePhoto = () => {
        fileInputRef.current?.click();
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
                        user.locationLabel ||
                        user.currentLocation ||
                        user.fullAddress ||
                        user.businessAddress ||
                        user.city ||
                        '',
                }),
            });

            const data = await res.json();
            if (!res.ok)
                throw new Error(data.error || 'Failed to update location');

            setUser(data);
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
        reader.onloadstart = () => setLoading(true);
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
                showFeedback('success', 'Profile photo updated permanently');
            } catch (err: any) {
                showFeedback('error', err.message);
            } finally {
                setLoading(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        };
        reader.readAsDataURL(file);
    };

    const handleLogout = () => {
        localStorage.removeItem('stitch_token');
        window.location.href = '/';
    };

    const showFeedback = (type: 'success' | 'error', text: string) => {
        setMessage({ type, text });
        setTimeout(() => setMessage(null), 3000);
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: User },
        { id: 'edit', label: 'Personal Details', icon: Save },
        { id: 'avatar', label: 'AI Avatar', icon: Sparkles },
        { id: 'fittings', label: 'My Fittings', icon: Shirt },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'sellers', label: 'Connected Network', icon: ShoppingBag },
    ];

    return (
        <div className="min-h-screen bg-black">
            {/* Background Decor */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
                <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-rose-500/5 blur-[120px] rounded-full" />
            </div>

            {/* Header/Navbar */}
            <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-gray-800">
                <div className="max-w-7xl mx-auto px-6 h-16 md:h-20 flex items-center justify-between">
                    <div
                        className="flex items-center gap-2 cursor-pointer group"
                        onClick={() => navigate('/')}
                    >
                        <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center shadow-lg shadow-rose-500/25 group-hover:shadow-rose-500/40 transition-all">
                            <Shirt className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">
                            Stitch<span className="text-rose-500">AI</span>
                        </span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-rose-400 hover:bg-gray-900 transition-all"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-6 mt-8 pb-20">
                {/* Profile Header Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-900/50 rounded-2xl border border-gray-800 p-6 md:p-8 mb-8 relative overflow-hidden"
                >
                    <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                        <div className="relative group">
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*"
                                className="hidden"
                            />
                            <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-gray-800 overflow-hidden border-2 border-rose-500/30 shadow-xl">
                                {profileLoading ? (
                                    <div className="w-full h-full bg-gray-800 animate-pulse" />
                                ) : (
                                    <img
                                        src={
                                            user.profileImage ||
                                            'https://picsum.photos/seed/user/200/200'
                                        }
                                        alt=""
                                        className="w-full h-full object-cover"
                                        referrerPolicy="no-referrer"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src =
                                                'https://picsum.photos/seed/user/200/200';
                                        }}
                                    />
                                )}
                            </div>
                            <button
                                onClick={handleUpdatePhoto}
                                disabled={loading}
                                className="absolute bottom-1 right-1 p-2 bg-rose-500 text-white rounded-full shadow-lg hover:bg-rose-600 transition-all disabled:opacity-50"
                                title="Change Profile Photo"
                            >
                                {loading ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <Camera className="w-3.5 h-3.5" />
                                )}
                            </button>
                        </div>

                        <div className="text-center md:text-left flex-1">
                            <div className="flex items-center gap-2 justify-center md:justify-start mb-1">
                                <h1 className="text-2xl md:text-3xl font-bold text-white">
                                    {user.fullName || 'Shamshad Ali'}
                                </h1>
                                <div className="px-2 py-0.5 bg-rose-500/10 rounded-full border border-rose-500/20">
                                    <span className="text-[9px] font-medium text-rose-400 uppercase tracking-wider">
                                        {user.role === 'seller'
                                            ? 'Seller'
                                            : 'Member'}
                                    </span>
                                </div>
                            </div>
                            <p className="text-gray-400 text-sm mb-3">
                                {user.email || 'akmissi0369@gmail.com'}
                            </p>
                            <div className="flex items-center gap-2 justify-center md:justify-start text-gray-500 text-xs">
                                <MapPin className="w-3.5 h-3.5" />
                                <span>
                                    {user.locationLabel ||
                                        'Tiwariganj, Lucknow, Uttar Pradesh, 226028, India'}
                                </span>
                            </div>
                        </div>

                        <div className="flex gap-3 flex-wrap justify-center md:justify-end">
                            <button
                                onClick={handleRefreshLocation}
                                disabled={locationLoading}
                                className="px-5 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-xs font-medium text-gray-300 hover:text-rose-400 hover:border-rose-500/50 transition-all disabled:opacity-50"
                            >
                                {locationLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    'Update Location'
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('edit')}
                                className="px-5 py-2.5 bg-rose-500 text-white rounded-xl text-xs font-medium hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                            >
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Feedback Message */}
                <AnimatePresence>
                    {message && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className={cn(
                                'mb-6 p-4 rounded-xl flex items-center gap-3 text-sm border',
                                message.type === 'success'
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                    : 'bg-rose-500/10 text-rose-400 border-rose-500/20',
                            )}
                        >
                            {message.type === 'success' ? (
                                <CheckCircle2 className="w-5 h-5" />
                            ) : (
                                <AlertCircle className="w-5 h-5" />
                            )}
                            {message.text}
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="grid lg:grid-cols-4 gap-8">
                    {/* Sidebar Tabs */}
                    <div className="lg:col-span-1 space-y-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() =>
                                    setActiveTab(tab.id as SectionTab)
                                }
                                className={cn(
                                    'w-full flex items-center gap-3 px-5 py-3.5 rounded-xl text-sm font-medium transition-all text-left',
                                    activeTab === tab.id
                                        ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
                                        : 'text-gray-400 hover:text-white hover:bg-gray-800/50',
                                )}
                            >
                                <tab.icon className="w-4.5 h-4.5" />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Main Content Area */}
                    <div className="lg:col-span-3">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="bg-gray-900/30 rounded-2xl border border-gray-800 p-6 md:p-8 min-h-[500px]"
                            >
                                {/* Overview Tab */}
                                {activeTab === 'overview' && (
                                    <div className="space-y-6">
                                        <h2 className="text-xl font-bold text-white border-b border-gray-800 pb-4">
                                            Profile Overview
                                        </h2>
                                        {profileLoading ? (
                                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                                <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
                                                <p className="text-gray-500 text-sm">
                                                    Loading profile...
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="grid md:grid-cols-2 gap-5">
                                                <OverviewField
                                                    label="Full Name"
                                                    value={
                                                        user.fullName ||
                                                        'Shamshad Ali'
                                                    }
                                                    icon={User}
                                                />
                                                <OverviewField
                                                    label="Email Address"
                                                    value={
                                                        user.email ||
                                                        'akmissi0369@gmail.com'
                                                    }
                                                    icon={Mail}
                                                />
                                                <OverviewField
                                                    label="Phone Number"
                                                    value={
                                                        user.phoneNumber ||
                                                        '8840385022'
                                                    }
                                                    icon={Phone}
                                                />
                                                <OverviewField
                                                    label="Member Since"
                                                    value="2024"
                                                    icon={Clock}
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Edit Profile Tab */}
                                {activeTab === 'edit' && (
                                    <div className="space-y-6">
                                        <h2 className="text-xl font-bold text-white border-b border-gray-800 pb-4">
                                            Personal Details
                                        </h2>
                                        <div className="space-y-5">
                                            <div className="grid md:grid-cols-2 gap-5">
                                                <EditField
                                                    label="Full Name"
                                                    name="fullName"
                                                    value={
                                                        editData.fullName ||
                                                        user.fullName
                                                    }
                                                    onChange={(e) =>
                                                        setEditData({
                                                            ...editData,
                                                            fullName:
                                                                e.target.value,
                                                        })
                                                    }
                                                    placeholder="Your name"
                                                />
                                                <EditField
                                                    label="Email Address"
                                                    name="email"
                                                    value={user.email}
                                                    readOnly={true}
                                                    placeholder="Your email"
                                                    type="email"
                                                    disabled
                                                />
                                            </div>
                                            <EditField
                                                label="Phone Number"
                                                name="phoneNumber"
                                                value={
                                                    editData.phoneNumber ||
                                                    user.phoneNumber
                                                }
                                                onChange={(e) =>
                                                    setEditData({
                                                        ...editData,
                                                        phoneNumber:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="+1 234 567 8900"
                                            />

                                            <div className="flex gap-4 pt-4">
                                                <button
                                                    onClick={
                                                        handleUpdateProfile
                                                    }
                                                    disabled={loading}
                                                    className="px-6 py-3 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition-all flex items-center gap-2"
                                                >
                                                    {loading && (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    )}
                                                    Save Changes
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setActiveTab('overview')
                                                    }
                                                    className="px-6 py-3 bg-gray-800 border border-gray-700 text-gray-300 rounded-xl text-sm font-medium hover:bg-gray-700 transition-all"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Security Tab */}
                                {activeTab === 'security' && (
                                    <div className="space-y-6">
                                        <h2 className="text-xl font-bold text-white border-b border-gray-800 pb-4">
                                            Security
                                        </h2>
                                        <div className="space-y-5 max-w-md">
                                            <EditField
                                                label="Current Password"
                                                type="password"
                                                value={
                                                    securityData.currentPassword
                                                }
                                                onChange={(e) =>
                                                    setSecurityData({
                                                        ...securityData,
                                                        currentPassword:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="Enter current password"
                                            />
                                            <EditField
                                                label="New Password"
                                                type="password"
                                                value={securityData.newPassword}
                                                onChange={(e) =>
                                                    setSecurityData({
                                                        ...securityData,
                                                        newPassword:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="Min. 8 characters"
                                            />
                                            <EditField
                                                label="Confirm New Password"
                                                type="password"
                                                value={
                                                    securityData.confirmNewPassword
                                                }
                                                onChange={(e) =>
                                                    setSecurityData({
                                                        ...securityData,
                                                        confirmNewPassword:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="Confirm new password"
                                            />

                                            <button
                                                onClick={handleChangePassword}
                                                disabled={loading}
                                                className="w-full py-3 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition-all flex items-center justify-center gap-2 mt-4"
                                            >
                                                {loading && (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                )}
                                                Update Password
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Fittings Tab */}
                                {activeTab === 'fittings' && (
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
                                            <div>
                                                <h2 className="text-xl font-bold text-white">
                                                    My Fittings
                                                </h2>
                                                <p className="text-gray-500 text-sm mt-0.5">
                                                    Your virtual try-on history
                                                    ({tryOns.length})
                                                </p>
                                            </div>
                                            <button
                                                onClick={fetchTryOns}
                                                className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                                            >
                                                <Loader2
                                                    className={cn(
                                                        'w-4 h-4 text-gray-400',
                                                        loadingTryOns &&
                                                            'animate-spin',
                                                    )}
                                                />
                                            </button>
                                        </div>

                                        {loadingTryOns ? (
                                            <div className="py-20 flex flex-col items-center gap-4">
                                                <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
                                                <span className="text-gray-500 text-sm">
                                                    Loading your fittings...
                                                </span>
                                            </div>
                                        ) : tryOns.length === 0 ? (
                                            <div className="py-20 text-center bg-gray-800/30 rounded-2xl border border-gray-700">
                                                <Shirt className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                                                <p className="text-gray-500 text-sm mb-4">
                                                    No try-ons yet
                                                </p>
                                                <button
                                                    onClick={() =>
                                                        navigate('/shop')
                                                    }
                                                    className="px-5 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition-all"
                                                >
                                                    Try On Now
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="grid sm:grid-cols-2 gap-6">
                                                {tryOns.map((to) => (
                                                    <div
                                                        key={to._id}
                                                        className="group bg-gray-800/30 rounded-xl border border-gray-700 overflow-hidden hover:border-rose-500/50 transition-all"
                                                    >
                                                        <div className="aspect-[3/4] relative overflow-hidden bg-gray-800">
                                                            <img
                                                                src={
                                                                    to.resultImage ||
                                                                    'https://picsum.photos/seed/result/400/600'
                                                                }
                                                                alt="Try On Result"
                                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                            />
                                                            <div className="absolute top-3 right-3">
                                                                <button
                                                                    onClick={() =>
                                                                        toggleVisibility(
                                                                            to._id,
                                                                            to.visibility,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all backdrop-blur-sm',
                                                                        to.visibility ===
                                                                            'public'
                                                                            ? 'bg-emerald-500/80 text-white'
                                                                            : 'bg-gray-800/80 text-gray-300',
                                                                    )}
                                                                >
                                                                    {to.visibility ===
                                                                    'public'
                                                                        ? 'Public'
                                                                        : 'Private'}
                                                                </button>
                                                            </div>
                                                            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                                                                <p className="text-white font-semibold text-sm mb-1">
                                                                    {to
                                                                        .productId
                                                                        ?.name ||
                                                                        'Product'}
                                                                </p>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-rose-400 text-[10px] font-medium">
                                                                        {
                                                                            to.clothingType
                                                                        }
                                                                    </span>
                                                                    <span className="text-gray-400 text-[10px]">
                                                                        {new Date(
                                                                            to.createdAt,
                                                                        ).toLocaleDateString()}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Sellers/Connected Network Tab */}
                                {activeTab === 'sellers' && (
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
                                            <h2 className="text-xl font-bold text-white">
                                                Connected Network
                                            </h2>
                                            <span className="text-xs text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
                                                {(user.connectedShops?.length ||
                                                    0) +
                                                    (user.connectedTailors
                                                        ?.length || 0)}{' '}
                                                Connections
                                            </span>
                                        </div>

                                        {/* Shops Section */}
                                        <div>
                                            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                                                <ShoppingBag className="w-4 h-4 text-rose-400" />
                                                Connected Shops
                                            </h3>
                                            {user.connectedShops &&
                                            user.connectedShops.length > 0 ? (
                                                <div className="grid sm:grid-cols-2 gap-4">
                                                    {user.connectedShops.map(
                                                        (seller: any) => (
                                                            <div
                                                                key={seller._id}
                                                                className="p-5 bg-gray-800/30 rounded-xl border border-gray-700 hover:border-rose-500/30 transition-all"
                                                            >
                                                                <div className="flex items-start gap-4">
                                                                    <img
                                                                        src={
                                                                            seller.profileImage ||
                                                                            'https://picsum.photos/seed/shop/100/100'
                                                                        }
                                                                        alt={
                                                                            seller.businessName
                                                                        }
                                                                        className="w-12 h-12 rounded-xl object-cover"
                                                                    />
                                                                    <div className="flex-1">
                                                                        <h4 className="text-white font-semibold text-sm">
                                                                            {
                                                                                seller.businessName
                                                                            }
                                                                        </h4>
                                                                        <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">
                                                                            {seller.storeDescription ||
                                                                                'Verified seller'}
                                                                        </p>
                                                                    </div>
                                                                    <button
                                                                        onClick={() =>
                                                                            navigate(
                                                                                `/shop/${seller._id}`,
                                                                            )
                                                                        }
                                                                        className="p-2 text-gray-400 hover:text-rose-400 transition-colors"
                                                                    >
                                                                        <ChevronRight className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ),
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="text-center py-12 bg-gray-800/20 rounded-xl border border-gray-700">
                                                    <ShoppingBag className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                                                    <p className="text-gray-500 text-sm">
                                                        No shops connected yet
                                                    </p>
                                                    <button
                                                        onClick={() =>
                                                            navigate('/shop')
                                                        }
                                                        className="mt-4 px-4 py-2 bg-rose-500/10 text-rose-400 rounded-lg text-xs font-medium hover:bg-rose-500/20 transition-all"
                                                    >
                                                        Browse Shops
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Tailors Section */}
                                        <div className="pt-4">
                                            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                                                <User className="w-4 h-4 text-rose-400" />
                                                Connected Tailors
                                            </h3>
                                            {user.connectedTailors &&
                                            user.connectedTailors.length > 0 ? (
                                                <div className="grid sm:grid-cols-2 gap-4">
                                                    {user.connectedTailors.map(
                                                        (tailor: any) => (
                                                            <div
                                                                key={tailor._id}
                                                                className="p-5 bg-gray-800/30 rounded-xl border border-gray-700 hover:border-rose-500/30 transition-all"
                                                            >
                                                                <div className="flex items-start gap-4">
                                                                    <img
                                                                        src={
                                                                            tailor.profileImage ||
                                                                            'https://picsum.photos/seed/tailor/100/100'
                                                                        }
                                                                        alt={
                                                                            tailor.fullName
                                                                        }
                                                                        className="w-12 h-12 rounded-xl object-cover"
                                                                    />
                                                                    <div className="flex-1">
                                                                        <h4 className="text-white font-semibold text-sm">
                                                                            {
                                                                                tailor.fullName
                                                                            }
                                                                        </h4>
                                                                        <p className="text-gray-500 text-xs mt-0.5">
                                                                            {tailor.city ||
                                                                                'Professional tailor'}
                                                                        </p>
                                                                    </div>
                                                                    <button
                                                                        onClick={() =>
                                                                            navigate(
                                                                                `/tailor-profile/${tailor._id}`,
                                                                            )
                                                                        }
                                                                        className="p-2 text-gray-400 hover:text-rose-400 transition-colors"
                                                                    >
                                                                        <ChevronRight className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ),
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="text-center py-12 bg-gray-800/20 rounded-xl border border-gray-700">
                                                    <User className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                                                    <p className="text-gray-500 text-sm">
                                                        No tailors connected yet
                                                    </p>
                                                    <button
                                                        onClick={() =>
                                                            navigate('/tailors')
                                                        }
                                                        className="mt-4 px-4 py-2 bg-rose-500/10 text-rose-400 rounded-lg text-xs font-medium hover:bg-rose-500/20 transition-all"
                                                    >
                                                        Find Tailors
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Avatar Tab */}
                                {activeTab === 'avatar' && (
                                    <AvatarSetup
                                        user={user}
                                        onUpdate={(updated) => setUser(updated)}
                                    />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper Components
function OverviewField({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: string;
    icon: any;
}) {
    return (
        <div className="p-5 rounded-xl bg-gray-800/30 border border-gray-700">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-500 mb-2">
                <Icon className="w-3.5 h-3.5" />
                {label}
            </div>
            <div className="text-white font-medium">{value}</div>
        </div>
    );
}

function EditField({
    label,
    ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div className="space-y-2">
            <label className="text-xs font-medium text-gray-400 ml-1">
                {label}
            </label>
            <input
                {...props}
                className={cn(
                    'w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:border-rose-500/50 focus:ring-1 focus:ring-rose-500/50 transition-all text-sm',
                    props.disabled && 'opacity-50 cursor-not-allowed',
                    props.className,
                )}
            />
        </div>
    );
}
