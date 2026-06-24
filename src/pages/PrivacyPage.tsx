/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    ShieldCheck,
    Lock,
    Eye,
    User,
    Image as ImageIcon,
    CreditCard,
    Database,
    Trash2,
    Cookie,
    Scale,
    Mail,
    ArrowRight,
    CheckCircle2,
    Info,
} from 'lucide-react';

/* ------------------ DESIGN SYSTEM ------------------ */
const COLORS = {
    primary: '#F05A28',
    bgMain: '#F4F4F4',
    bgBeige: '#E8DCD0',
    textPrimary: '#1C1C1C',
    textSecondary: '#6F6F6F',
    borderSubtle: '#E2E2E2',
    white: '#FFFFFF',
};

/* ------------------ REUSABLE COMPONENTS ------------------ */
const PolicySection = ({
    id,
    icon: Icon,
    title,
    children,
    isCritical = false,
}) => (
    <div id={id} className="mb-12 scroll-mt-24">
        <div
            className={`p-8 rounded-3xl border transition-all ${
                isCritical
                    ? 'bg-white border-[#F05A28] shadow-lg ring-1 ring-[#F05A28]/20'
                    : 'bg-white border-[#E2E2E2] shadow-sm'
            }`}
        >
            <div className="flex items-center gap-4 mb-6">
                <div
                    className={`p-3 rounded-xl ${isCritical ? 'bg-[#F05A28] text-white' : 'bg-[#F05A28]/10 text-[#F05A28]'}`}
                >
                    <Icon size={24} />
                </div>
                <h3 className="text-2xl font-bold text-[#1C1C1C]">{title}</h3>
            </div>
            <div className="text-[#6F6F6F] leading-relaxed space-y-4">
                {children}
            </div>
        </div>
    </div>
);

const NavItem = ({ label, href }) => (
    <a
        href={href}
        className="block py-3 px-4 text-sm font-medium text-[#6F6F6F] hover:text-[#F05A28] hover:bg-[#F05A28]/10 rounded-xl transition-all"
    >
        {label}
    </a>
);

/* ------------------ MAIN PAGE ------------------ */
export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-[#F4F4F4]">
            <Header />

            {/* 🛡️ HERO SECTION: Trust First */}
            <section className="pt-32 pb-16 px-6 md:px-12 lg:px-24 text-center bg-white border-b border-[#E2E2E2]">
                <div className="max-w-4xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F05A28]/10 text-[#F05A28] text-xs font-bold uppercase tracking-wider mb-6">
                        <ShieldCheck size={14} /> Privacy & Trust Center
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-[#1C1C1C] mb-6">
                        Your Privacy,{' '}
                        <span className="text-[#F05A28]">Our Priority.</span>
                    </h1>
                    <div className="p-6 bg-[#E8DCD0]/50 rounded-2xl inline-block max-w-2xl mx-auto">
                        <p className="text-[#1C1C1C] font-medium flex items-center justify-center gap-3">
                            <Info className="text-[#F05A28]" />
                            "We never sell your data. Your images stay private."
                        </p>
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-16 grid lg:grid-cols-4 gap-12">
                {/* 📌 STICKY NAVIGATION */}
                <aside className="lg:col-span-1">
                    <div className="sticky top-24 p-6 bg-white rounded-3xl border border-[#E2E2E2] shadow-sm">
                        <h4 className="text-sm font-bold text-[#1C1C1C] uppercase tracking-widest mb-4 px-4">
                            Contents
                        </h4>
                        <nav className="space-y-1">
                            <NavItem label="Introduction" href="#intro" />
                            <NavItem
                                label="Information Collected"
                                href="#collection"
                            />
                            <NavItem
                                label="AI Processing"
                                href="#ai-processing"
                            />
                            <NavItem label="How We Use Data" href="#usage" />
                            <NavItem label="Data Sharing" href="#sharing" />
                            <NavItem label="User Rights" href="#rights" />
                            <NavItem
                                label="Security & Retention"
                                href="#security"
                            />
                            <NavItem label="Contact Us" href="#contact" />
                        </nav>
                    </div>
                </aside>

                {/* 📄 POLICY CONTENT */}
                <main className="lg:col-span-3">
                    {/* 1. Introduction */}
                    <PolicySection id="intro" icon={Info} title="Introduction">
                        <p>
                            We provide an AI-powered virtual try-on platform
                            where users can visualize outfits before making
                            decisions. Our mission is to blend technology with
                            fashion while maintaining the highest standards of
                            data protection. This policy explains how we handle
                            your information with transparency and care.
                        </p>
                    </PolicySection>

                    {/* 2. Information Collection */}
                    <PolicySection
                        id="collection"
                        icon={Database}
                        title="Information We Collect"
                    >
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="p-5 rounded-2xl bg-[#F4F4F4] border border-[#E2E2E2]">
                                <div className="flex items-center gap-2 font-bold text-[#1C1C1C] mb-3">
                                    <User
                                        size={18}
                                        className="text-[#F05A28]"
                                    />{' '}
                                    Personal Info
                                </div>
                                <ul className="text-sm space-y-2">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2
                                            size={14}
                                            className="text-[#F05A28]"
                                        />{' '}
                                        Name & Email
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2
                                            size={14}
                                            className="text-[#F05A28]"
                                        />{' '}
                                        Phone Number
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2
                                            size={14}
                                            className="text-[#F05A28]"
                                        />{' '}
                                        Account Type (User/Seller/Tailor)
                                    </li>
                                </ul>
                            </div>
                            <div className="p-5 rounded-2xl bg-[#F4F4F4] border border-[#E2E2E2]">
                                <div className="flex items-center gap-2 font-bold text-[#1C1C1C] mb-3">
                                    <ImageIcon
                                        size={18}
                                        className="text-[#F05A28]"
                                    />{' '}
                                    Visual Content
                                </div>
                                <ul className="text-sm space-y-2">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2
                                            size={14}
                                            className="text-[#F05A28]"
                                        />{' '}
                                        User try-on photos
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2
                                            size={14}
                                            className="text-[#F05A28]"
                                        />{' '}
                                        Seller product images
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2
                                            size={14}
                                            className="text-[#F05A28]"
                                        />{' '}
                                        Tailor portfolio images
                                    </li>
                                </ul>
                            </div>
                            <div className="p-5 rounded-2xl bg-[#F4F4F4] border border-[#E2E2E2]">
                                <div className="flex items-center gap-2 font-bold text-[#1C1C1C] mb-3">
                                    <Lock
                                        size={18}
                                        className="text-[#F05A28]"
                                    />{' '}
                                    Payment Data
                                </div>
                                <p className="text-xs italic">
                                    Payments are handled by secure third-party
                                    gateways. We do not store full credit card
                                    details on our servers.
                                </p>
                            </div>
                            <div className="p-5 rounded-2xl bg-[#F4F4F4] border border-[#E2E2E2]">
                                <div className="flex items-center gap-2 font-bold text-[#1C1C1C] mb-3">
                                    <Eye size={18} className="text-[#F05A28]" />{' '}
                                    Usage Data
                                </div>
                                <p className="text-xs italic">
                                    Browser info, pages visited, and try-on
                                    activity to improve our AI accuracy.
                                </p>
                            </div>
                        </div>
                    </PolicySection>

                    {/* 3. AI Processing - THE CRITICAL SECTION */}
                    <PolicySection
                        id="ai-processing"
                        icon={Scale}
                        title="AI Processing & Image Privacy"
                        isCritical={true}
                    >
                        <div className="bg-[#F05A28]/5 p-6 rounded-2xl border-l-4 border-[#F05A28]">
                            <p className="font-semibold text-[#1C1C1C] mb-2">
                                How your images are handled:
                            </p>
                            <p className="text-sm leading-relaxed">
                                Uploaded images are processed solely to generate
                                virtual try-on results. Our AI models process
                                the image to map the garment onto your figure.
                                <span className="font-bold text-[#F05A28]">
                                    {' '}
                                    We do not use your private photos to train
                                    our global AI models without your explicit,
                                    written consent.
                                </span>
                            </p>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4 mt-6">
                            <div className="flex gap-3 p-4 rounded-xl bg-white border border-[#E2E2E2]">
                                <ShieldCheck className="text-green-500 shrink-0" />
                                <div className="text-xs">
                                    <span className="font-bold text-[#1C1C1C] block">
                                        User Privacy
                                    </span>
                                    User photos are strictly private and not
                                    visible to other users.
                                </div>
                            </div>
                            <div className="flex gap-3 p-4 rounded-xl bg-white border border-[#E2E2E2]">
                                <Eye className="text-blue-500 shrink-0" />
                                <div className="text-xs">
                                    <span className="font-bold text-[#1C1C1C] block">
                                        Public Content
                                    </span>
                                    Seller products and Tailor portfolios are
                                    public by design to enable discovery.
                                </div>
                            </div>
                        </div>
                    </PolicySection>

                    {/* 4. How We Use Data */}
                    <PolicySection
                        id="usage"
                        icon={ArrowRight}
                        title="How We Use Your Data"
                    >
                        <ul className="space-y-4">
                            <li className="flex gap-3">
                                <CheckCircle2
                                    size={18}
                                    className="text-[#F05A28] shrink-0"
                                />
                                <span>
                                    <span className="font-bold text-[#1C1C1C]">
                                        Core Functionality:
                                    </span>{' '}
                                    To provide the AI try-on experience and
                                    manage your credits.
                                </span>
                            </li>
                            <li className="flex gap-3">
                                <CheckCircle2
                                    size={18}
                                    className="text-[#F05A28] shrink-0"
                                />
                                <span>
                                    <span className="font-bold text-[#1C1C1C]">
                                        Ecosystem Connection:
                                    </span>{' '}
                                    To allow users to find and connect with
                                    professional tailors and sellers.
                                </span>
                            </li>
                            <li className="flex gap-3">
                                <CheckCircle2
                                    size={18}
                                    className="text-[#F05A28] shrink-0"
                                />
                                <span>
                                    <span className="font-bold text-[#1C1C1C]">
                                        Platform Growth:
                                    </span>{' '}
                                    Analyzing usage patterns to improve UI/UX
                                    and AI accuracy.
                                </span>
                            </li>
                        </ul>
                    </PolicySection>

                    {/* 5. Data Sharing */}
                    <PolicySection
                        id="sharing"
                        icon={Lock}
                        title="Data Sharing & Third Parties"
                    >
                        <p>
                            We do not sell your personal data to third parties.
                            We only share data with essential service providers:
                        </p>
                        <div className="flex flex-wrap gap-3 mt-4">
                            <span className="px-3 py-1 bg-[#F4F4F4] rounded-lg text-xs border border-[#E2E2E2]">
                                Cloud Hosting
                            </span>
                            <span className="px-3 py-1 bg-[#F4F4F4] rounded-lg text-xs border border-[#E2E2E2]">
                                Payment Processors
                            </span>
                            <span className="px-3 py-1 bg-[#F4F4F4] rounded-lg text-xs border border-[#E2E2E2]">
                                Analytics Tools
                            </span>
                        </div>
                    </PolicySection>

                    {/* 6. User Rights */}
                    <PolicySection
                        id="rights"
                        icon={User}
                        title="Your Rights & Control"
                    >
                        <p>
                            You have full ownership and control over your data.
                            At any time, you can:
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <div className="flex items-center gap-3 p-4 bg-[#E8DCD0]/30 rounded-2xl">
                                <Database
                                    size={20}
                                    className="text-[#F05A28]"
                                />
                                <span className="text-sm font-medium">
                                    Access and export your data
                                </span>
                            </div>
                            <div className="flex items-center gap-3 p-4 bg-[#E8DCD0]/30 rounded-2xl">
                                <Trash2 size={20} className="text-[#F05A28]" />
                                <span className="text-sm font-medium">
                                    Request permanent account deletion
                                </span>
                            </div>
                            <div className="flex items-center gap-3 p-4 bg-[#E8DCD0]/30 rounded-2xl">
                                <User size={20} className="text-[#F05A28]" />
                                <span className="text-sm font-medium">
                                    Update or correct your profile
                                </span>
                            </div>
                            <div className="flex items-center gap-3 p-4 bg-[#E8DCD0]/30 rounded-2xl">
                                <ShieldCheck
                                    size={20}
                                    className="text-[#F05A28]"
                                />
                                <span className="text-sm font-medium">
                                    Withdraw consent for data processing
                                </span>
                            </div>
                        </div>
                    </PolicySection>

                    {/* 7. Security & Retention */}
                    <PolicySection
                        id="security"
                        icon={ShieldCheck}
                        title="Security & Retention"
                    >
                        <div className="space-y-4">
                            <div className="flex gap-4">
                                <div className="w-1 bg-[#F05A28] rounded-full"></div>
                                <div>
                                    <span className="font-bold text-[#1C1C1C] block">
                                        Data Encryption
                                    </span>
                                    <p className="text-sm">
                                        We use industry-standard encryption to
                                        protect your data during transit and at
                                        rest.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-1 bg-[#F05A28] rounded-full"></div>
                                <div>
                                    <span className="font-bold text-[#1C1C1C] block">
                                        Retention Period
                                    </span>
                                    <p className="text-sm">
                                        Account data is kept until you delete
                                        your account. Try-on images are stored
                                        according to your account settings.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-1 bg-[#F05A28] rounded-full"></div>
                                <div>
                                    <span className="font-bold text-[#1C1C1C] block">
                                        Cookies
                                    </span>
                                    <p className="text-sm flex items-center gap-2">
                                        <Cookie size={14} /> We use cookies for
                                        session management and basic analytics.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </PolicySection>

                    {/* 8. Contact */}
                    <PolicySection id="contact" icon={Mail} title="Contact Us">
                        <p>
                            If you have any questions about this policy or your
                            data, please reach out to our privacy team:
                        </p>
                        <div className="mt-6 p-6 bg-[#1C1C1C] text-white rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
                            <div>
                                <p className="text-[#A0A0A0] text-xs uppercase font-bold mb-1">
                                    Email Support
                                </p>
                                <p className="text-lg font-medium">
                                    privacy@yourplatform.com
                                </p>
                            </div>
                            <button className="w-full md:w-auto px-8 py-3 bg-[#F05A28] hover:bg-[#D94A1E] transition-all rounded-xl font-bold text-sm">
                                Send a Request
                            </button>
                        </div>
                    </PolicySection>
                </main>
            </div>

            <Footer />
        </div>
    );
}
