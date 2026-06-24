import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Shirt, Menu, X, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { prefetchTailors } from '../services/tailorCache.ts';

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const [isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem('stitch_token'),
    );
    const [userProfile, setUserProfile] = useState<any>(null);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const hasTailorsCache =
            !!localStorage.getItem('stitch_tailors_cache_v1') ||
            !!sessionStorage.getItem('stitch_tailors_cache_v1');

        if (hasTailorsCache) return;

        prefetchTailors();
    }, []);

    useEffect(() => {
        setIsLoggedIn(!!localStorage.getItem('stitch_token'));
        if (localStorage.getItem('stitch_token') && !userProfile) {
            fetch('/api/user/profile?lite=1', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('stitch_token')}`,
                },
            })
                .then((res) => res.json())
                .then((data) => setUserProfile(data))
                .catch((err) => console.error('Error fetching profile:', err));
        } else if (!localStorage.getItem('stitch_token')) {
            setUserProfile(null);
        }
    }, [location.pathname, userProfile]);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'How it Works', path: '/how-it-works' },
        { name: 'Explore Shops', path: '/shops' },
        { name: 'Explore Tailors', path: '/tailors' },
    ];

    const isDefaultProfileImage = (image?: string) => {
        if (!image) return true;
        const normalized = image.trim().toLowerCase();
        return (
            normalized.length === 0 ||
            normalized.includes('picsum.photos/seed/user')
        );
    };

    const displayName =
        userProfile?.fullName ||
        userProfile?.businessName ||
        userProfile?.email;
    const profileInitial = (
        displayName?.trim()?.charAt(0) || 'U'
    ).toUpperCase();
    const hasCustomProfileImage = !isDefaultProfileImage(
        userProfile?.profileImage,
    );

    const handleProfileClick = () => {
        const token = localStorage.getItem('stitch_token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                if (payload.role === 'seller') {
                    navigate('/seller/dashboard');
                } else if (payload.role === 'tailor') {
                    navigate('/tailor/dashboard');
                } else {
                    navigate('/profile');
                }
            } catch (e) {
                navigate('/profile');
            }
        } else {
            navigate('/profile');
        }
    };

    return (
        <nav
            className={cn(
                'fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-white',
                isScrolled || isMenuOpen
                    ? 'bg-card-bg card-shadow border-b border-border-subtle h-20'
                    : 'bg-white h-24',
            )}
        >
            <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 md:w-10 md:h-10 bg-premium-gradient rounded-xl flex items-center justify-center transition-transform group-hover:scale-110">
                        <Shirt className="w-5 h-5 md:w-6 md:h-6 text-white" />
                    </div>
                    <span className="text-xl md:text-2xl font-bold tracking-tight text-text-primary">
                        Stitch<span className="text-accent">AI</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden lg:flex items-center gap-10 text-[13px] font-semibold text-text-secondary">
                    {navLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            onMouseEnter={() => {
                                if (link.path === '/tailors') {
                                    prefetchTailors();
                                }
                            }}
                            className={cn(
                                'hover:text-text-primary transition-colors relative py-2',
                                location.pathname === link.path &&
                                    "text-text-primary after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-accent after:rounded-full",
                            )}
                        >
                            {link.name}
                        </Link>
                    ))}

                    <div className="flex items-center gap-4 ml-6">
                        {isLoggedIn ? (
                            <button
                                onClick={handleProfileClick}
                                className="w-10 h-10 rounded-full border border-border-subtle overflow-hidden hover:border-accent transition-colors card-shadow"
                                aria-label="Open profile"
                            >
                                {hasCustomProfileImage ? (
                                    <img
                                        src={userProfile?.profileImage}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                        referrerPolicy="no-referrer"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-accent/15 text-accent flex items-center justify-center text-sm font-bold uppercase">
                                        {profileInitial}
                                    </div>
                                )}
                            </button>
                        ) : (
                            <>
                                <Link
                                    to="/auth"
                                    className="px-6 py-2.5 text-text-secondary hover:text-accent transition-colors font-semibold"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/auth"
                                    onMouseEnter={prefetchTailors}
                                    className="px-8 py-3.5 bg-accent text-white rounded-full hover:bg-accent-hover transition-all font-bold text-[13px] card-shadow"
                                >
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Mobile Toggle */}
                <button
                    className="lg:hidden p-2 text-text-primary"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? (
                        <X className="w-6 h-6" />
                    ) : (
                        <Menu className="w-6 h-6" />
                    )}
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden bg-card-bg border-b border-border-subtle overflow-hidden"
                    >
                        <div className="px-6 py-8 flex flex-col gap-6 text-[14px] font-semibold">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={() => setIsMenuOpen(false)}
                                    className={cn(
                                        'text-text-secondary hover:text-text-primary py-2 border-b border-border-subtle/50',
                                        location.pathname === link.path &&
                                            'text-text-primary',
                                    )}
                                >
                                    {link.name}
                                </Link>
                            ))}

                            <div className="flex flex-col gap-4 pt-4">
                                {isLoggedIn ? (
                                    <button
                                        onClick={() => {
                                            setIsMenuOpen(false);
                                            handleProfileClick();
                                        }}
                                        className="w-full py-4 border border-border-subtle rounded-2xl text-text-primary font-bold flex items-center justify-center gap-3"
                                    >
                                        <User className="w-4 h-4" />
                                        My Account
                                    </button>
                                ) : (
                                    <>
                                        <Link
                                            to="/auth"
                                            onClick={() => setIsMenuOpen(false)}
                                            className="w-full py-4 border border-border-subtle rounded-2xl text-text-primary font-bold text-center"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            to="/auth"
                                            onClick={() => setIsMenuOpen(false)}
                                            className="w-full py-4 bg-accent text-white rounded-2xl font-bold card-shadow text-center"
                                        >
                                            Get Started
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
