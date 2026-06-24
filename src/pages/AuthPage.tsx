import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { getBrowserLocation } from '../lib/location';
import {
    Shirt,
    Mail,
    Lock,
    User,
    Store,
    Scissors,
    Phone,
    MapPin,
    Globe,
    Camera,
    Briefcase,
    Layers,
    CheckCircle2,
    ArrowRight,
    ArrowLeft,
    Eye,
    EyeOff,
} from 'lucide-react';
import { cn } from '../lib/utils';

type AuthType = 'login' | 'signup';
type Role = 'user' | 'seller' | 'tailor';

export default function AuthPage() {
    const navigate = useNavigate();
    const [authType, setAuthType] = useState<AuthType>('login');
    const [role, setRole] = useState<Role>('user');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const [formData, setFormData] = useState<any>({
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        businessName: '',
        businessAddress: '',
        phoneNumber: '',
        specialization: [],
        experience: '',
        location: '', // Used for City
        state: '',
        pincode: '',
        fullAddress: '',
        profileImage: '',
        currentLocation: '',
        currentLatitude: '',
        currentLongitude: '',
    });

    const specializationsList = [
        'Shirt',
        'Pant',
        'Suit',
        'Kurti',
        'Lehenga',
        'Blouse',
        'Frock',
        'Saree',
        'Top',
        'Jacket',
        'Uniform',
        'Gown',
    ];

    const handleSpecializationChange = (spec: string) => {
        const current = Array.isArray(formData.specialization)
            ? formData.specialization
            : [];
        if (current.includes(spec)) {
            setFormData({
                ...formData,
                specialization: current.filter((s: string) => s !== spec),
            });
        } else {
            setFormData({ ...formData, specialization: [...current, spec] });
        }
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                setError('Photo size must be less than 2MB');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({
                    ...formData,
                    profileImage: reader.result as string,
                });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUseCurrentLocation = async () => {
        setError(null);
        setSuccess(null);

        setLocationLoading(true);

        try {
            const coords = await getBrowserLocation({
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            });

            try {
                const reverseResponse = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`,
                    {
                        headers: {
                            'Accept-Language': 'en',
                        },
                    },
                );
                const reverseData = await reverseResponse.json();
                const address = reverseData.address || {};

                const city =
                    address.city ||
                    address.town ||
                    address.village ||
                    address.county ||
                    address.municipality ||
                    '';
                const state = address.state || address.region || '';
                const country = address.country || '';
                const resolvedLocation =
                    reverseData.display_name ||
                    [city, state, country].filter(Boolean).join(', ');

                setFormData((prev: any) => ({
                    ...prev,
                    currentLocation: resolvedLocation,
                    currentLatitude: String(coords.latitude),
                    currentLongitude: String(coords.longitude),
                    location: prev.location || city,
                    state: prev.state || state,
                    fullAddress: prev.fullAddress || resolvedLocation,
                    businessAddress: prev.businessAddress || resolvedLocation,
                }));
                setSuccess('Current location captured successfully.');
            } catch (locationError) {
                console.error('Location lookup error:', locationError);
                setFormData((prev: any) => ({
                    ...prev,
                    currentLocation: `Lat ${coords.latitude.toFixed(5)}, Lon ${coords.longitude.toFixed(5)}`,
                    currentLatitude: String(coords.latitude),
                    currentLongitude: String(coords.longitude),
                }));
                setSuccess(
                    'Location captured. Address lookup was skipped, but coordinates were saved.',
                );
            }
        } catch (geoError: any) {
            console.error('Geolocation error:', geoError);
            setError(
                geoError.message ||
                    'Unable to fetch your current location. Please allow location access.',
            );
        } finally {
            setLocationLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        // Basic Validation
        if (
            authType === 'signup' &&
            formData.password !== formData.confirmPassword
        ) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

        try {
            const endpoint =
                authType === 'login' ? '/api/auth/login' : '/api/auth/signup';
            const payload = {
                email: formData.email,
                password: formData.password,
                role: authType === 'signup' ? role : undefined,
                ...(authType === 'signup'
                    ? {
                          fullName: formData.fullName,
                          businessName: formData.businessName,
                          businessAddress: formData.businessAddress,
                          phoneNumber: formData.phoneNumber,
                          specialization: formData.specialization,
                          experience: formData.experience,
                          city: formData.location,
                          state: formData.state,
                          pincode: formData.pincode,
                          fullAddress: formData.fullAddress,
                          locationLabel:
                              formData.currentLocation ||
                              formData.location ||
                              formData.fullAddress,
                          currentLatitude: formData.currentLatitude,
                          currentLongitude: formData.currentLongitude,
                          profileImage: formData.profileImage,
                      }
                    : {}),
            };

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Authentication failed');
            }

            // Success
            localStorage.setItem('stitch_token', data.token);
            setSuccess(
                authType === 'login'
                    ? 'Login successful! Redirecting...'
                    : 'Account created successfully! Redirecting...',
            );

            // Redirect based on role after a short delay
            setTimeout(() => {
                const userRole = data.user.role;
                if (userRole === 'seller') {
                    window.location.href = '/seller/dashboard';
                } else if (userRole === 'tailor') {
                    window.location.href = '/tailor/dashboard';
                } else {
                    window.location.href = '/';
                }
            }, 1500);
        } catch (err: any) {
            if (err.name === 'AbortError') {
                setError('Connection request timed out. Please try again.');
            } else {
                setError(
                    err.message || 'Something went wrong. Please try again.',
                );
            }
            console.error('Auth error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-main-bg flex items-center justify-center p-6 selection:bg-accent selection:text-white">
            {/* Background Decor */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-accent/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-accent/10 blur-[120px] rounded-full opacity-50" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-120 z-10"
            >
                {/* Back Button */}
                <button
                    onClick={() => navigate('/')}
                    className="group mb-8 flex items-center gap-2 text-text-secondary hover:text-accent transition-colors uppercase tracking-[3px] text-[10px] font-bold"
                >
                    <div className="w-8 h-8 rounded-full bg-white border border-border-subtle flex items-center justify-center group-hover:border-accent group-hover:bg-accent/5 transition-all card-shadow">
                        <ArrowLeft className="w-4 h-4" />
                    </div>
                    Back to Home
                </button>

                {/* Logo */}
                <div className="flex flex-col items-center mb-10">
                    <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center shadow-lg shadow-accent/20 mb-4">
                        <Shirt className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-black text-text-primary uppercase italic tracking-tighter font-display">
                        Stitch<span className="text-accent">AI</span>
                    </h1>
                    <p className="text-text-muted text-xs uppercase tracking-[4px] mt-2 font-bold font-sans">
                        The Future of Fashion
                    </p>
                </div>

                {/* Auth Card */}
                <div className="bg-white card-shadow border border-border-subtle rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden">
                    {/* Header Tabs */}
                    <div className="flex p-1.5 bg-main-bg rounded-[1.2rem] mb-8 border border-border-subtle">
                        {(['login', 'signup'] as AuthType[]).map((type) => (
                            <button
                                key={type}
                                onClick={() => setAuthType(type)}
                                className={cn(
                                    'flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all',
                                    authType === type
                                        ? 'bg-white text-accent shadow-md shadow-neutral-200'
                                        : 'text-text-muted hover:text-text-primary',
                                )}
                            >
                                {type}
                            </button>
                        ))}
                    </div>

                    <AnimatePresence mode="wait">
                        {authType === 'signup' && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mb-8"
                            >
                                <div className="grid grid-cols-3 gap-3 p-1.5 bg-main-bg rounded-[1.2rem] border border-border-subtle">
                                    {(
                                        ['user', 'seller', 'tailor'] as Role[]
                                    ).map((r) => (
                                        <button
                                            key={r}
                                            onClick={() => setRole(r)}
                                            className={cn(
                                                'py-3 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all flex flex-col items-center gap-1.5',
                                                role === r
                                                    ? 'bg-white text-accent shadow-sm'
                                                    : 'text-text-muted hover:text-text-primary',
                                            )}
                                        >
                                            {r === 'user' && (
                                                <User className="w-3.5 h-3.5" />
                                            )}
                                            {r === 'seller' && (
                                                <Store className="w-3.5 h-3.5" />
                                            )}
                                            {r === 'tailor' && (
                                                <Scissors className="w-3.5 h-3.5" />
                                            )}
                                            {r}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`${authType}-${role}`}
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-5"
                            >
                                {/* Error Message */}
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-500 text-[10px] font-black uppercase tracking-widest text-center"
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                {/* Success Message */}
                                {success && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600 text-[10px] font-black uppercase tracking-widest text-center"
                                    >
                                        {success}
                                    </motion.div>
                                )}

                                {authType === 'login' ? (
                                    <>
                                        <InputField
                                            label="Email Address"
                                            icon={Mail}
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="name@example.com"
                                            required
                                        />
                                        <InputField
                                            label="Password"
                                            icon={Lock}
                                            type={
                                                showPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="••••••••"
                                            required
                                            rightIcon={
                                                <button
                                                    onClick={() =>
                                                        setShowPassword(
                                                            !showPassword,
                                                        )
                                                    }
                                                    type="button"
                                                    className="hover:text-accent transition-colors"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="w-4 h-4" />
                                                    ) : (
                                                        <Eye className="w-4 h-4" />
                                                    )}
                                                </button>
                                            }
                                        />
                                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                                            <label className="flex items-center gap-2 text-text-muted cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    className="hidden"
                                                />
                                                <div className="w-4 h-4 rounded border border-border-subtle group-hover:border-accent transition-all flex items-center justify-center p-0.5">
                                                    <CheckCircle2 className="w-full h-full text-accent opacity-0" />
                                                </div>
                                                <span className="group-hover:text-text-primary transition-colors">
                                                    Remember Me
                                                </span>
                                            </label>
                                            <a
                                                href="#"
                                                className="text-accent hover:underline decoration-2 underline-offset-4"
                                            >
                                                Forgot Password?
                                            </a>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        {/* Dynamic Signup Fields */}
                                        {role === 'user' && (
                                            <div className="space-y-4">
                                                <InputField
                                                    label="Full Name"
                                                    icon={User}
                                                    name="fullName"
                                                    value={formData.fullName}
                                                    onChange={handleChange}
                                                    placeholder="John Doe"
                                                    required
                                                />
                                                <InputField
                                                    label="Email"
                                                    icon={Mail}
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    placeholder="john@example.com"
                                                    required
                                                />
                                                <InputField
                                                    label="Password"
                                                    icon={Lock}
                                                    type="password"
                                                    name="password"
                                                    value={formData.password}
                                                    onChange={handleChange}
                                                    placeholder="Min. 8 characters"
                                                    required
                                                />
                                                <InputField
                                                    label="Confirm Password"
                                                    icon={Lock}
                                                    type="password"
                                                    name="confirmPassword"
                                                    value={
                                                        formData.confirmPassword
                                                    }
                                                    onChange={handleChange}
                                                    placeholder="Repeat password"
                                                    required
                                                />
                                            </div>
                                        )}
                                        {role === 'seller' && (
                                            <div className="space-y-4">
                                                <InputField
                                                    label="Business Name"
                                                    icon={Store}
                                                    name="businessName"
                                                    value={
                                                        formData.businessName
                                                    }
                                                    onChange={handleChange}
                                                    placeholder="Vogue Studio"
                                                    required
                                                />
                                                <InputField
                                                    label="Your Name"
                                                    icon={User}
                                                    name="fullName"
                                                    value={formData.fullName}
                                                    onChange={handleChange}
                                                    placeholder="Jane Smith"
                                                    required
                                                />
                                                <InputField
                                                    label="Email"
                                                    icon={Mail}
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    placeholder="jane@vogue.com"
                                                    required
                                                />
                                                <div className="grid grid-cols-2 gap-4">
                                                    <InputField
                                                        label="Password"
                                                        icon={Lock}
                                                        type="password"
                                                        name="password"
                                                        value={
                                                            formData.password
                                                        }
                                                        onChange={handleChange}
                                                        placeholder="••••••••"
                                                        required
                                                    />
                                                    <InputField
                                                        label="Confirm"
                                                        icon={Lock}
                                                        type="password"
                                                        name="confirmPassword"
                                                        value={
                                                            formData.confirmPassword
                                                        }
                                                        onChange={handleChange}
                                                        placeholder="••••••••"
                                                        required
                                                    />
                                                </div>
                                                <InputField
                                                    label="Business Address"
                                                    icon={MapPin}
                                                    name="businessAddress"
                                                    value={
                                                        formData.businessAddress
                                                    }
                                                    onChange={handleChange}
                                                    placeholder="Main St 123, New York"
                                                    required
                                                />
                                                <InputField
                                                    label="Phone Number"
                                                    icon={Phone}
                                                    name="phoneNumber"
                                                    value={formData.phoneNumber}
                                                    onChange={handleChange}
                                                    placeholder="+1 (555) 000-0000"
                                                    required
                                                />
                                            </div>
                                        )}
                                        {role === 'tailor' && (
                                            <div className="space-y-5">
                                                <InputField
                                                    label="Full Name"
                                                    icon={User}
                                                    name="fullName"
                                                    value={formData.fullName}
                                                    onChange={handleChange}
                                                    placeholder="Ameen Ali"
                                                    required
                                                />
                                                <InputField
                                                    label="Email"
                                                    icon={Mail}
                                                    type="email"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    placeholder="ameen@gmail.com"
                                                    required
                                                />
                                                <div className="grid grid-cols-2 gap-4">
                                                    <InputField
                                                        label="Password"
                                                        icon={Lock}
                                                        type="password"
                                                        name="password"
                                                        value={
                                                            formData.password
                                                        }
                                                        onChange={handleChange}
                                                        placeholder="••••••••"
                                                        required
                                                    />
                                                    <InputField
                                                        label="Confirm"
                                                        icon={Lock}
                                                        type="password"
                                                        name="confirmPassword"
                                                        value={
                                                            formData.confirmPassword
                                                        }
                                                        onChange={handleChange}
                                                        placeholder="••••••••"
                                                        required
                                                    />
                                                </div>
                                                <InputField
                                                    label="Phone Number"
                                                    icon={Phone}
                                                    name="phoneNumber"
                                                    value={formData.phoneNumber}
                                                    onChange={handleChange}
                                                    placeholder="+1 (555) 123-4567"
                                                    required
                                                />

                                                {/* Multi-select Specialization */}
                                                <div className="space-y-3">
                                                    <label className="text-sm font-black text-text-primary uppercase tracking-widest ml-1 flex items-center gap-2">
                                                        <Briefcase className="w-4 h-4 text-accent" />{' '}
                                                        Specialization
                                                    </label>
                                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-4 bg-main-bg border border-border-subtle rounded-2xl">
                                                        {specializationsList.map(
                                                            (spec) => (
                                                                <label
                                                                    key={spec}
                                                                    className="flex items-center gap-2.5 cursor-pointer group p-1"
                                                                >
                                                                    <div
                                                                        onClick={() =>
                                                                            handleSpecializationChange(
                                                                                spec,
                                                                            )
                                                                        }
                                                                        className={cn(
                                                                            'w-4 h-4 rounded-md border flex items-center justify-center transition-all',
                                                                            formData.specialization?.includes(
                                                                                spec,
                                                                            )
                                                                                ? 'bg-accent border-accent'
                                                                                : 'border-border-subtle group-hover:border-accent shadow-sm',
                                                                        )}
                                                                    >
                                                                        {formData.specialization?.includes(
                                                                            spec,
                                                                        ) && (
                                                                            <CheckCircle2 className="w-3 h-3 text-white" />
                                                                        )}
                                                                    </div>
                                                                    <span
                                                                        className={cn(
                                                                            'text-[10px] font-bold uppercase transition-colors tracking-tight',
                                                                            formData.specialization?.includes(
                                                                                spec,
                                                                            )
                                                                                ? 'text-text-primary'
                                                                                : 'text-text-muted group-hover:text-text-secondary',
                                                                        )}
                                                                    >
                                                                        {spec}
                                                                    </span>
                                                                </label>
                                                            ),
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <InputField
                                                        label="Years Experience"
                                                        icon={Layers}
                                                        type="number"
                                                        name="experience"
                                                        value={
                                                            formData.experience
                                                        }
                                                        onChange={handleChange}
                                                        placeholder="10"
                                                        required
                                                    />
                                                    <InputField
                                                        label="City"
                                                        icon={MapPin}
                                                        name="location"
                                                        value={
                                                            formData.location
                                                        }
                                                        onChange={handleChange}
                                                        placeholder="Gorakhpur"
                                                        required
                                                    />
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <InputField
                                                        label="State"
                                                        icon={Globe}
                                                        name="state"
                                                        value={formData.state}
                                                        onChange={handleChange}
                                                        placeholder="Uttar Pradesh"
                                                    />
                                                    <InputField
                                                        label="Pincode"
                                                        icon={MapPin}
                                                        type="number"
                                                        name="pincode"
                                                        value={formData.pincode}
                                                        onChange={handleChange}
                                                        placeholder="273016"
                                                        required
                                                    />
                                                </div>

                                                <div className="space-y-2 flex flex-col">
                                                    <label className="text-sm font-black text-text-primary uppercase tracking-widest ml-1">
                                                        Full Address
                                                    </label>
                                                    <textarea
                                                        name="fullAddress"
                                                        value={
                                                            formData.fullAddress
                                                        }
                                                        onChange={(e: any) =>
                                                            setFormData({
                                                                ...formData,
                                                                fullAddress:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        }
                                                        placeholder="Street, Area, Landmark..."
                                                        className="w-full bg-main-bg border border-border-subtle rounded-xl py-4 px-5 text-sm text-text-primary focus:border-accent outline-none transition-all placeholder:text-text-muted/50 font-bold min-h-25"
                                                        required
                                                    />
                                                </div>

                                                {/* Profile Photo */}
                                                <div className="space-y-3">
                                                    <label className="text-sm font-black text-text-primary uppercase tracking-widest ml-1">
                                                        Profile Photo
                                                    </label>
                                                    <div className="flex items-center gap-5 p-5 bg-main-bg border border-border-subtle rounded-2xl min-h-30">
                                                        <div className="w-20 h-20 rounded-2xl bg-white border border-border-subtle overflow-hidden flex items-center justify-center relative group/photo card-shadow">
                                                            {formData.profileImage ? (
                                                                <>
                                                                    <img
                                                                        src={
                                                                            formData.profileImage
                                                                        }
                                                                        alt="Profile"
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/photo:opacity-100 transition-opacity flex items-center justify-center">
                                                                        <Camera className="w-6 h-6 text-white" />
                                                                    </div>
                                                                </>
                                                            ) : (
                                                                <Camera className="w-8 h-8 text-text-muted/40" />
                                                            )}
                                                            <input
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={
                                                                    handlePhotoChange
                                                                }
                                                                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                                            />
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-[10px] font-black text-text-primary uppercase tracking-widest mb-1.5">
                                                                Upload Portrait
                                                            </p>
                                                            <p className="text-[9px] text-text-muted font-bold leading-tight">
                                                                JPG, PNG or GIF.{' '}
                                                                <br />
                                                                Max size 2MB.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </motion.div>
                        </AnimatePresence>

                        {authType === 'signup' && (
                            <div className="mt-2">
                                <LocationCaptureCard
                                    title="Use Current Location"
                                    description="Capture your current location and store it with your account."
                                    summary={
                                        formData.currentLocation ||
                                        'No location captured yet'
                                    }
                                    onClick={handleUseCurrentLocation}
                                    loading={locationLoading}
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-5 bg-accent text-white rounded-2xl font-black text-[13px] uppercase tracking-[3px] shadow-lg shadow-accent/20 hover:bg-accent-hover transition-all flex items-center justify-center gap-4 relative overflow-hidden"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-[3px] border-white/20 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    {authType === 'login'
                                        ? 'Enter Dashboard'
                                        : `Create ${role} Account`}
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Alternative Switch */}
                    <div className="mt-10 text-center text-[10px] font-black uppercase tracking-widest text-text-muted">
                        {authType === 'login'
                            ? 'New to StitchAI?'
                            : 'Already have an account?'}{' '}
                        <button
                            onClick={() =>
                                setAuthType(
                                    authType === 'login' ? 'signup' : 'login',
                                )
                            }
                            className="text-accent underline decoration-2 underline-offset-4 hover:text-accent-hover transition-colors"
                        >
                            {authType === 'login' ? 'Create One' : 'Login Now'}
                        </button>
                    </div>
                </div>

                {/* Footer info */}
                <p className="mt-10 text-center text-[9px] text-text-muted font-black uppercase tracking-[2px] leading-relaxed">
                    By continuing, you agree to our Terms & Privacy Policy.
                    <br />
                    Securely encrypted by StitchAI Neural Guard.
                </p>
            </motion.div>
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
            <label className="text-sm font-black text-text-primary uppercase tracking-widest ml-1">
                {label}
            </label>
            <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent transition-colors">
                    <Icon className="w-4 h-4" />
                </div>
                <input
                    {...props}
                    className="w-full bg-main-bg border border-border-subtle rounded-xl py-4 pl-12 pr-4 text-sm text-text-primary focus:border-accent outline-none transition-all placeholder:text-text-muted/50 font-bold"
                />
                {rightIcon && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent transition-colors cursor-pointer">
                        {rightIcon}
                    </div>
                )}
            </div>
        </div>
    );
}

function LocationCaptureCard({
    title,
    description,
    summary,
    onClick,
    loading,
}: {
    title: string;
    description: string;
    summary: string;
    onClick: () => void;
    loading: boolean;
}) {
    return (
        <div className="p-4 border border-border-subtle rounded-2xl bg-main-bg space-y-3">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm font-black text-text-primary uppercase tracking-widest">
                        {title}
                    </p>
                    <p className="text-[10px] text-text-muted font-bold mt-1 leading-relaxed">
                        {description}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onClick}
                    disabled={loading}
                    className="px-4 py-2 rounded-lg bg-accent text-white text-[10px] font-black uppercase tracking-widest hover:bg-accent-hover transition-colors disabled:opacity-60"
                >
                    {loading ? 'Fetching...' : 'Use Location'}
                </button>
            </div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted bg-white rounded-xl border border-border-subtle px-4 py-3 wrap-break-word">
                {summary}
            </div>
        </div>
    );
}
