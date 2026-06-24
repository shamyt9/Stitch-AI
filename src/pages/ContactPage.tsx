/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    Mail,
    Phone,
    MapPin,
    Send,
    MessageSquare,
    HelpCircle,
    ArrowRight,
    ShieldCheck,
    Briefcase,
} from 'lucide-react';

type InputFieldProps = {
    label: string;
    type?: string;
    name: string;
    value: string;
    onChange: React.ChangeEventHandler<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >;
    placeholder?: string;
    required?: boolean;
};

/* ------------------ DESIGN SYSTEM ------------------ */
const COLORS = {
    primary: '#F05A28',
    primaryHover: '#D94A1E',
    bgMain: '#F4F4F4',
    bgBeige: '#E8DCD0',
    textPrimary: '#1C1C1C',
    textSecondary: '#6F6F6F',
    borderSubtle: '#E2E2E2',
    white: '#FFFFFF',
};

/* ------------------ COMPONENTS ------------------ */
const InputField = ({
    label,
    type = 'text',
    name,
    value,
    onChange,
    placeholder,
    required = true,
}: InputFieldProps) => (
    <div className="mb-5">
        <label className="block text-sm font-bold text-[#1C1C1C] mb-2">
            {label}
        </label>
        <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            className="w-full px-4 py-3 rounded-xl border border-[#E2E2E2] bg-white text-[#1C1C1C] focus:outline-none focus:ring-2 focus:ring-[#F05A28]/50 focus:border-[#F05A28] transition-all"
        />
    </div>
);

/* ------------------ MAIN PAGE ------------------ */
export default function ContactPage() {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        subject: 'General Inquiry',
        message: '',
    });

    const handleInputChange: React.ChangeEventHandler<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    > = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        alert(
            'Thank you! Your message has been sent. We will respond within 24-48 hours.',
        );
    };

    return (
        <div className="min-h-screen bg-[#F4F4F4]">
            <Header />

            {/* 🔥 HERO SECTION */}
            <section className="pt-32 pb-12 px-6 text-center">
                <div className="max-w-3xl mx-auto">
                    <h1 className="text-4xl md:text-5xl font-black text-[#1C1C1C] mb-4">
                        We’d Love to{' '}
                        <span className="text-[#F05A28]">Hear From You</span>
                    </h1>
                    <p className="text-[#6F6F6F] text-lg">
                        Have a question, feedback, or want to collaborate? Reach
                        out to us—we’re here to help you navigate the future of
                        fashion.
                    </p>
                </div>
            </section>

            {/* 📩 MAIN CONTACT HUB */}
            <section className="px-6 md:px-12 lg:px-24 py-12">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-start">
                    {/* LEFT COLUMN: Direct Info & Trust */}
                    <div className="space-y-8">
                        <div className="bg-white p-8 rounded-3xl border border-[#E2E2E2] shadow-sm">
                            <h3 className="text-xl font-bold text-[#1C1C1C] mb-6 flex items-center gap-2">
                                <MessageSquare className="text-[#F05A28]" />{' '}
                                Contact Information
                            </h3>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 rounded-xl bg-[#F05A28]/10 text-[#F05A28] shrink-0">
                                        <Mail size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-[#6F6F6F] font-medium">
                                            Email Us
                                        </p>
                                        <p className="text-[#1C1C1C] font-bold">
                                            support@yourdomain.com
                                        </p>
                                        <p className="text-xs text-[#A0A0A0] mt-1">
                                            For general and technical support
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="p-3 rounded-xl bg-[#F05A28]/10 text-[#F05A28] shrink-0">
                                        <Briefcase size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-[#6F6F6F] font-medium">
                                            Business Inquiries
                                        </p>
                                        <p className="text-[#1C1C1C] font-bold">
                                            business@yourdomain.com
                                        </p>
                                        <p className="text-xs text-[#A0A0A0] mt-1">
                                            For sellers, tailors and
                                            partnerships
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="p-3 rounded-xl bg-[#F05A28]/10 text-[#F05A28] shrink-0">
                                        <MapPin size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-[#6F6F6F] font-medium">
                                            Our Base
                                        </p>
                                        <p className="text-[#1C1C1C] font-bold">
                                            Lucknow, Uttar Pradesh, India
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* QUICK HELP BOX */}
                        <div className="bg-[#E8DCD0] p-8 rounded-3xl border border-[#D1D1D1] relative overflow-hidden">
                            <div className="relative z-10">
                                <h4 className="text-lg font-bold text-[#1C1C1C] mb-2 flex items-center gap-2">
                                    <HelpCircle className="text-[#F05A28]" />{' '}
                                    Need Quick Help?
                                </h4>
                                <p className="text-[#6F6F6F] text-sm mb-6">
                                    Many of your questions might already be
                                    answered in our Knowledge Base.
                                </p>
                                <a
                                    href="/faqs"
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#1C1C1C] rounded-xl font-bold text-sm hover:bg-[#F4F4F4] transition-all border border-[#D1D1D1]"
                                >
                                    Check FAQ Page <ArrowRight size={16} />
                                </a>
                            </div>
                            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-[#F05A28]/10 rounded-full blur-2xl"></div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Contact Form */}
                    <div className="bg-white p-8 md:p-12 rounded-3xl border border-[#E2E2E2] shadow-lg">
                        <form onSubmit={handleSubmit}>
                            <div className="grid md:grid-cols-2 gap-x-6">
                                <InputField
                                    label="Full Name"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    placeholder="John Doe"
                                />
                                <InputField
                                    label="Email Address"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="john@example.com"
                                />
                            </div>

                            <div className="mb-5">
                                <label className="block text-sm font-bold text-[#1C1C1C] mb-2">
                                    Subject
                                </label>
                                <select
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 rounded-xl border border-[#E2E2E2] bg-white text-[#1C1C1C] focus:outline-none focus:ring-2 focus:ring-[#F05A28]/50 focus:border-[#F05A28] transition-all"
                                >
                                    <option>General Inquiry</option>
                                    <option>Technical Support</option>
                                    <option>Seller Support</option>
                                    <option>Tailor Support</option>
                                    <option>Business / Collaboration</option>
                                </select>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-bold text-[#1C1C1C] mb-2">
                                    Message
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleInputChange}
                                    rows={5}
                                    placeholder="How can we help you?"
                                    required
                                    className="w-full px-4 py-3 rounded-xl border border-[#E2E2E2] bg-white text-[#1C1C1C] focus:outline-none focus:ring-2 focus:ring-[#F05A28]/50 focus:border-[#F05A28] transition-all"
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-4 bg-[#F05A28] text-white font-bold rounded-xl hover:bg-[#D94A1E] transition-all shadow-lg shadow-[#F05A28]/30 flex items-center justify-center gap-2"
                            >
                                <Send size={18} /> Send Message
                            </button>

                            <div className="mt-6 flex flex-col items-center gap-3">
                                <div className="flex items-center gap-2 text-xs text-[#6F6F6F]">
                                    <ShieldCheck
                                        size={14}
                                        className="text-green-500"
                                    />
                                    Your information is safe and will only be
                                    used to respond to your query.
                                </div>
                                <p className="text-[11px] text-[#A0A0A0] italic">
                                    We usually respond within 24–48 hours.
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </section>

            {/* 🤝 COLLABORATION SECTION */}
            <section className="py-20 px-6 md:px-12 lg:px-24 bg-[#E8DCD0]">
                <div className="max-w-5xl mx-auto bg-white rounded-[3rem] p-8 md:p-16 border border-[#D1D1D1] shadow-sm text-center">
                    <div className="inline-flex p-4 rounded-2xl bg-[#F05A28]/10 text-[#F05A28] mb-6">
                        <Briefcase size={32} />
                    </div>
                    <h2 className="text-3xl font-bold text-[#1C1C1C] mb-4">
                        Partner With Us
                    </h2>
                    <p className="text-[#6F6F6F] max-w-2xl mx-auto mb-10 leading-relaxed">
                        Interested in scaling your fashion business? We are
                        always looking for innovative
                        <span className="font-bold text-[#1C1C1C]">
                            {' '}
                            Sellers
                        </span>{' '}
                        and expert
                        <span className="font-bold text-[#1C1C1C]">
                            {' '}
                            Tailors
                        </span>{' '}
                        to join our growing ecosystem.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <button className="px-8 py-4 bg-[#F05A28] text-white font-bold rounded-xl hover:bg-[#D94A1E] transition-all flex items-center gap-2">
                            Register as Professional <ArrowRight size={18} />
                        </button>
                        <button className="px-8 py-4 bg-white text-[#1C1C1C] font-bold rounded-xl border border-[#E2E2E2] hover:bg-[#F9F9F9] transition-all">
                            Contact Business Team
                        </button>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
