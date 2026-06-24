import { Link } from 'react-router-dom';
import { Instagram, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-[#1C1C1C] text-white pt-20 pb-10 px-6 md:px-12 lg:px-24">
            <div className="max-w-7xl mx-auto">
                {/* 🔹 Top Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
                    {/* Logo + Description */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-10 h-10 rounded-lg bg-[#F05A28] flex items-center justify-center text-white font-bold">
                                T
                            </div>
                            <span className="text-xl font-bold tracking-wide">
                                Stitch<span className="text-[#F05A28]">AI</span>
                            </span>
                        </div>

                        <p className="text-[#A0A0A0] text-sm leading-relaxed max-w-xs">
                            The world’s most advanced AI virtual try-on
                            platform. Experience fashion before you buy.
                        </p>
                    </div>

                    {/* Products */}
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4 text-[#E8DCD0]">
                            Products
                        </h3>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link
                                    to="/"
                                    className="text-[#A0A0A0] hover:text-[#F05A28] transition-colors"
                                >
                                    Virtual Try-On
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/explore-shops"
                                    className="text-[#A0A0A0] hover:text-[#F05A28] transition-colors"
                                >
                                    Explore Shops
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/explore-tailors"
                                    className="text-[#A0A0A0] hover:text-[#F05A28] transition-colors"
                                >
                                    Explore Tailors
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/how-it-works"
                                    className="text-[#A0A0A0] hover:text-[#F05A28] transition-colors"
                                >
                                    How It Works
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4 text-[#E8DCD0]">
                            Company
                        </h3>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link
                                    to="/about"
                                    className="text-[#A0A0A0] hover:text-[#F05A28] transition-colors"
                                >
                                    About
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/faqs"
                                    className="text-[#A0A0A0] hover:text-[#F05A28] transition-colors"
                                >
                                    FAQs
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/privacy"
                                    className="text-[#A0A0A0] hover:text-[#F05A28] transition-colors"
                                >
                                    Privacy
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/terms"
                                    className="text-[#A0A0A0] hover:text-[#F05A28] transition-colors"
                                >
                                    Terms
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/contact"
                                    className="text-[#A0A0A0] hover:text-[#F05A28] transition-colors"
                                >
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* 🔹 Divider */}
                <div className="border-t border-[#2A2A2A] pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
                    {/* Copyright */}
                    <p className="text-[#6F6F6F] text-xs">
                        © 2026 StitchAI. The future of fashion is here.
                    </p>

                    {/* Social Icons */}
                    <div className="flex items-center gap-4">
                        <a
                            href="#"
                            className="w-9 h-9 rounded-full bg-[#2A2A2A] flex items-center justify-center hover:bg-[#F05A28] transition-colors"
                        >
                            <Twitter className="w-4 h-4" />
                        </a>

                        <a
                            href="#"
                            className="w-9 h-9 rounded-full bg-[#2A2A2A] flex items-center justify-center hover:bg-[#F05A28] transition-colors"
                        >
                            <Instagram className="w-4 h-4" />
                        </a>

                        <a
                            href="#"
                            className="w-9 h-9 rounded-full bg-[#2A2A2A] flex items-center justify-center hover:bg-[#F05A28] transition-colors"
                        >
                            <Linkedin className="w-4 h-4" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
