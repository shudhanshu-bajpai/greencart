import { Link } from "react-router-dom";
import { assets, footerLinks } from "../assets/assets";

const Footer = () => {
    return (
        <footer className="mt-24 bg-emerald-950/[0.03] border-t border-gray-200/80">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-14 lg:px-20 xl:px-28">
                <div className="flex flex-col md:flex-row items-start justify-between gap-10 py-14 border-b border-gray-200/80 text-gray-600">
                    <div className="max-w-sm">
                        <Link to="/" onClick={() => scrollTo(0, 0)}>
                            <img className="h-9" src={assets.logo} alt="GreenCart" />
                        </Link>
                        <p className="mt-5 text-sm leading-relaxed text-gray-500">
                            We deliver farm-fresh groceries, daily essentials, and organic produce straight to your door. Trusted by thousands for quality, speed, and everyday savings.
                        </p>
                        <div className="flex items-center gap-2 mt-5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full w-fit">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            100% Freshness Guaranteed
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 w-full md:w-[50%]">
                        {footerLinks.map((section, index) => (
                            <div key={index}>
                                <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-900 mb-4">
                                    {section.title}
                                </h3>
                                <ul className="text-sm space-y-2.5 text-gray-500">
                                    {section.links.map((link, i) => (
                                        <li key={i}>
                                            <a
                                                href={link.url}
                                                className="hover:text-emerald-700 transition-colors"
                                            >
                                                {link.text}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-gray-500">
                    <p>
                        Copyright {new Date().getFullYear()} © GreenCart ·{" "}
                        <a
                            href="https://shudhanshu.live"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-gray-600 hover:text-emerald-700 hover:underline transition-colors"
                        >
                            shudhanshu.live
                        </a>
                        . All rights reserved.
                    </p>
                    <p className="text-gray-400">Fresh groceries, smartly delivered.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer
