import { Metadata } from "next";
import Link from "next/link";
import { Mail, Newspaper, Handshake, Bug } from "lucide-react";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
    title: "Contact Us – WanderWith",
    description:
        "Get in touch with WanderWith. Reach out for support, press inquiries, partnership opportunities, or feedback about our AI trip planner.",
    keywords: [
        "contact WanderWith",
        "WanderWith support",
        "WanderWith email",
        "trip planner support",
        "WanderWith help",
    ],
    alternates: { canonical: "https://www.wanderwith.online/contact" },
    openGraph: {
        title: "Contact Us – WanderWith",
        description: "Get in touch with WanderWith for support, press inquiries, partnership opportunities, or feedback.",
        url: "https://www.wanderwith.online/contact",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Contact Us – WanderWith",
        description: "Get in touch with WanderWith for support, press inquiries, partnership opportunities, or feedback.",
    },
};

const contactChannels = [
    {
        icon: Mail,
        title: "Email",
        description: "For general inquiries, support, and feedback",
        action: "wanderwithplan@gmail.com",
        href: "mailto:wanderwithplan@gmail.com",
    },
    {
        icon: Newspaper,
        title: "Press",
        description: "Media inquiries, interviews, and press resources",
        action: "View Press Kit",
        href: "/press",
    },
    {
        icon: Handshake,
        title: "Partnerships",
        description: "Travel agency partnerships and business opportunities",
        action: "wanderwithplan@gmail.com",
        href: "mailto:wanderwithplan@gmail.com?subject=Partnership%20Inquiry",
    },
    {
        icon: Bug,
        title: "Bug Reports",
        description: "Found an issue? Help us improve WanderWith",
        action: "wanderwithplan@gmail.com",
        href: "mailto:wanderwithplan@gmail.com?subject=Bug%20Report",
    },
];

export default function ContactPage() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Organization",
                name: "WanderWith",
                url: "https://www.wanderwith.online",
                email: "wanderwithplan@gmail.com",
                contactPoint: {
                    "@type": "ContactPoint",
                    contactType: "customer support",
                    email: "wanderwithplan@gmail.com",
                    availableLanguage: ["English", "Hindi"],
                },
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                    { "@type": "ListItem", position: 2, name: "Contact", item: "https://www.wanderwith.online/contact" },
                ],
            },
        ],
    };

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <main className="min-h-screen bg-white">
                {/* Hero */}
                <section className="relative pt-32 pb-20 bg-gradient-to-b from-[#F8FAFC] via-white to-white overflow-hidden">
                    <div className="absolute top-20 left-1/3 w-72 h-72 bg-slate-100 rounded-full blur-3xl opacity-40" />
                    <div className="relative max-w-4xl mx-auto px-6 text-center">
                        <nav className="flex items-center justify-center gap-1.5 text-sm text-gray-500 mb-8">
                            <Link href="/" className="hover:text-brand-accent transition-colors">Home</Link>
                            <span className="text-gray-300">/</span>
                            <span className="text-gray-400">Contact</span>
                        </nav>
                        <h1 className="font-serif font-bold text-4xl sm:text-5xl md:text-6xl text-brand-primary tracking-tight mb-6">
                            Get in Touch
                        </h1>
                        <p className="text-xl text-brand-text-secondary max-w-2xl mx-auto leading-relaxed">
                            Have a question, suggestion, or partnership idea? We&apos;d love to hear from you.
                        </p>
                    </div>
                </section>

                {/* Contact Channels */}
                <section className="py-20 bg-white">
                    <div className="max-w-3xl mx-auto px-6">
                        <div className="grid sm:grid-cols-2 gap-6">
                            {contactChannels.map((channel) => (
                                <a
                                    key={channel.title}
                                    href={channel.href}
                                    className="group p-6 bg-brand-bg-alt rounded-2xl border border-brand-border hover:border-brand-accent transition-colors"
                                >
                                    <channel.icon size={28} strokeWidth={1.75} className="text-brand-accent mb-4" aria-hidden="true" />
                                    <h2 className="font-semibold text-brand-primary text-lg mb-2">{channel.title}</h2>
                                    <p className="text-brand-text-secondary text-sm mb-4 leading-relaxed">{channel.description}</p>
                                    <span className="text-brand-accent text-sm font-semibold group-hover:underline">{channel.action}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Response Time */}
                <section className="py-20 bg-brand-bg-alt">
                    <div className="max-w-3xl mx-auto px-6">
                        <div className="bg-white rounded-2xl border border-brand-border p-8 md:p-12 text-center">
                            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-brand-primary mb-4">Response Times</h2>
                            <p className="text-brand-text-secondary text-lg mb-8">We aim to respond to all inquiries promptly.</p>
                            <div className="grid grid-cols-3 gap-6">
                                {[
                                    { label: "General Support", time: "< 24 hours" },
                                    { label: "Bug Reports", time: "< 12 hours" },
                                    { label: "Press Inquiries", time: "< 48 hours" },
                                ].map((item) => (
                                    <div key={item.label}>
                                        <p className="text-2xl font-bold text-brand-accent">{item.time}</p>
                                        <p className="text-sm text-brand-text-tertiary mt-1">{item.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* FAQ CTA */}
                <section className="py-20 bg-white">
                    <div className="max-w-2xl mx-auto px-6 text-center">
                        <h2 className="font-serif font-bold text-3xl text-brand-primary mb-4">Looking for quick answers?</h2>
                        <p className="text-brand-text-secondary text-lg mb-8">
                            Check our FAQ for instant answers to common questions about WanderWith.
                        </p>
                        <Link
                            href="/faq"
                            className="inline-flex items-center justify-center px-8 py-3.5 bg-brand-primary text-white rounded-full font-semibold hover:bg-brand-primary/90 transition-colors"
                        >
                            Browse FAQ
                        </Link>
                    </div>
                </section>

                <Footer />
            </main>
        </>
    );
}
