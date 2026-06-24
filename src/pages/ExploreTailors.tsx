import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    MapPin,
    Layers,
    Star,
    ChevronRight,
    Loader2,
    Scissors,
    Building,
    Filter,
    UserPlus,
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    getTailors,
    readCachedTailors,
    type TailorCacheItem,
} from '../services/tailorCache.ts';
import { formatDistance, getBrowserLocation } from '../lib/location';

type Tailor = TailorCacheItem & { distance?: number };

export default function ExploreTailors() {
    const cachedTailors = readCachedTailors();
    const [tailors, setTailors] = useState<Tailor[]>(() => cachedTailors);
    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState({
        category: 'All',
        city: 'All',
        experience: 'All',
    });
    const [distinctCities, setDistinctCities] = useState<string[]>(() =>
        Array.from(
            new Set(cachedTailors.map((t: Tailor) => t.city).filter(Boolean)),
        ),
    );
    const navigate = useNavigate();

    useEffect(() => {
        void fetchTailorsWithLocation();
    }, []);

    const fetchTailorsWithLocation = async () => {
        try {
            const coords = await getBrowserLocation({
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            });

            const nearbyResponse = await fetch(
                `/api/tailors?lat=${coords.latitude}&lng=${coords.longitude}&radiusMeters=5000`,
            );
            const nearbyData = await nearbyResponse.json();

            if (Array.isArray(nearbyData)) {
                setTailors(nearbyData);

                const nearbyCities: string[] = Array.from(
                    new Set(
                        nearbyData
                            .map((t: Tailor) => t.city || t.locationLabel)
                            .filter((value): value is string => Boolean(value)),
                    ),
                );
                setDistinctCities(nearbyCities);
                return;
            }
        } catch (err) {
            console.warn('Tailor location lookup unavailable:', err);
        }

        const data = await getTailors();
        if (Array.isArray(data)) {
            setTailors(data);

            const cities: string[] = Array.from(
                new Set(data.map((t: Tailor) => t.city).filter(Boolean)),
            );
            setDistinctCities(cities);
        } else {
            setTailors([]);
            setDistinctCities([]);
        }
    };

    const filteredTailors = tailors.filter((tailor) => {
        const matchesSearch =
            tailor.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tailor.specialization.some((s) =>
                s.toLowerCase().includes(searchQuery.toLowerCase()),
            );

        const matchesCategory =
            filters.category === 'All' ||
            tailor.specialization.includes(filters.category);
        const matchesCity =
            filters.city === 'All' || tailor.city === filters.city;

        let matchesExperience = true;
        if (filters.experience !== 'All') {
            const expValue = parseInt(filters.experience);
            if (filters.experience.includes('+')) {
                matchesExperience = tailor.experience >= expValue;
            } else {
                matchesExperience = tailor.experience <= expValue;
            }
        }

        return (
            matchesSearch && matchesCategory && matchesCity && matchesExperience
        );
    });

    return (
        <div className="min-h-screen bg-main-bg">
            <Header />

            <main className="pt-32 pb-20 px-6 md:px-12 lg:px-24">
                <div className="max-w-7xl mx-auto">
                    {/* Page Header */}
                    <div className="mb-12">
                        <h1 className="text-4xl md:text-5xl font-black text-text-primary uppercase tracking-tight mb-4">
                            Explore{' '}
                            <span className="text-accent underline decoration-accent/20 underline-offset-8">
                                Expert Tailors
                            </span>
                        </h1>
                        <p className="text-text-secondary max-w-2xl text-sm md:text-base leading-relaxed font-medium">
                            Find the perfect artisan for your bespoke clothing.
                            Compare craftsmanship, portfolio work, and pricing
                            from top-rated tailors across the country.
                        </p>
                    </div>

                    {/* Search and Filters */}
                    <div className="bg-white card-shadow border border-border-subtle rounded-4xl p-6 mb-12 space-y-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                            <div className="flex-1 relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                                <input
                                    type="text"
                                    placeholder="Search by name or specialization (e.g. Suit, Lehenga)..."
                                    className="w-full bg-main-bg border border-border-subtle rounded-2xl py-4 pl-12 pr-4 text-sm text-text-primary focus:border-accent outline-none font-sans transition-all placeholder:text-text-muted/60"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                />
                            </div>

                            <div className="flex flex-wrap gap-4">
                                <select
                                    className="bg-main-bg border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-secondary focus:text-text-primary outline-none cursor-pointer hover:border-accent transition-all font-bold uppercase tracking-widest [&>option]:bg-white [&>option]:text-text-primary"
                                    value={filters.category}
                                    onChange={(e) =>
                                        setFilters({
                                            ...filters,
                                            category: e.target.value,
                                        })
                                    }
                                >
                                    <option value="All">All Categories</option>
                                    <option value="Suit">Suits</option>
                                    <option value="Shirt">Shirts</option>
                                    <option value="Pants">Pants</option>
                                    <option value="Lehenga">Lehengas</option>
                                    <option value="Blouse">Blouses</option>
                                </select>

                                <select
                                    className="bg-main-bg border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-secondary focus:text-text-primary outline-none cursor-pointer hover:border-accent transition-all font-bold uppercase tracking-widest [&>option]:bg-white [&>option]:text-text-primary"
                                    value={filters.city}
                                    onChange={(e) =>
                                        setFilters({
                                            ...filters,
                                            city: e.target.value,
                                        })
                                    }
                                >
                                    <option value="All">All Cities</option>
                                    {distinctCities.map((city) => (
                                        <option key={city} value={city}>
                                            {city}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    className="bg-main-bg border border-border-subtle rounded-2xl px-6 py-4 text-sm text-text-secondary focus:text-text-primary outline-none cursor-pointer hover:border-accent transition-all font-bold uppercase tracking-widest [&>option]:bg-white [&>option]:text-text-primary"
                                    value={filters.experience}
                                    onChange={(e) =>
                                        setFilters({
                                            ...filters,
                                            experience: e.target.value,
                                        })
                                    }
                                >
                                    <option value="All">Any Experience</option>
                                    <option value="2">0-2 Years</option>
                                    <option value="5">Up to 5 Years</option>
                                    <option value="10">5-10 Years</option>
                                    <option value="10+">10+ Years</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Tailor Grid */}
                    {filteredTailors.length === 0 ? (
                        <div className="py-32 text-center bg-white card-shadow border border-border-subtle rounded-[3rem]">
                            <div className="w-20 h-20 bg-section-bg/30 rounded-full flex items-center justify-center mx-auto mb-8">
                                <Search className="w-10 h-10 text-text-muted" />
                            </div>
                            <h3 className="text-xl font-black text-text-primary mb-2 uppercase tracking-tight">
                                No Tailors Found
                            </h3>
                            <p className="text-text-secondary text-sm font-medium">
                                Try adjusting your filters or search query to
                                find more matches.
                            </p>
                            <button
                                onClick={() => {
                                    setSearchQuery('');
                                    setFilters({
                                        category: 'All',
                                        city: 'All',
                                        experience: 'All',
                                    });
                                }}
                                className="mt-8 text-accent text-[10px] font-bold uppercase tracking-widest hover:underline decoration-2 underline-offset-4"
                            >
                                Clear all filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredTailors.map((tailor, i) => (
                                <TailorCard
                                    key={tailor._id}
                                    tailor={tailor}
                                    index={i}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}

function TailorCard({
    tailor,
    index,
}: {
    tailor: Tailor;
    index: number;
    key?: string;
}) {
    const navigate = useNavigate();
    const startingPrice =
        tailor.pricing && tailor.pricing.length > 0
            ? Math.min(...tailor.pricing.map((p) => p.price))
            : 0;

    const avgRating =
        tailor.reviews && tailor.reviews.length > 0
            ? (
                  tailor.reviews.reduce((acc, r) => acc + r.rating, 0) /
                  tailor.reviews.length
              ).toFixed(1)
            : 'New';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative flex flex-col bg-white card-shadow rounded-[2.5rem] overflow-hidden hover:-translate-y-1 transition-all border border-border-subtle/50"
        >
            {/* Portfolio Preview */}
            <div className="h-48 relative overflow-hidden">
                <div className="grid grid-cols-2 h-full gap-0.5">
                    <img
                        src={
                            tailor.portfolio?.[0]?.image ||
                            `https://picsum.photos/seed/${tailor._id}1/400/400`
                        }
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        alt=""
                    />
                    <img
                        src={
                            tailor.portfolio?.[1]?.image ||
                            `https://picsum.photos/seed/${tailor._id}2/400/400`
                        }
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        alt=""
                    />
                </div>
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md border border-border-subtle px-3 py-1.5 rounded-full flex items-center gap-1.5 z-10 card-shadow">
                    <Star className="w-3 h-3 text-accent fill-accent" />
                    <span className="text-[10px] font-bold text-text-primary leading-none">
                        {avgRating} ({tailor.reviews?.length || 0})
                    </span>
                </div>
            </div>

            {/* Card Content */}
            <div className="p-8 flex flex-col grow">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-[1.2rem] overflow-hidden border-2 border-accent/20 shrink-0 card-shadow">
                        <img
                            src={
                                tailor.profileImage ||
                                `https://picsum.photos/seed/${tailor._id}/200/200`
                            }
                            className="w-full h-full object-cover"
                            alt={tailor.fullName}
                        />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-text-primary tracking-tight leading-none mb-2">
                            {tailor.fullName}
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                            {tailor.specialization
                                .slice(0, 2)
                                .map((spec, sIdx) => (
                                    <span
                                        key={sIdx}
                                        className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-accent/5 text-accent rounded-lg border border-accent/10"
                                    >
                                        {spec}
                                    </span>
                                ))}
                            {tailor.specialization.length > 2 && (
                                <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-section-bg text-text-muted rounded-lg">
                                    +{tailor.specialization.length - 2}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="space-y-1">
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-1.5">
                            <Layers className="w-3 h-3" /> Experience
                        </p>
                        <p className="text-text-primary text-sm font-bold">
                            {tailor.experience} Years
                        </p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-1.5">
                            <MapPin className="w-3 h-3" /> Location
                        </p>
                        <p className="text-text-primary text-sm font-bold truncate">
                            {tailor.city || tailor.locationLabel || 'Unknown'}
                        </p>
                        {tailor.distance !== undefined && (
                            <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest mt-1">
                                {formatDistance(tailor.distance)} away
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between mt-auto pt-6 border-t border-border-subtle">
                    <div>
                        <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest mb-1 leading-none">
                            Starting from
                        </p>
                        <p className="text-xl font-bold text-text-primary tracking-tighter leading-none italic">
                            ₹{startingPrice || 350}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() =>
                                navigate(`/tailor-profile/${tailor._id}`)
                            }
                            className="px-6 py-3 bg-accent text-white rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-accent/20 hover:bg-accent-hover transition-all flex items-center gap-2"
                        >
                            View More <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
