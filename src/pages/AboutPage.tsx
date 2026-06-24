/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    Sparkles,
    User,
    Store,
    Scissors,
    Shield,
    Cpu,
    CreditCard,
    Rocket,
    Target,
    ArrowRight,
    CheckCircle2,
    Eye,
    Layers,
} from 'lucide-react';

/* ------------------ DESIGN SYSTEM ------------------ */
const COLORS = {
    primary: '#F05A28',
    bgMain: '#F4F4F4',
    bgBeige: '#E8DCD0',
    textPrimary: '#1C1C1C',
    textSecondary: '#6F6F6F',
    white: '#FFFFFF',
};

/* ------------------ REUSABLE COMPONENTS ------------------ */
const Section = ({ children, className = '', id = '' }) => (
    <section id={id} className={`py-20 px-6 md:px-12 lg:px-24 ${className}`}>
        <div className="max-w-7xl mx-auto">{children}</div>
    </section>
);

const BentoCard = ({ title, children, className = '', icon: Icon }) => (
    <div
        className={`p-8 rounded-3xl bg-white border border-[#E2E2E2] shadow-sm hover:shadow-md transition-all duration-300 ${className}`}
    >
        <div className="flex items-center gap-3 mb-6">
            {Icon && (
                <div className="p-2 rounded-lg bg-[#F05A28]/10 text-[#F05A28]">
                    <Icon size={20} />
                </div>
            )}
            <h3 className="text-xl font-bold text-[#1C1C1C]">{title}</h3>
        </div>
        <div className="text-[#6F6F6F] text-sm leading-relaxed">{children}</div>
    </div>
);

/* ------------------ MAIN PAGE ------------------ */
export default function AboutPage() {
    return (
        <div className="min-h-screen bg-[#F4F4F4]">
            <Header />

            {/* 🚀 HERO: The Bold Statement */}
            <Section className="pt-32 pb-20 text-center bg-white">
                <div className="max-w-4xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F05A28]/10 text-[#F05A28] text-xs font-bold uppercase tracking-widest mb-8">
                        <Sparkles size={14} /> The Future of Fashion
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-[#1C1C1C] mb-8 leading-[1.1]">
                        Redefining How You <br />
                        <span className="text-[#F05A28]">
                            Experience Fashion.
                        </span>
                    </h1>
                    <p className="text-xl text-[#6F6F6F] leading-relaxed max-w-2xl mx-auto">
                        We are blending artificial intelligence with a connected
                        ecosystem to eliminate guesswork and bring confidence to
                        every fashion choice.
                    </p>
                </div>
            </Section>

            {/* 🌍 OUR STORY: Problem & Solution */}
            <Section className="bg-[#E8DCD0]">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <div className="relative">
                        <div className="absolute -top-4 -left-4 w-24 h-24 bg-[#F05A28]/20 rounded-full blur-3xl"></div>
                        <h2 className="text-4xl font-bold text-[#1C1C1C] mb-6 leading-tight">
                            Fashion is about expression, <br />
                            <span className="text-[#F05A28]">
                                not guesswork.
                            </span>
                        </h2>
                        <p className="text-[#6F6F6F] text-lg mb-8 leading-relaxed">
                            For too long, online shopping has been a gamble.
                            "Will this fit?" "How will it actually look on me?"
                            We built this platform to solve a simple but
                            powerful problem:
                        </p>
                        <div className="p-6 bg-white rounded-2xl shadow-sm border-l-4 border-[#F05A28]">
                            <p className="text-[#1C1C1C] font-bold italic text-xl">
                                “What if you could see exactly how an outfit
                                looks on you before making a decision?”
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-6 bg-white rounded-3xl shadow-sm border border-[#E2E2E2] space-y-3">
                            <div className="w-10 h-10 rounded-full bg-[#F05A28] flex items-center justify-center text-white font-bold">
                                1
                            </div>
                            <p className="font-bold text-[#1C1C1C]">
                                Upload Photo
                            </p>
                            <p className="text-xs text-[#6F6F6F]">
                                Your digital identity begins with a single
                                image.
                            </p>
                        </div>
                        <div className="p-6 bg-white rounded-3xl shadow-sm border border-[#E2E2E2] space-y-3 mt-8">
                            <div className="w-10 h-10 rounded-full bg-[#F05A28] flex items-center justify-center text-white font-bold">
                                2
                            </div>
                            <p className="font-bold text-[#1C1C1C]">
                                AI Simulation
                            </p>
                            <p className="text-xs text-[#6F6F6F]">
                                Precision mapping of fabric and body structure.
                            </p>
                        </div>
                        <div className="p-6 bg-white rounded-3xl shadow-sm border border-[#E2E2E2] space-y-3">
                            <div className="w-10 h-10 rounded-full bg-[#F05A28] flex items-center justify-center text-white font-bold">
                                3
                            </div>
                            <p className="font-bold text-[#1C1C1C]">
                                Explore Shops
                            </p>
                            <p className="text-xs text-[#6F6F6F]">
                                Unlimited access to global designers and
                                sellers.
                            </p>
                        </div>
                        <div className="p-6 bg-white rounded-3xl shadow-sm border border-[#E2E2E2] space-y-3 mt-8">
                            <div className="w-10 h-10 rounded-full bg-[#F05A28] flex items-center justify-center text-white font-bold">
                                4
                            </div>
                            <p className="font-bold text-[#1C1C1C]">
                                Connect & Create
                            </p>
                            <p className="text-xs text-[#6F6F6F]">
                                Bridge the gap between digital and physical.
                            </p>
                        </div>
                    </div>
                </div>
            </Section>

            {/* 🍱 THE VALUE BENTO: For Users, Sellers, Tailors */}
            <Section>
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-[#1C1C1C] mb-4">
                        A Unified Ecosystem
                    </h2>
                    <p className="text-[#6F6F6F]">
                        Empowering every player in the fashion value chain.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <BentoCard
                        title="For the User"
                        icon={User}
                        className="md:col-span-1 bg-white"
                    >
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2">
                                <CheckCircle2
                                    size={16}
                                    className="text-[#F05A28]"
                                />{' '}
                                Visualize before choosing
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2
                                    size={16}
                                    className="text-[#F05A28]"
                                />{' '}
                                Eliminate wrong purchases
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2
                                    size={16}
                                    className="text-[#F05A28]"
                                />{' '}
                                Compare styles across shops
                            </li>
                        </ul>
                    </BentoCard>

                    <BentoCard
                        title="For the Seller"
                        icon={Store}
                        className="md:col-span-1 bg-[#F05A28]"
                    >
                        <div className=" space-y-3">
                            <ul className="space-y-3">
                                <li className="flex items-center gap-2">
                                    <CheckCircle2
                                        size={16}
                                        className="text-[#F05A28]"
                                    />{' '}
                                    Interactive showcasing
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2
                                        size={16}
                                        className="text-[#F05A28]"
                                    />{' '}
                                    High-conversion engagement
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2
                                        size={16}
                                        className="text-[#F05A28]"
                                    />{' '}
                                    Modern digital storefront
                                </li>
                            </ul>
                        </div>
                    </BentoCard>

                    <BentoCard
                        title="For the Tailor"
                        icon={Scissors}
                        className="md:col-span-1 bg-white"
                    >
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2">
                                <CheckCircle2
                                    size={16}
                                    className="text-[#F05A28]"
                                />{' '}
                                Digital professional portfolio
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2
                                    size={16}
                                    className="text-[#F05A28]"
                                />{' '}
                                Showcase craftsmanship
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2
                                    size={16}
                                    className="text-[#F05A28]"
                                />{' '}
                                Direct client connection
                            </li>
                        </ul>
                    </BentoCard>
                </div>

                {/* THE LOOP VISUAL */}
                <div className="mt-12 p-10 rounded-[3rem] bg-white border border-[#E2E2E2] text-center shadow-sm">
                    <div className="flex flex-col md:flex-row justify-around items-center gap-8">
                        <div className="flex flex-col items-center">
                            <div className="w-16 h-16 rounded-full bg-[#F05A28]/10 flex items-center justify-center text-[#F05A28] mb-3">
                                <Store size={32} />
                            </div>
                            <span className="font-bold text-[#1C1C1C]">
                                Sellers Provide Design
                            </span>
                        </div>
                        <ArrowRight className="hidden md:block text-[#A0A0A0]" />
                        <div className="flex flex-col items-center">
                            <div className="w-16 h-16 rounded-full bg-[#F05A28] flex items-center justify-center text-white mb-3">
                                <Cpu size={32} />
                            </div>
                            <span className="font-bold text-[#1C1C1C]">
                                AI Simulates Fit
                            </span>
                        </div>
                        <ArrowRight className="hidden md:block text-[#A0A0A0]" />
                        <div className="flex flex-col items-center">
                            <div className="w-16 h-16 rounded-full bg-[#F05A28]/10 flex items-center justify-center text-[#F05A28] mb-3">
                                <Scissors size={32} />
                            </div>
                            <span className="font-bold text-[#1C1C1C]">
                                Tailors Execute Reality
                            </span>
                        </div>
                    </div>
                    <p className="mt-10 text-[#6F6F6F] text-sm italic">
                        A complete, unified loop where creativity meets
                        technology.
                    </p>
                </div>
            </Section>

            {/* 🤖 TECH & TRUST: The Core */}
            <Section className="bg-white">
                <div className="grid lg:grid-cols-3 gap-8">
                    <BentoCard
                        title="Powered by AI"
                        icon={Cpu}
                        className="lg:col-span-2"
                    >
                        <p className="mb-4">
                            Our core is built on advanced neural networks that
                            understand complex human geometry.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 rounded-2xl bg-[#F4F4F4] border border-[#E2E2E2]">
                                <span className="block font-bold text-[#1C1C1C] mb-1">
                                    Body Mapping
                                </span>
                                <span className="text-xs">
                                    Realistic structure analysis.
                                </span>
                            </div>
                            <div className="p-4 rounded-2xl bg-[#F4F4F4] border border-[#E2E2E2]">
                                <span className="block font-bold text-[#1C1C1C] mb-1">
                                    Fabric Flow
                                </span>
                                <span className="text-xs">
                                    Simulated textile behavior.
                                </span>
                            </div>
                            <div className="p-4 rounded-2xl bg-[#F4F4F4] border border-[#E2E2E2]">
                                <span className="block font-bold text-[#1C1C1C] mb-1">
                                    Visual Fidelity
                                </span>
                                <span className="text-xs">
                                    High-resolution previews.
                                </span>
                            </div>
                        </div>
                    </BentoCard>
                    <BentoCard title="Credit System" icon={CreditCard}>
                        <p className="text-sm mb-4">
                            Transparent, simple, and fair.
                        </p>
                        <div className="text-center p-4 rounded-2xl bg-[#F05A28] text-white font-bold text-lg">
                            1 Try-On = 1 Credit
                        </div>
                        <p className="text-xs mt-4 text-center italic">
                            Usable across all shops globally.
                        </p>
                    </BentoCard>
                    <BentoCard
                        title="Privacy First"
                        icon={Shield}
                        className="lg:col-span-3"
                    >
                        <div className="flex flex-col md:flex-row gap-8 items-center">
                            <p className="md:w-2/3">
                                Your images are sensitive, and we treat them as
                                such.
                                <span className="font-bold text-[#1C1C1C]">
                                    {' '}
                                    We never sell your data.
                                </span>
                                All uploaded photos are used strictly for
                                generating your try-on results and are secured
                                with enterprise-grade encryption.
                            </p>
                            <div className="md:w-1/3 flex gap-3">
                                <div className="p-3 rounded-xl bg-green-100 text-green-700 text-xs font-bold flex items-center gap-2">
                                    <CheckCircle2 size={14} /> Private
                                </div>
                                <div className="p-3 rounded-xl bg-green-100 text-green-700 text-xs font-bold flex items-center gap-2">
                                    <CheckCircle2 size={14} /> Secure
                                </div>
                            </div>
                        </div>
                    </BentoCard>
                </div>
            </Section>

            {/* 🎯 VISION & MISSION: The Final Note */}
            <Section className="bg-[#0f0f0f] text-white text-center">
                <div className="max-w-4xl mx-auto">
                    <div className="flex justify-center mb-6">
                        <Rocket className="text-[#F05A28]" size={48} />
                    </div>
                    <h2 className="text-4xl font-bold mb-8 text-[#F05A28]">
                        Our Vision for the Future
                    </h2>
                    <p className="text-xl text-[#A0A0A0] leading-relaxed mb-12">
                        To build a world where{' '}
                        <span className="text-white font-semibold">
                            trying comes before buying
                        </span>
                        . We aim to transform how people discover, experience,
                        and create fashion globally—making decisions confident
                        and creativity limitless.
                    </p>

                    <div className="grid md:grid-cols-2 gap-8 text-left">
                        <div className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <Target className="text-[#F05A28]" />
                                <h3 className="text-xl font-bold text-white">
                                    Our Mission
                                </h3>
                            </div>
                            <p className="text-[#A0A0A0] text-sm leading-relaxed">
                                To eliminate uncertainty in fashion through AI
                                and create a platform where users explore
                                freely, sellers grow effectively, and tailors
                                showcase their craft.
                            </p>
                        </div>
                        <div className="p-8 rounded-3xl bg-[#F05A28] text-white">
                            <div className="flex items-center gap-3 mb-4">
                                <Sparkles />
                                <h3 className="text-xl font-bold">
                                    Join the Revolution
                                </h3>
                            </div>
                            <p className="text-sm opacity-90 leading-relaxed mb-6">
                                This is not just a platform. It’s the future of
                                fashion experience. Come be a part of it.
                            </p>
                            <button className="px-6 py-3 bg-white text-[#F05A28] rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-[#F4F4F4] transition-all">
                                Get in Touch <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </Section>

            <Footer />
        </div>
    );
}
