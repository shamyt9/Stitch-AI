/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    User,
    Store,
    Scissors,
    Sparkles,
    Image as ImageIcon,
    CreditCard,
    ShoppingBag,
    ArrowRight,
    CheckCircle2,
    Layers,
    Palette,
    Users,
    Zap,
} from 'lucide-react';

/* ------------------ DESIGN SYSTEM CONSTANTS ------------------ */
const COLORS = {
    primary: '#F05A28',
    primaryHover: '#D94A1E',
    bgMain: '#F4F4F4',
    bgBeige: '#E8DCD0',
    textPrimary: '#1C1C1C',
    textSecondary: '#6F6F6F',
    textMuted: '#A0A0A0',
    borderSubtle: '#E2E2E2',
    borderStrong: '#D1D1D1',
    white: '#FFFFFF',
    accentLight: 'rgba(240,90,40,0.1)',
    accentGlow: 'rgba(240,90,40,0.25)',
};

/* ------------------ REUSABLE COMPONENTS ------------------ */
const Section = ({ children, className = '', id = '' }) => (
    <section id={id} className={`py-20 px-6 md:px-12 lg:px-24 ${className}`}>
        <div className="max-w-7xl mx-auto">{children}</div>
    </section>
);

const FlowStep = ({ icon: Icon, title, description, stepNumber }) => (
    <div className="relative group">
        <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-white border-2 border-[#E2E2E2] group-hover:border-[#F05A28] transition-all duration-300 flex items-center justify-center mb-6 shadow-sm group-hover:shadow-md">
                <Icon className="text-[#F05A28] w-7 h-7" />
            </div>
            <span className="text-xs font-bold text-[#F05A28] uppercase tracking-widest mb-2">
                Step {stepNumber}
            </span>
            <h3 className="text-lg font-bold text-[#1C1C1C] mb-3">{title}</h3>
            <p className="text-[#6F6F6F] text-sm leading-relaxed max-w-[250px] mx-auto">
                {description}
            </p>
        </div>
        {/* Connecting line for desktop */}
        <div className="hidden lg:block absolute top-8 left-full w-full h-[2px] bg-gradient-to-r from-[#F05A28] to-transparent opacity-20 z-[-1]"></div>
    </div>
);

const FeatureCard = ({ icon: Icon, title, points, highlight = false }) => (
    <div
        className={`p-8 rounded-3xl border transition-all duration-300 ${
            highlight
                ? 'bg-white border-[#F05A28] shadow-xl scale-105 z-10'
                : 'bg-white border-[#E2E2E2] shadow-sm hover:shadow-md'
        }`}
    >
        <div className="w-12 h-12 rounded-xl bg-[#F05A28]/10 flex items-center justify-center mb-6">
            <Icon className="text-[#F05A28] w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-[#1C1C1C] mb-6">{title}</h3>
        <ul className="space-y-4">
            {points.map((p, i) => (
                <li
                    key={i}
                    className="flex items-start gap-3 text-sm text-[#6F6F6F]"
                >
                    <CheckCircle2 className="w-4 h-4 text-[#F05A28] mt-0.5 flex-shrink-0" />
                    <span>{p}</span>
                </li>
            ))}
        </ul>
    </div>
);

/* ------------------ MAIN PAGE ------------------ */
export default function HowItWorksPage() {
    return (
        <div className="min-h-screen bg-[#F4F4F4]">
            <Header />

            {/* 🔥 HERO SECTION: The Value Proposition */}
            <Section className="text-center pt-32 pb-20 bg-gradient-to-b from-white to-[#F4F4F4]">
                <div className="max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F05A28]/10 text-[#F05A28] text-xs font-bold uppercase tracking-wider mb-6">
                        <Sparkles size={14} /> AI-Powered Fashion Ecosystem
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black text-[#1C1C1C] mb-6 leading-tight">
                        Experience Fashion <br />
                        <span className="text-[#F05A28]">Before You Buy.</span>
                    </h1>
                    <p className="text-lg text-[#6F6F6F] leading-relaxed mb-10">
                        A seamless bridge between{' '}
                        <span className="font-semibold text-[#1C1C1C]">
                            Sellers
                        </span>
                        ,
                        <span className="font-semibold text-[#1C1C1C]">
                            {' '}
                            Tailors
                        </span>
                        , and{' '}
                        <span className="font-semibold text-[#1C1C1C]">
                            Users
                        </span>
                        . Try virtually, connect instantly, and wear perfectly.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <button className="px-8 py-4 bg-[#F05A28] text-white font-bold rounded-xl hover:bg-[#D94A1E] transition-all shadow-lg shadow-[#F05A28]/30">
                            Get Started
                        </button>
                        <button className="px-8 py-4 bg-white text-[#1C1C1C] font-bold rounded-xl border border-[#E2E2E2] hover:bg-[#F9F9F9] transition-all">
                            Learn More
                        </button>
                    </div>
                </div>
            </Section>

            {/* 👤 USER JOURNEY: Detailed Step-by-Step */}
            <Section className="bg-white">
                <div className="text-center mb-20">
                    <h2 className="text-3xl md:text-4xl font-bold text-[#1C1C1C] mb-4">
                        The User Experience
                    </h2>
                    <p className="text-[#6F6F6F]">
                        Your journey from a photo to a perfect outfit
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-12 lg:gap-6">
                    <FlowStep
                        stepNumber="1"
                        icon={ImageIcon}
                        title="Upload Base"
                        description="Upload a clear, front-facing photo to create your AI avatar."
                    />
                    <FlowStep
                        stepNumber="2"
                        icon={CreditCard}
                        title="Get Credits"
                        description="Acquire global credits used to try on outfits across any shop."
                    />
                    <FlowStep
                        stepNumber="3"
                        icon={ShoppingBag}
                        title="Explore Shops"
                        description="Browse multiple curated stores and find designs you love."
                    />

                    <FlowStep
                        stepNumber="4"
                        icon={Users}
                        title="Connect"
                        description="Connect with different seller and get free credits on each shop."
                    />
                    <FlowStep
                        stepNumber="5"
                        icon={Zap}
                        title="Virtual Try-On"
                        description="Instantly see how an outfit looks on you with 1 credit."
                    />
                </div>
            </Section>

            {/* 🏬 & ✂️ PROFESSIONAL HUB: Sellers vs Tailors */}
            <Section className="bg-[#E8DCD0]">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-[#1C1C1C] mb-4">
                        The Professional Hub
                    </h2>
                    <p className="text-[#6F6F6F]">
                        Empowering sellers to showcase and tailors to execute
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <FeatureCard
                        icon={Store}
                        title="For Sellers (The Shop)"
                        points={[
                            'Register and customize your digital storefront',
                            'Upload product images and fabric details',
                            'Enable AI try-on for your catalog items',
                            'Increase visibility and user engagement',
                            'Track try-on analytics via Seller Dashboard',
                        ]}
                    />
                    <FeatureCard
                        icon={Scissors}
                        title="For Tailors (The Craft)"
                        highlight={true}
                        points={[
                            'Create a professional portfolio of past work',
                            'Highlight specializations (Suits, Bridal, etc.)',
                            'Get discovered by users looking for expertise',
                            'Collaborate with sellers to execute designs',
                            'Manage requests through Tailor Dashboard',
                        ]}
                    />
                </div>
            </Section>

            {/* 🔗 THE NETWORK: Your USP */}
            <Section>
                <div className="bg-[#1C1C1C] rounded-[3rem] p-8 md:p-16 text-white overflow-hidden relative">
                    {/* Decorative background glow */}
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#F05A28] rounded-full blur-[120px] opacity-30"></div>
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#F05A28] rounded-full blur-[120px] opacity-20"></div>

                    <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 rounded-lg bg-[#F05A28]">
                                    <Layers className="text-white w-5 h-5" />
                                </div>
                                <span className="font-bold tracking-widest uppercase text-sm text-[#F05A28]">
                                    The Ecosystem USP
                                </span>
                            </div>
                            <h2 className="text-4xl font-bold mb-6 leading-tight text-white ">
                                More than just AI. <br />
                                An end-to-end fashion loop.
                            </h2>
                            <p className="text-[#A0A0A0] text-lg mb-8 leading-relaxed">
                                We don't just show you how clothes look; we
                                provide the infrastructure to actually get them
                                made.
                                <span className="text-white font-semibold">
                                    {' '}
                                    Seller designs it → AI simulates it → Tailor
                                    stitches it.
                                </span>
                            </p>
                            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                                <Palette className="text-[#F05A28]" />
                                <span className="text-sm italic">
                                    "The complete journey from digital dream to
                                    physical reality."
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div className="p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 flex items-center gap-6">
                                <div className="w-12 h-12 rounded-full bg-[#F05A28] flex items-center justify-center font-bold">
                                    1
                                </div>
                                <div>
                                    <h4 className="font-bold text-[#f5f5f5]">
                                        Discover
                                    </h4>
                                    <p className="text-sm text-[#A0A0A0]">
                                        User finds a design in a Seller's shop.
                                    </p>
                                </div>
                            </div>
                            <div className="p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 flex items-center gap-6">
                                <div className="w-12 h-12 rounded-full bg-[#F05A28] flex items-center justify-center font-bold">
                                    2
                                </div>
                                <div>
                                    <h4 className="font-bold text-[#f5f5f5]">
                                        Validate
                                    </h4>
                                    <p className="text-sm text-[#A0A0A0]">
                                        AI Try-On confirms the look and fit.
                                    </p>
                                </div>
                            </div>
                            <div className="p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 flex items-center gap-6">
                                <div className="w-12 h-12 rounded-full bg-[#F05A28] flex items-center justify-center font-bold">
                                    3
                                </div>
                                <div>
                                    <h4 className="font-bold text-[#f5f5f5]">
                                        Realize
                                    </h4>
                                    <p className="text-sm text-[#A0A0A0]">
                                        Tailor executes the design for the user.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Section>

            {/* 💳 CREDIT SYSTEM: Monetization */}
            <Section className="bg-[#E8DCD0] text-center">
                <div className="max-w-2xl mx-auto bg-white p-10 rounded-[2rem] shadow-xl border border-[#D1D1D1] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#F05A28]/10 rounded-bl-full"></div>

                    <div className="w-16 h-16 bg-[#F05A28]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CreditCard className="text-[#F05A28] w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-[#1C1C1C] mb-4">
                        Simple Credit System
                    </h2>
                    <p className="text-[#6F6F6F] mb-8 leading-relaxed">
                        <span className="font-bold text-[#1C1C1C]">
                            1 Try-On = 1 Credit.
                        </span>
                        <br />
                        Our credits are localized.You can use credits on each
                        particular shop from which you are connected.
                    </p>
                    {/* <div className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F4F4F4] border border-[#E2E2E2] font-semibold text-sm text-[#1C1C1C]">
                        <ArrowRight size={16} className="text-[#F05A28]" />
                        Explore Pricing Plans
                    </div> */}
                </div>
            </Section>

            <Footer />
        </div>
    );
}
