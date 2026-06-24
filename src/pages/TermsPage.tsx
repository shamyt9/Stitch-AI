/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    Scale,
    ShieldAlert,
    CreditCard,
    User,
    Store,
    Scissors,
    Gavel,
    FileText,
    AlertTriangle,
    CheckCircle2,
    ArrowRight,
    Mail,
    Zap,
    Lock,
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
const TermSection = ({ id, icon: Icon, title, children }) => (
    <div id={id} className="mb-12 scroll-mt-24">
        <div className="bg-white p-8 rounded-3xl border border-[#E2E2E2] shadow-sm">
            <div className="flex items-center gap-4 mb-6">
                <div className="p-3 rounded-xl bg-[#F05A28]/10 text-[#F05A28]">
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

const CriticalBox = ({ title, children, type = 'warning' }) => {
    const styles = {
        warning: 'bg-orange-50 border-orange-200 text-orange-800',
        danger: 'bg-red-50 border-red-200 text-red-800',
        info: 'bg-blue-50 border-blue-200 text-blue-800',
    };
    return (
        <div className={`p-6 rounded-2xl border-l-4 ${styles[type]} my-6`}>
            <div className="flex items-center gap-2 font-bold mb-2">
                <AlertTriangle size={18} />
                <span>{title}</span>
            </div>
            <p className="text-sm opacity-90">{children}</p>
        </div>
    );
};

const NavItem = ({ label, href }) => (
    <a
        href={href}
        className="block py-3 px-4 text-sm font-medium text-[#6F6F6F] hover:text-[#F05A28] hover:bg-[#F05A28]/10 rounded-xl transition-all"
    >
        {label}
    </a>
);

/* ------------------ MAIN PAGE ------------------ */
export default function TermsConditionsPage() {
    return (
        <div className="min-h-screen bg-[#F4F4F4]">
            <Header />

            {/* 📜 HERO SECTION */}
            <section className="pt-32 pb-16 px-6 md:px-12 lg:px-24 text-center bg-white border-b border-[#E2E2E2]">
                <div className="max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F05A28]/10 text-[#F05A28] text-xs font-bold uppercase tracking-wider mb-6">
                        <Gavel size={14} /> Legal Agreement
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-[#1C1C1C] mb-6">
                        Terms &{' '}
                        <span className="text-[#F05A28]">Conditions</span>
                    </h1>
                    <p className="text-[#6F6F6F] leading-relaxed">
                        Welcome to our AI-powered fashion ecosystem. By using
                        our platform, you agree to the following rules. Please
                        read them carefully to understand your rights and
                        obligations.
                    </p>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-16 grid lg:grid-cols-4 gap-12">
                {/* 📌 STICKY NAVIGATION */}
                <aside className="lg:col-span-1">
                    <div className="sticky top-24 p-6 bg-white rounded-3xl border border-[#E2E2E2] shadow-sm">
                        <h4 className="text-sm font-bold text-[#1C1C1C] uppercase tracking-widest mb-4 px-4">
                            Agreement Map
                        </h4>
                        <nav className="space-y-1">
                            <NavItem label="General Terms" href="#general" />
                            <NavItem label="AI Try-On Rules" href="#ai-rules" />
                            <NavItem label="Credit Economy" href="#credits" />
                            <NavItem
                                label="User Responsibilities"
                                href="#users"
                            />
                            <NavItem
                                label="Seller & Tailor Terms"
                                href="#pros"
                            />
                            <NavItem
                                label="Ecosystem Liability"
                                href="#liability"
                            />
                            <NavItem label="Intellectual Property" href="#ip" />
                            <NavItem label="Termination & Law" href="#legal" />
                        </nav>
                    </div>
                </aside>

                {/* 📄 MAIN CONTENT */}
                <main className="lg:col-span-3">
                    {/* 1. General Terms */}
                    <TermSection
                        id="general"
                        icon={FileText}
                        title="Introduction & Eligibility"
                    >
                        <p>
                            By accessing or using this platform, you agree to be
                            bound by these Terms & Conditions. This is a legally
                            binding agreement between you and the platform. If
                            you do not agree to these terms, you must
                            immediately cease all use of the platform.
                        </p>
                        <div className="flex items-center gap-3 p-4 bg-[#F4F4F4] rounded-2xl border border-[#E2E2E2] text-sm">
                            <User size={18} className="text-[#F05A28]" />
                            <span>
                                <strong>Eligibility:</strong> You must be at
                                least 13 years of age (or 18 in specific
                                jurisdictions) to create an account.
                            </span>
                        </div>
                    </TermSection>

                    {/* 2. AI Try-On Service */}
                    <TermSection
                        id="ai-rules"
                        icon={Zap}
                        title="AI Try-On Service"
                    >
                        <p>
                            Our platform provides cutting-edge AI simulations to
                            help you visualize fashion. However, it is essential
                            to understand the nature of this technology.
                        </p>

                        <CriticalBox
                            title="AI VISUALIZATION DISCLAIMER"
                            type="danger"
                        >
                            AI-generated results are{' '}
                            <strong>simulations</strong> for visualization
                            purposes only. They are not a guarantee of
                            real-world fit, fabric drape, or exact color
                            accuracy. Real-world outcomes may vary based on
                            lighting, physical measurements, and material
                            properties.
                        </CriticalBox>

                        <ul className="space-y-3 text-sm">
                            <li className="flex gap-3">
                                <CheckCircle2
                                    size={18}
                                    className="text-[#F05A28] shrink-0"
                                />{' '}
                                AI results are approximate and not 100%
                                accurate.
                            </li>
                            <li className="flex gap-3">
                                <CheckCircle2
                                    size={18}
                                    className="text-[#F05A28] shrink-0"
                                />{' '}
                                The platform is not responsible for
                                discrepancies between AI images and physical
                                garments.
                            </li>
                        </ul>
                    </TermSection>

                    {/* 3. Credit System */}
                    <TermSection
                        id="credits"
                        icon={CreditCard}
                        title="The Credit Economy"
                    >
                        <p>
                            To maintain the high computational cost of AI
                            processing, our platform operates on a credit-based
                            system.
                        </p>

                        <div className="grid md:grid-cols-2 gap-4 my-6">
                            <div className="p-5 rounded-2xl bg-[#F05A28] text-white flex items-center gap-4">
                                <Zap size={32} className="opacity-50" />
                                <div>
                                    <span className="block text-xs uppercase font-bold opacity-80">
                                        The Basic Rule
                                    </span>
                                    <span className="text-lg font-bold">
                                        1 Try-On = 1 Credit
                                    </span>
                                </div>
                            </div>
                            <div className="p-5 rounded-2xl bg-[#E8DCD0] text-[#1C1C1C] flex items-center gap-4">
                                <Lock size={32} className="opacity-50" />
                                <div>
                                    <span className="block text-xs uppercase font-bold opacity-80">
                                        Refund Policy
                                    </span>
                                    <span className="text-lg font-bold">
                                        Non-Refundable
                                    </span>
                                </div>
                            </div>
                        </div>

                        <CriticalBox title="CREDIT TERMS" type="warning">
                            Credits purchased are non-refundable and
                            non-transferable. Any attempt to exploit, automate,
                            or abuse the credit system will result in immediate
                            account termination without a refund.
                        </CriticalBox>
                    </TermSection>

                    {/* 4. Role Responsibilities */}
                    <TermSection
                        id="users"
                        icon={User}
                        title="User Responsibilities"
                    >
                        <p>
                            Users are responsible for maintaining account
                            security and ensuring the legality of their uploads.
                        </p>
                        <ul className="space-y-3 text-sm">
                            <li className="flex gap-3">
                                <CheckCircle2
                                    size={18}
                                    className="text-[#F05A28] shrink-0"
                                />{' '}
                                You must only upload images of yourself or
                                images you have legal permission to use.
                            </li>
                            <li className="flex gap-3">
                                <CheckCircle2
                                    size={18}
                                    className="text-[#F05A28] shrink-0"
                                />{' '}
                                No inappropriate, illegal, or copyrighted
                                content.
                            </li>
                            <li className="flex gap-3">
                                <CheckCircle2
                                    size={18}
                                    className="text-[#F05A28] shrink-0"
                                />{' '}
                                You are responsible for all activity occurring
                                under your account.
                            </li>
                        </ul>
                    </TermSection>

                    <TermSection
                        id="pros"
                        icon={Store}
                        title="Professional Terms (Sellers & Tailors)"
                    >
                        <div className="grid md:grid-cols-2 gap-8">
                            <div>
                                <div className="flex items-center gap-2 font-bold text-[#1C1C1C] mb-3">
                                    <Store
                                        size={18}
                                        className="text-[#F05A28]"
                                    />{' '}
                                    For Sellers
                                </div>
                                <ul className="text-sm space-y-2 text-[#6F6F6F]">
                                    <li>
                                        • Must provide truthful product details.
                                    </li>
                                    <li>
                                        • Must own rights to all uploaded
                                        catalog images.
                                    </li>
                                    <li>
                                        • No fake products or misleading
                                        listings.
                                    </li>
                                    <li>
                                        • We do not guarantee a specific volume
                                        of sales.
                                    </li>
                                </ul>
                            </div>
                            <div>
                                <div className="flex items-center gap-2 font-bold text-[#1C1C1C] mb-3">
                                    <Scissors
                                        size={18}
                                        className="text-[#F05A28]"
                                    />{' '}
                                    For Tailors
                                </div>
                                <ul className="text-sm space-y-2 text-[#6F6F6F]">
                                    <li>
                                        • Portfolio must represent genuine past
                                        work.
                                    </li>
                                    <li>
                                        • Must communicate honestly with users.
                                    </li>
                                    <li>
                                        • Platform is a discovery tool, not an
                                        employer.
                                    </li>
                                    <li>
                                        • No guarantee of contracts or work
                                        orders.
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </TermSection>

                    {/* 5. Ecosystem & Liability */}
                    <TermSection
                        id="liability"
                        icon={ShieldAlert}
                        title="Ecosystem Liability"
                    >
                        <p>
                            Our platform acts as a <strong>facilitator</strong>.
                            We connect Users, Sellers, and Tailors, but we are
                            not a party to your private agreements.
                        </p>

                        <CriticalBox
                            title="THIRD-PARTY TRANSACTION WAIVER"
                            type="info"
                        >
                            The platform is NOT responsible for any disputes,
                            payments, quality of stitching, or delivery failures
                            occurring between a User and a Seller/Tailor. All
                            transactions are handled independently between the
                            parties.
                        </CriticalBox>

                        <div className="bg-[#F4F4F4] p-6 rounded-2xl border border-[#E2E2E2]">
                            <h4 className="font-bold text-[#1C1C1C] mb-2">
                                Limitation of Liability
                            </h4>
                            <p className="text-sm italic">
                                To the maximum extent permitted by law, the
                                platform is not liable for inaccurate AI
                                results, loss of data, or financial losses
                                resulting from decisions made based on virtual
                                try-ons.
                            </p>
                        </div>
                    </TermSection>

                    {/* 6. Intellectual Property & Legal */}
                    <TermSection
                        id="ip"
                        icon={Lock}
                        title="Intellectual Property"
                    >
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-white border border-[#E2E2E2] rounded-xl">
                                <span className="font-medium text-[#1C1C1C]">
                                    Platform Design & AI
                                </span>
                                <span className="text-xs font-bold bg-[#F05A28]/10 text-[#F05A28] px-2 py-1 rounded">
                                    OWNED BY US
                                </span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-white border border-[#E2E2E2] rounded-xl">
                                <span className="font-medium text-[#1C1C1C]">
                                    User Uploaded Photos
                                </span>
                                <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded">
                                    OWNED BY USER
                                </span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-white border border-[#E2E2E2] rounded-xl">
                                <span className="font-medium text-[#1C1C1C]">
                                    Seller/Tailor Content
                                </span>
                                <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded">
                                    OWNED BY PRO
                                </span>
                            </div>
                        </div>
                    </TermSection>

                    <TermSection
                        id="legal"
                        icon={Gavel}
                        title="Final Legalities"
                    >
                        <div className="grid md:grid-cols-2 gap-6 text-sm">
                            <div>
                                <h4 className="font-bold text-[#1C1C1C] mb-2">
                                    Governing Law
                                </h4>
                                <p>
                                    These terms are governed by the laws of
                                    [Insert Your Country/State]. Any disputes
                                    shall be settled in the courts of [Insert
                                    City].
                                </p>
                            </div>
                            <div>
                                <h4 className="font-bold text-[#1C1C1C] mb-2">
                                    Termination
                                </h4>
                                <p>
                                    We reserve the right to suspend or terminate
                                    accounts that violate these terms or engage
                                    in fraudulent activity.
                                </p>
                            </div>
                        </div>

                        <div className="mt-8 p-6 bg-[#1C1C1C] text-white rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
                            <div>
                                <p className="text-[#A0A0A0] text-xs uppercase font-bold mb-1">
                                    Legal Support
                                </p>
                                <p className="text-lg font-medium">
                                    legal@yourplatform.com
                                </p>
                            </div>
                            <button className="w-full md:w-auto px-8 py-3 bg-[#F05A28] hover:bg-[#D94A1E] transition-all rounded-xl font-bold text-sm flex items-center justify-center gap-2">
                                <Mail size={16} /> Contact Legal Team
                            </button>
                        </div>
                    </TermSection>
                </main>
            </div>

            <Footer />
        </div>
    );
}
