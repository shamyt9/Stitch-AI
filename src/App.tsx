/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    BrowserRouter as Router,
    Routes,
    Route,
    useNavigate,
    Link,
} from 'react-router-dom';
import {
    Upload,
    Shirt,
    Sparkles,
    Zap,
    CheckCircle2,
    ArrowRight,
    CreditCard,
    Users,
    Store,
    Scissors,
    MousePointer2,
    Menu,
    X,
    User,
} from 'lucide-react';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import SellerDashboard from './pages/seller/SellerDashboard';
import TailorDashboard from './pages/tailor/TailorDashboard';
import ExploreShops from './pages/ExploreShops';
import ShopPage from './pages/ShopPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import HowItWorksPage from './pages/HowItWorksPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FaqsPage from './pages/FaqsPage';
import ExploreTailors from './pages/ExploreTailors';
import TailorProfilePage from './pages/TailorProfilePage';
import Header from './components/Header';
import Footer from './components/Footer';
import beforeImage from './assets/images/before.png';
import afterImage from './assets/images/after.png';

const Section = ({
    children,
    className = '',
    id,
}: {
    children: React.ReactNode;
    className?: string;
    id?: string;
}) => (
    <section
        id={id}
        className={`py-16 md:py-24 px-6 md:px-12 lg:px-24 border-t border-border-subtle ${className}`}
    >
        <div className="max-w-7xl mx-auto">{children}</div>
    </section>
);

const FeatureCard = ({
    icon: Icon,
    title,
    description,
}: {
    icon: any;
    title: string;
    description: string;
}) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="p-8 rounded-[1.5rem] bg-white card-shadow hover:border-accent/40 transition-all group border border-transparent"
    >
        <div className="w-12 h-12 rounded-xl bg-accent/5 flex items-center justify-center mb-6 border border-accent/10 group-hover:bg-accent transition-colors">
            <Icon className="w-6 h-6 text-accent group-hover:text-white transition-colors" />
        </div>
        <h3 className="text-xl font-bold text-text-primary mb-3 tracking-tight uppercase">
            {title}
        </h3>
        <p className="text-text-secondary leading-relaxed font-sans text-sm">
            {description}
        </p>
    </motion.div>
);

const Step = ({
    number,
    title,
    text,
}: {
    number: string;
    title: string;
    text: string;
}) => (
    <div className="flex flex-col items-center text-center">
        <div className="text-6xl font-mono font-bold text-rose-500 mb-4">
            {number}
        </div>
        <h4 className="text-xl font-bold text-text-primary mb-2 tracking-tight uppercase">
            {title}
        </h4>
        <p className="text-text-secondary text-sm max-w-xs">{text}</p>
    </div>
);

export default function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/seller/dashboard" element={<SellerDashboard />} />
                <Route path="/tailor/dashboard" element={<TailorDashboard />} />
                <Route path="/shops" element={<ExploreShops />} />
                <Route path="/shop/:sellerId" element={<ShopPage />} />
                <Route
                    path="/product/:productId"
                    element={<ProductDetailsPage />}
                />
                <Route path="/tailors" element={<ExploreTailors />} />
                <Route
                    path="/tailor-profile/:tailorId"
                    element={<TailorProfilePage />}
                />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/faqs" element={<FaqsPage />} />
            </Routes>
        </Router>
    );
}

function LandingPage() {
    const navigate = useNavigate();

    const fadeIn = {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6 },
    };

    const staggerContainer = {
        initial: { opacity: 0 },
        whileInView: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
        viewport: { once: true },
    };

    return (
        <div className="min-h-screen bg-main-bg selection:bg-accent selection:text-white">
            <Header />
            <LandingContent />
            <Footer />
        </div>
    );
}

function LandingContent() {
    const navigate = useNavigate();

    const fadeIn = {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6 },
    };

    const staggerContainer = {
        initial: { opacity: 0 },
        whileInView: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
        viewport: { once: true },
    };

    return (
        <>
            <section className="pt-32 md:pt-48 pb-16 md:pb-32 px-6 md:px-12 relative overflow-hidden">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] md:text-[10px] font-bold uppercase tracking-[2px] mb-8">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            AI-POWERED TRY-ON
                        </div>
                        <h1 className="text-5xl md:text-6xl font-black font-display tracking-tight text-text-primary mb-8 uppercase">
                            Try Clothes <br />
                            Virtually{' '}
                            <span className="text-accent underline decoration-accent/20 underline-offset-8">
                                Instantly.
                            </span>
                        </h1>
                        <p className="text-base md:text-lg text-text-secondary leading-relaxed max-w-md mb-10 font-sans">
                            Upload your photo and instantly see how any outfit
                            looks on you with realistic AI try-on. No more
                            guesswork, no more wrong fits.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={() => navigate('/auth')}
                                className="w-full sm:w-auto px-10 py-5 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent/90 transition-all accent-glow flex items-center justify-center gap-2 uppercase tracking-widest"
                            >
                                Try for Free <ArrowRight className="w-5 h-5" />
                            </button>
                            <button className="w-full sm:w-auto px-10 py-5 bg-white border border-border-subtle text-text-primary rounded-xl text-sm font-bold hover:border-accent transition-all flex items-center justify-center gap-2 uppercase tracking-widest">
                                Watch Demo
                            </button>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="relative h-[400px] md:h-[560px] bg-section-bg rounded-[3rem] overflow-hidden border border-border-subtle shadow-premium mt-12 lg:mt-0"
                    >
                        <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 to-transparent" />

                        <div className="absolute inset-0 flex items-center justify-center p-12">
                            <div className="w-full h-full relative border-2 border-dashed border-accent/10 rounded-[2rem] flex flex-col items-center justify-center">
                                <div className="grid grid-cols-2 w-full h-full">
                                    <div className="flex flex-col items-center justify-center border-r border-border-subtle p-8 text-center">
                                        <div className="w-40 h-56 bg-white card-shadow rounded-2xl flex items-center justify-center mb-6 border border-border-subtle group hover:border-accent/30 transition-all">
                                            <Upload className="w-10 h-10 text-text-muted group-hover:text-accent transition-colors" />
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                                            Your Upload
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center justify-center p-8 text-center relative">
                                        <div className="w-10 h-10 bg-accent rounded-full shadow-lg shadow-accent/20 flex items-center justify-center absolute -left-5 top-1/2 -translate-y-1/2 z-10 hover:scale-110 transition-transform">
                                            <ArrowRight className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="w-40 h-56 bg-neutral-950 rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden group shadow-2xl">
                                            <div className="absolute inset-0 bg-accent/20 blur-2xl group-hover:opacity-100 transition-opacity" />
                                            <span className="text-[10px] font-bold text-accent relative z-10 italic uppercase">
                                                AI Generated
                                            </span>
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                                            Final Result
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Section 2: PROBLEM */}
            <Section className="bg-transparent border-t border-border-subtle">
                <div className="grid lg:grid-cols-2 gap-12 md:gap-24 py-12 items-center">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-black font-display text-text-primary mb-8 tracking-tight uppercase">
                            Buying clothes online shouldn’t be a <br />
                            <span className="text-accent underline decoration-accent/30 underline-offset-8">
                                guessing game.
                            </span>
                        </h2>
                    </div>
                    <div className="space-y-8">
                        <p className="text-base md:text-lg text-text-secondary font-sans leading-relaxed">
                            We've all been there: you see a beautiful outfit,
                            but you're not sure if it suits you. Returns are a
                            hassle, sizing is inconsistent, and visualization is
                            hard.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {[
                                {
                                    label: 'of online fashion purchases are returned ',
                                    value: '40%',
                                },
                                {
                                    label: 'of users struggle with sizing',
                                    value: '85%',
                                },
                            ].map((stat, i) => (
                                <div
                                    key={i}
                                    className="p-8 rounded-[1.5rem] bg-white card-shadow border border-border-subtle"
                                >
                                    <p className="text-4xl font-black font-mono text-text-primary tracking-tighter">
                                        {stat.value}
                                    </p>
                                    <p className="text-[10px] text-text-muted mt-2 uppercase tracking-[2px] font-extrabold">
                                        {stat.label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </Section>

            {/* Section 3: SOLUTION (PRODUCT INTRO) */}
            <Section className="bg-section-bg/50 overflow-hidden">
                <div className="max-w-4xl">
                    <motion.div {...fadeIn}>
                        <div className="text-accent text-sm font-bold uppercase tracking-[3px] mb-4">
                            ● Full-Body AI Rendering
                        </div>
                        <h2 className="text-3xl md:text-4xl font-black font-display text-text-primary mb-10 leading-tight uppercase tracking-tight">
                            Meet StitchAI: Your Personal <br />
                            <span className="text-accent underline decoration-accent/10 underline-offset-8">
                                Digital Dressing Room.
                            </span>
                        </h2>
                        <div className="space-y-12">
                            <div className="flex flex-col sm:flex-row gap-8 items-start">
                                <div className="w-16 h-16 flex-shrink-0 rounded-2xl bg-white card-shadow flex items-center justify-center border border-border-subtle">
                                    <Sparkles className="w-8 h-8 text-accent" />
                                </div>
                                <div>
                                    <h3 className="text-lg md:text-xl font-bold text-text-primary mb-4 uppercase tracking-tight">
                                        Upload, Select, Transform
                                    </h3>
                                    <p className="text-text-secondary text-base leading-relaxed max-w-2xl font-sans font-medium">
                                        Our AI understands your body and the
                                        outfit to generate a realistic try-on in
                                        seconds.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </Section>

            {/* Section 4: FEATURES */}
            <Section id="features" className="bg-main-bg">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <h2 className="text-3xl md:text-4xl font-black font-display text-text-primary mb-6 uppercase tracking-tight">
                        Powerful features for the modern shopper.
                    </h2>
                    <p className="text-sm text-text-secondary uppercase tracking-widest font-bold">
                        The future of fashion tech is here.
                    </p>
                </div>
                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    whileInView="whileInView"
                    viewport={{ once: true }}
                    className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
                >
                    <FeatureCard
                        icon={Sparkles}
                        title="Try Before You Buy"
                        description="Know exactly how you'll look before you spend a single dollar."
                    />
                    <FeatureCard
                        icon={MousePointer2}
                        title="Perfect Fit Prediction"
                        description="Our physics-based fabric technology models true accurate sizing."
                    />
                    <FeatureCard
                        icon={CreditCard}
                        title="Pay Only When You Use"
                        description="Transparent pricing with simple credits for each generation."
                    />
                    <FeatureCard
                        icon={Store}
                        title="For Sellers"
                        description="Try items directly from major retail web portals."
                    />
                    <FeatureCard
                        icon={Scissors}
                        title="For Tailor"
                        description="Perfect for custom fittings and bespoke previews."
                    />
                    <FeatureCard
                        icon={Zap}
                        title="Ultra Realistic"
                        description="Powered by physics-based fabric draping technology."
                    />
                </motion.div>
            </Section>

            {/* Section 5: HOW IT WORKS */}
            <Section id="how-it-works" className="bg-transparent">
                <div className="text-center mb-16 md:mb-24">
                    <h2 className="text-3xl md:text-4xl font-black font-display text-text-primary mb-6 tracking-tight uppercase">
                        Magic in 3 steps.
                    </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16 relative">
                    <div className="hidden md:block absolute top-[2.5rem] left-[15%] right-[15%] h-[1px] bg-border-subtle z-0 " />
                    <Step
                        number="01"
                        title="Upload Photo"
                        text="High resolution photos produce photorealistic results."
                    />
                    <Step
                        number="02"
                        title="Choose Outfit"
                        text="Pick any garment from our catalog or a retail link."
                    />
                    <Step
                        number="03"
                        title="Get Result"
                        text="Witness the transformation in under 5 seconds."
                    />
                </div>
            </Section>

            {/* Section 6: USE CASES */}
            <Section className="bg-section-bg/30">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {[
                        {
                            title: 'Online Shoppers',
                            icon: Users,
                            benefit:
                                'Try before you buy. Reduce return frustration and find your perfect style instantly.',
                        },
                        {
                            title: 'Fashion Sellers',
                            icon: Store,
                            benefit:
                                'Showcase how clothes look on real customers. Boost conversion and lower return rates.',
                        },
                        {
                            title: 'Custom Tailors',
                            icon: Scissors,
                            benefit:
                                'Visualize bespoke fits for your clients before you even pick up the needle.',
                        },
                    ].map((useCase, i) => (
                        <div
                            key={i}
                            className="relative p-8 md:p-12 rounded-[2rem] bg-white card-shadow group hover:border-accent/40 transition-all font-sans border border-transparent"
                        >
                            <useCase.icon className="w-8 h-8 md:w-10 md:h-10 text-accent mb-6 md:mb-8" />
                            <h3 className="text-xl md:text-2xl font-black text-text-primary mb-4 uppercase tracking-tight font-display">
                                {useCase.title}
                            </h3>
                            <p className="text-text-secondary leading-relaxed text-sm font-medium">
                                {useCase.benefit}
                            </p>
                        </div>
                    ))}
                </div>
            </Section>

            {/* Section 7: CREDIT SYSTEM EXPLANATION */}
            <Section id="pricing" className="bg-transparent">
                <div className="max-w-5xl mx-auto rounded-[2rem] md:rounded-[3rem] bg-accent p-8 md:p-24 text-white relative overflow-hidden accent-glow font-premium">
                    <div className="absolute top-0 right-0 p-12 opacity-20 transform translate-x-1/4 -translate-y-1/4">
                        <CreditCard className="w-64 h-64 md:w-96 md:h-96" />
                    </div>
                    <div className="relative z-10">
                        <div className="inline-block px-4 py-1.5 rounded-full bg-white/20 text-white text-sm font-bold uppercase tracking-widest mb-8 border border-white/20 backdrop-blur-md">
                            Subscription Free
                        </div>
                        <h2 className="text-3xl md:text-5xl font-bold font-display mb-10 md:mb-12 leading-tight tracking-tight uppercase">
                            Simple, transparent <br /> credit system.
                        </h2>
                        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
                            <div className="space-y-6 md:space-y-8">
                                <div className="flex gap-4 items-center">
                                    <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
                                    <p className="text-white text-base md:text-lg font-bold tracking-tight uppercase">
                                        1 Try-On = 1 Credit
                                    </p>
                                </div>
                                <div className="flex gap-4 items-center">
                                    <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
                                    <p className="text-white text-base md:text-lg font-bold tracking-tight uppercase">
                                        Credits Never Expire
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-6 md:space-y-8">
                                <div className="flex gap-4 items-center">
                                    <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
                                    <p className="text-white text-base md:text-lg font-bold tracking-tight uppercase">
                                        Bulk discounts available
                                    </p>
                                </div>
                                <div className="flex gap-4 items-center">
                                    <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-white" />
                                    <p className="text-white text-base md:text-lg font-bold tracking-tight uppercase">
                                        Request credits from brands
                                    </p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => navigate('/auth')}
                            className="mt-12 md:mt-16 w-full sm:w-auto px-12 py-6 bg-white text-accent rounded-xl font-black text-lg md:text-xl hover:scale-105 transition-transform uppercase tracking-tighter"
                        >
                            Start Trying Now
                        </button>
                    </div>
                </div>
            </Section>

            {/* Section 8: SHOWCASE / RESULTS (CONTENT DIRECTION) */}
            <Section className="bg-transparent">
                <div className="text-center mb-16 md:mb-24">
                    <h2 className="text-3xl md:text-4xl font-black font-display text-text-primary mb-6 tracking-tight uppercase">
                        See the transformation.
                    </h2>
                    <p className="text-sm text-text-secondary font-bold uppercase tracking-[4px]">
                        Hyper-realistic AI visuals.
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1 bg-border-subtle p-1 rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden card-shadow">
                    <div className="relative aspect-square bg-neutral-100 rounded-t-[1.3rem] md:rounded-t-none md:rounded-l-[2rem] flex items-center justify-center overflow-hidden group">
                        <img
                            src={beforeImage}
                            alt="Before"
                            className="w-full h-full object-cover grayscale opacity-60 transition-all group-hover:grayscale-0 group-hover:opacity-100"
                            referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-6 md:top-8 left-6 md:left-8 bg-white/80 backdrop-blur-md border border-border-subtle px-3 md:px-4 py-1.5 md:py-2 text-text-primary text-[9px] md:text-[10px] font-bold uppercase tracking-widest rounded-full">
                            Your Input Photo
                        </div>
                    </div>
                    <div className="relative aspect-square bg-neutral-900 rounded-b-[1.3rem] md:rounded-b-none md:rounded-r-[2rem] flex items-center justify-center overflow-hidden">
                        <img
                            src={afterImage}
                            alt="After"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-6 md:top-8 left-6 md:left-8 bg-accent px-3 md:px-4 py-1.5 md:py-2 text-white text-[9px] md:text-[10px] font-bold uppercase tracking-widest rounded-full">
                            AI Generation
                        </div>
                        <div className="absolute bottom-6 md:bottom-10 right-6 md:right-10 p-4 md:p-5 bg-white/80 backdrop-blur-md border border-border-subtle shadow-2xl rounded-2xl flex items-center gap-3 md:gap-4 scale-90 md:scale-100">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-accent/20 flex items-center justify-center border border-accent/10">
                                <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-accent" />
                            </div>
                            <span className="text-[10px] md:text-xs font-bold text-text-primary uppercase tracking-tight leading-none">
                                Physics Engine: <br className="md:hidden" /> Fit
                                Perfect
                            </span>
                        </div>
                    </div>
                </div>
            </Section>

            {/* Section 9: CTA (STRONG) */}
            <section className="py-24 md:py-40 px-6 overflow-hidden relative border-t border-border-subtle">
                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <motion.div {...fadeIn}>
                        <div className="text-accent text-[10px] md:text-[11px] font-black uppercase tracking-[5px] mb-8">
                            ● Join the future
                        </div>
                        <h2 className="text-5xl md:text-6xl font-black font-display text-text-primary mb-10 md:mb-12 tracking-tight leading-tight uppercase">
                            REDEFINE YOUR <br />
                            <span className="text-accent mr-4">
                                FASHION
                            </span>{' '}
                            WORLD.
                        </h2>
                        <p className="text-base md:text-lg text-text-secondary mb-12 md:mb-16 max-w-xl mx-auto font-sans leading-relaxed font-medium">
                            Join thousands of smart shoppers and brands already
                            using StitchAI to save time and look their best.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center items-center">
                            <button
                                onClick={() => navigate('/auth')}
                                className="w-full sm:w-auto px-12 py-6 bg-accent text-white rounded-xl text-sm font-bold hover:bg-accent-hover transition-all shadow-xl shadow-accent/20 uppercase tracking-widest"
                            >
                                Start Now
                            </button>
                            <button className="w-full sm:w-auto px-12 py-6 bg-white border-2 border-border-subtle text-text-primary rounded-xl font-black text-xl md:text-2xl hover:border-accent transition-all uppercase tracking-tighter">
                                Watch Demo
                            </button>
                        </div>
                    </motion.div>
                </div>
            </section>
        </>
    );
}
