/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import {
    ChevronDown,
    ChevronUp,
    Search,
    HelpCircle,
    User,
    Store,
    Scissors,
    CreditCard,
    Cpu,
    ShieldCheck,
    MessageSquare,
    Rocket,
    ArrowRight,
} from 'lucide-react';

/* ------------------ DATA STRUCTURE ------------------ */
const FAQ_DATA = [
    {
        category: 'General',
        icon: <HelpCircle size={18} />,
        questions: [
            {
                q: 'What is this platform?',
                a: 'This is an AI-powered fashion platform where users can try outfits virtually, explore shops, and connect with tailors—all in one place.',
            },
            {
                q: 'How does the virtual try-on work?',
                a: 'You upload your photo, select an outfit, and our AI generates a realistic preview showing how the outfit looks on you.',
            },
            {
                q: 'Is the try-on result accurate?',
                a: 'The results are highly realistic but are meant for visualization purposes. Actual fit and fabric behavior may vary slightly in real life.',
            },
            {
                q: 'Do I need to download anything?',
                a: 'No, everything works directly in your browser.',
            },
        ],
    },
    {
        category: 'User Experience',
        icon: <User size={18} />,
        questions: [
            {
                q: 'How do I get started?',
                a: 'Simply sign up, upload your photo, and start trying outfits.',
            },
            {
                q: 'Can I try outfits from different shops?',
                a: 'Yes, you can explore and try outfits from multiple shops using your credits.',
            },
            {
                q: 'Can I save my try-on results?',
                a: 'Currently, you can view your results instantly. Saving and history features may be added in future updates.',
            },
            {
                q: 'Can I use my own outfit images?',
                a: 'Yes, depending on the feature availability, you may upload custom designs or select from available catalogs.',
            },
        ],
    },
    {
        category: 'Credit System',
        icon: <CreditCard size={18} />,
        questions: [
            {
                q: 'What is a credit?',
                a: 'A credit is used to generate one try-on result.',
            },
            { q: 'How many credits do I need?', a: '1 try-on = 1 credit.' },
            {
                q: 'Can I use credits across different shops?',
                a: 'Yes, credits are universal and can be used across all shops on the platform.',
            },
            {
                q: 'Are credits refundable?',
                a: 'Credits are non-refundable once used. Please review our Terms & Conditions for more details.',
            },
        ],
    },
    {
        category: 'Sellers',
        icon: <Store size={18} />,
        questions: [
            {
                q: 'How can I register as a seller?',
                a: 'You can sign up as a seller and create your shop profile through the platform.',
            },
            {
                q: 'What can I upload as a seller?',
                a: 'You can upload product images, fabrics, and outfit designs to showcase your collection.',
            },
            {
                q: 'How do users interact with my shop?',
                a: 'Users can visit your shop, view your products, and try outfits using AI.',
            },
            {
                q: 'Will I receive orders directly?',
                a: 'Currently, the platform focuses on try-on and discovery. Order and transaction features may be introduced later.',
            },
        ],
    },
    {
        category: 'Tailors',
        icon: <Scissors size={18} />,
        questions: [
            {
                q: 'How do I join as a tailor?',
                a: 'You can register as a tailor and create your professional profile.',
            },
            {
                q: 'What should I include in my portfolio?',
                a: 'Upload images of your previous work, designs, and stitching styles to showcase your skills.',
            },
            {
                q: 'How do users find me?',
                a: 'Users can explore tailors through the platform and view your profile and portfolio.',
            },
            {
                q: 'Can I collaborate with sellers?',
                a: 'Yes, the platform supports collaboration between sellers and tailors for custom designs.',
            },
        ],
    },
    {
        category: 'AI & Tech',
        icon: <Cpu size={18} />,
        questions: [
            {
                q: 'How fast is the try-on process?',
                a: 'Results are typically generated within a few seconds.',
            },
            {
                q: 'What kind of images work best?',
                a: 'Clear, front-facing images with good lighting provide the best results.',
            },
            {
                q: 'Can the AI handle all types of outfits?',
                a: 'The system supports a wide range of outfits, but results may vary depending on complexity.',
            },
            {
                q: 'How does the platform connect everyone?',
                a: 'Users explore designs from sellers, try them virtually, and can connect with tailors to bring those designs to life.',
            },
        ],
    },
    {
        category: 'Privacy & Safety',
        icon: <ShieldCheck size={18} />,
        questions: [
            {
                q: 'Are my uploaded images safe?',
                a: 'Yes, your images are private and are used only to generate try-on results.',
            },
            {
                q: 'Do you store my photos?',
                a: 'Images may be temporarily stored for processing. Please refer to our Privacy Policy for full details.',
            },
            { q: 'Do you sell my data?', a: 'No, we do not sell user data.' },
        ],
    },
    {
        category: 'Support & Future',
        icon: <Rocket size={18} />,
        questions: [
            {
                q: 'What if the try-on doesn’t work properly?',
                a: 'You can try uploading a clearer image or contact support for help.',
            },
            {
                q: 'How can I contact support?',
                a: 'You can reach us through the Contact page or email us directly.',
            },
            {
                q: 'Will new features be added?',
                a: 'Yes, we continuously improve the platform and may introduce new features like saving looks and advanced customization.',
            },
        ],
    },
];

/* ------------------ COMPONENTS ------------------ */
type FAQAccordionProps = {
    question: string;
    answer: string;
};

const FAQAccordion = ({ question, answer }: FAQAccordionProps) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="mb-4 overflow-hidden border border-[#E2E2E2] rounded-2xl transition-all bg-white">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full p-5 text-left flex justify-between items-center hover:bg-[#F9F9F9] transition-colors"
            >
                <span
                    className={`font-semibold text-sm md:text-base ${isOpen ? 'text-[#F05A28]' : 'text-[#1C1C1C]'}`}
                >
                    {question}
                </span>
                {isOpen ? (
                    <ChevronUp size={20} className="text-[#F05A28]" />
                ) : (
                    <ChevronDown size={20} className="text-[#A0A0A0]" />
                )}
            </button>
            <div
                className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}
            >
                <div className="p-5 pt-0 text-[#6F6F6F] text-sm leading-relaxed border-t border-[#F4F4F4]">
                    {answer}
                </div>
            </div>
        </div>
    );
};

/* ------------------ MAIN PAGE ------------------ */
export default function FAQPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    const filteredData = FAQ_DATA.filter((cat) => {
        const matchesCategory =
            activeCategory === 'All' || cat.category === activeCategory;
        const hasMatchingQuestion = cat.questions.some(
            (q) =>
                q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
                q.a.toLowerCase().includes(searchQuery.toLowerCase()),
        );
        return matchesCategory && hasMatchingQuestion;
    }).flatMap((cat) =>
        cat.questions.map((q) => ({ ...q, category: cat.category })),
    );

    return (
        <div className="min-h-screen bg-[#F4F4F4]">
            <Header />

            {/* 🔥 HERO SECTION */}
            <section className="pt-32 pb-16 px-6 text-center bg-white border-b border-[#E2E2E2]">
                <div className="max-w-3xl mx-auto">
                    <h1 className="text-4xl md:text-5xl font-black text-[#1C1C1C] mb-6">
                        How can we{' '}
                        <span className="text-[#F05A28]">help you?</span>
                    </h1>
                    <p className="text-[#6F6F6F] mb-10 text-lg">
                        Everything you need to know about our AI try-on
                        ecosystem, credits, and professional profiles.
                    </p>

                    {/* 🔍 SEARCH BAR */}
                    <div className="relative max-w-xl mx-auto">
                        <Search
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]"
                            size={20}
                        />
                        <input
                            type="text"
                            placeholder="Search for a question..."
                            className="w-full pl-12 pr-4 py-4 rounded-2xl border border-[#E2E2E2] focus:outline-none focus:ring-2 focus:ring-[#F05A28]/50 transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </section>

            {/* 🛠️ FILTER & CONTENT SECTION */}
            <section className="px-6 md:px-12 lg:px-24 py-16">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-4 gap-12">
                    {/* LEFT COLUMN: Category Filters */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-2">
                            <h4 className="text-xs font-bold text-[#A0A0A0] uppercase tracking-widest mb-4 px-2">
                                Categories
                            </h4>
                            <button
                                onClick={() => setActiveCategory('All')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeCategory === 'All' ? 'bg-[#F05A28] text-white shadow-md' : 'bg-white text-[#6F6F6F] hover:bg-[#E8DCD0] border border-[#E2E2E2]'}`}
                            >
                                <HelpCircle size={16} /> All Questions
                            </button>
                            {FAQ_DATA.map((cat) => (
                                <button
                                    key={cat.category}
                                    onClick={() =>
                                        setActiveCategory(cat.category)
                                    }
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeCategory === cat.category ? 'bg-[#F05A28] text-white shadow-md' : 'bg-white text-[#6F6F6F] hover:bg-[#E8DCD0] border border-[#E2E2E2]'}`}
                                >
                                    {cat.icon} {cat.category}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT COLUMN: FAQ Accordions */}
                    <div className="lg:col-span-3">
                        {filteredData.length > 0 ? (
                            <div className="space-y-8">
                                {
                                    // Grouping by category for visual structure
                                    Array.from(
                                        new Set(
                                            filteredData.map((q) => q.category),
                                        ),
                                    ).map((catName) => (
                                        <div key={catName}>
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="h-1 w-8 bg-[#F05A28] rounded-full"></div>
                                                <h3 className="text-xl font-bold text-[#1C1C1C]">
                                                    {catName}
                                                </h3>
                                            </div>
                                            {filteredData
                                                .filter(
                                                    (q) =>
                                                        q.category === catName,
                                                )
                                                .map((item, idx) => (
                                                    <FAQAccordion
                                                        key={idx}
                                                        question={item.q}
                                                        answer={item.a}
                                                    />
                                                ))}
                                        </div>
                                    ))
                                }
                            </div>
                        ) : (
                            <div className="text-center py-20">
                                <div className="w-20 h-20 bg-[#E8DCD0] rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Search
                                        className="text-[#6F6F6F]"
                                        size={32}
                                    />
                                </div>
                                <h3 className="text-xl font-bold text-[#1C1C1C] mb-2">
                                    No results found
                                </h3>
                                <p className="text-[#6F6F6F]">
                                    We couldn't find an answer for that. Please
                                    try a different keyword.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* 📞 CALL TO ACTION: Still have questions? */}
            <section className="py-20 px-6 text-center bg-white border-t border-[#E2E2E2]">
                <div className="max-w-3xl mx-auto p-10 rounded-3xl bg-[#F4F4F4] border border-[#E2E2E2]">
                    <div className="inline-flex p-4 rounded-2xl bg-[#F05A28]/10 text-[#F05A28] mb-6">
                        <MessageSquare size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-[#1C1C1C] mb-4">
                        Still have questions?
                    </h2>
                    <p className="text-[#6F6F6F] mb-8">
                        If you couldn't find what you were looking for, our
                        support team is here to help you.
                    </p>
                    <a
                        href="/contact"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-[#F05A28] text-white font-bold rounded-xl hover:bg-[#D94A1E] transition-all shadow-lg shadow-[#F05A28]/30"
                    >
                        Contact Support <ArrowRight size={18} />
                    </a>
                </div>
            </section>

            <Footer />
        </div>
    );
}
