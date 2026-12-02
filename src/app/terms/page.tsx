import Footer from "@/components/Footer";
import Link from "next/link";
import type { Metadata } from "next";
import { Scale, FileText, ShieldAlert, CheckCircle2, AlertTriangle, Ban, Globe, Gavel, Lock, UserX, Trash2 } from "lucide-react";

export const metadata: Metadata = {
    title: "Terms & Conditions | WanderWith - Service Agreement",
    description: "Read the comprehensive Terms and Conditions governing your use of the WanderWith travel planning platform. Covers account usage, content rights, AI features, intellectual property, liability, indemnification, and more.",
    keywords: [
        "WanderWith terms and conditions",
        "WanderWith terms of service",
        "travel app terms of service",
        "WanderWith service agreement",
        "WanderWith legal",
    ],
    alternates: { canonical: "https://www.wanderwith.online/terms" },
    openGraph: {
        title: "Terms & Conditions | WanderWith",
        description: "Terms and Conditions governing your use of the WanderWith travel planning platform.",
        url: "https://www.wanderwith.online/terms",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary",
        title: "Terms & Conditions | WanderWith",
        description: "Terms and Conditions governing your use of the WanderWith travel planning platform.",
    },
};

const toc = [
    { id: "acceptance", label: "Acceptance of Terms" },
    { id: "definitions", label: "Definitions" },
    { id: "eligibility", label: "Eligibility & Account Registration" },
    { id: "the-service", label: "Description of the Service" },
    { id: "free-usage", label: "Free Usage & Service Availability" },
    { id: "user-accounts", label: "User Accounts & Security" },
    { id: "ugc", label: "User-Generated Content" },
    { id: "intellectual-property", label: "Intellectual Property Rights" },
    { id: "ai-disclaimer", label: "AI Features & Disclaimer" },
    { id: "agency-packages", label: "Travel Agency Packages" },
    { id: "acceptable-use", label: "Acceptable Use Policy" },
    { id: "prohibited-conduct", label: "Prohibited Conduct" },
    { id: "third-party-links", label: "Third-Party Links & Services" },
    { id: "disclaimer-warranties", label: "Disclaimer of Warranties" },
    { id: "limitation-liability", label: "Limitation of Liability" },
    { id: "indemnification", label: "Indemnification" },
    { id: "termination", label: "Termination & Suspension" },
    { id: "governing-law", label: "Governing Law & Dispute Resolution" },
    { id: "severability", label: "Severability" },
    { id: "changes", label: "Changes to These Terms" },
    { id: "contact", label: "Contact Us" },
];

export default function TermsAndConditions() {
    return (
        <main className="min-h-screen bg-slate-50/50 text-slate-800 pt-16">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {/* Header */}
                <div className="mb-10 border-b border-slate-200/80 pb-8">
                    <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-500">
                        <Link href="/" className="hover:text-slate-600 transition-colors">Home</Link>
                        <span>/</span>
                        <span className="text-slate-900">Terms &amp; Conditions</span>
                    </nav>

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4">
                        <Scale className="w-3.5 h-3.5" />
                        Legal Agreement
                    </div>

                    <h1 className="font-serif font-semibold text-4xl sm:text-5xl text-slate-900 tracking-tight mb-3">
                        Terms &amp; Conditions
                    </h1>
                    <p className="text-sm text-slate-500">
                        Effective Date: April 1, 2026 &middot; Last Updated: August 10, 2026
                    </p>
                </div>

                {/* Table of Contents Box */}
                <nav className="mb-12 p-6 sm:p-8 bg-white/90 backdrop-blur-xl rounded-3xl border border-slate-200/80 shadow-sm">
                    <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
                        Table of Contents
                    </h2>
                    <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm font-medium">
                        {toc.map((item, i) => (
                            <li key={item.id}>
                                <a href={`#${item.id}`} className="text-slate-600 hover:text-indigo-600 transition-colors">
                                    {i + 1}. {item.label}
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>

                <div className="space-y-12 leading-relaxed text-slate-600">
                    {/* 1. Acceptance of Terms */}
                    <section id="acceptance" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            1. Acceptance of Terms
                        </h2>
                        <p className="mb-4">
                            These Terms and Conditions (&quot;Terms&quot;, &quot;Agreement&quot;) constitute a legally binding agreement between you (&quot;User&quot;, &quot;you&quot;, &quot;your&quot;) and WanderWith (&quot;Company&quot;, &quot;we&quot;, &quot;us&quot;, &quot;our&quot;), governing your access to and use of the WanderWith mobile application, website at <a href="https://www.wanderwith.online" className="text-indigo-600 font-semibold hover:underline">www.wanderwith.online</a>, and all related services (collectively, the &quot;Service&quot;).
                        </p>
                        <p className="mb-4">
                            By downloading, installing, creating an account, accessing, or using the Service in any manner, you acknowledge that you have read, understood, and agree to be bound by these Terms, our <Link href="/privacy" className="text-indigo-600 font-semibold hover:underline">Privacy Policy</Link>, and any additional guidelines or policies referenced herein.
                        </p>
                        <p>
                            <strong>If you do not agree to all of these Terms, you must not access or use the Service.</strong> WanderWith was founded in April 2026. These Terms were last updated on August 10, 2026.
                        </p>
                    </section>

                    {/* 2. Definitions */}
                    <section id="definitions" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            2. Definitions
                        </h2>
                        <ul className="list-disc pl-5 space-y-3 text-sm sm:text-base">
                            <li><strong>&quot;Service&quot;</strong> refers to the WanderWith mobile application (Android), the website at www.wanderwith.online, and all features, tools, content, APIs, and functionalities provided by WanderWith.</li>
                            <li><strong>&quot;User Content&quot;</strong> means all text, images, photographs, videos, messages, itineraries, budget records, poll votes, links, and any other materials or information that you upload, submit, post, or transmit through the Service.</li>
                            <li><strong>&quot;Trip Workspace&quot;</strong> means a collaborative digital space within the Service where trip members can jointly create and manage itineraries, budgets, chats, polls, galleries, and other trip-related content.</li>
                            <li><strong>&quot;AI Features&quot;</strong> means the artificial intelligence-powered itinerary generation, AI co-pilot chat, smart recommendations, and any other machine learning-driven functionalities within the Service.</li>
                            <li><strong>&quot;Travel Agency Package&quot;</strong> means a curated, published trip itinerary created by registered travel agencies or tour operators through the WanderWith Agency Hub feature.</li>
                        </ul>
                    </section>

                    {/* 3. Eligibility & Account Registration */}
                    <section id="eligibility" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            3. Eligibility &amp; Account Registration
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li>You must be at least 13 years of age (or the minimum age of digital consent in your jurisdiction) to create an account and use the Service.</li>
                            <li>If you are between 13 and 18 years of age (or the applicable age of majority in your jurisdiction), you represent that you have obtained the consent of a parent or legal guardian to use the Service and that your parent or guardian agrees to be bound by these Terms on your behalf.</li>
                            <li>You agree to provide accurate, current, and complete information during account registration and to keep your account information updated.</li>
                            <li>You are responsible for maintaining the confidentiality of your account credentials. You agree to immediately notify WanderWith at <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 font-semibold hover:underline">wanderwithplan@gmail.com</a> of any unauthorized use of your account.</li>
                            <li>Each individual may maintain only one personal WanderWith account. Creating duplicate or fake accounts is a violation of these Terms.</li>
                        </ul>
                    </section>

                    {/* 4. Description of the Service */}
                    <section id="the-service" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            4. Description of the Service
                        </h2>
                        <p className="mb-4">WanderWith is a collaborative, privacy-first travel planning platform that provides the following features and functionalities:</p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li><strong>AI-Powered Itinerary Generation:</strong> Automated creation of day-by-day travel schedules powered by artificial intelligence, customizable by destination, duration, group size, budget, and preferences.</li>
                            <li><strong>Collaborative Trip Workspaces:</strong> Multi-user trip planning environments where invited members can jointly edit itineraries, manage schedules, and coordinate logistics.</li>
                            <li><strong>In-Trip Group Chat:</strong> Real-time messaging within trip-specific channels for coordination and discussion.</li>
                            <li><strong>Budget Tracking & Expense Splitting:</strong> Shared expense logging, multi-currency support, custom split configurations, and net-debt settlement calculations.</li>
                            <li><strong>Group Polls & Voting:</strong> Democratic decision-making tools for choosing destinations, activities, restaurants, accommodations, and dates.</li>
                            <li><strong>Shared Photo Gallery:</strong> Collaborative media libraries where trip members can upload, view, and download shared trip photographs and videos.</li>
                            <li><strong>Saved Links & Bookmarks:</strong> Shared link collections for storing hotel bookings, flight confirmations, restaurant reservations, and reference URLs.</li>
                            <li><strong>AI Co-Pilot Chat:</strong> An in-trip conversational AI assistant that provides contextual travel recommendations, answers questions, and suggests schedule adjustments.</li>
                            <li><strong>Travel Agency Hub:</strong> A feature enabling registered travel agencies to create, manage, and publish curated trip packages for public discovery.</li>
                            <li><strong>Offline Access:</strong> Local device caching of trip itineraries, contacts, and essential data for use without internet connectivity.</li>
                        </ul>
                    </section>

                    {/* 5. Free Usage & Service Availability */}
                    <section id="free-usage" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            5. Free Usage &amp; Service Availability
                        </h2>
                        <p className="mb-4">
                            The WanderWith Service is currently provided free of charge. There are no subscription fees, in-app purchases, premium tiers, or advertising paywalls required to access any feature of the Service.
                        </p>
                        <p className="mb-4">
                            We reserve the right to introduce paid features, premium tiers, or subscription plans in the future. In the event of such changes, existing free features will remain accessible unless otherwise communicated with at least 30 days&apos; prior notice.
                        </p>
                        <p>
                            WanderWith is provided on an &quot;as available&quot; basis. We do not guarantee uninterrupted, error-free, or continuous availability of the Service. We may perform scheduled maintenance, updates, or emergency patches that may temporarily limit access to certain features.
                        </p>
                    </section>

                    {/* 6. User Accounts & Security */}
                    <section id="user-accounts" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            6. User Accounts &amp; Security
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li>You are solely responsible for all activity that occurs under your account, whether or not authorized by you.</li>
                            <li>You must not share your account credentials with any third party or allow any other person to access your account.</li>
                            <li>WanderWith will never ask you for your password via email, chat, or any other communication channel. Any such request is fraudulent and should be reported immediately.</li>
                            <li>If you suspect unauthorized access to your account, you must change your password immediately and contact us at <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 font-semibold hover:underline">wanderwithplan@gmail.com</a>.</li>
                        </ul>
                    </section>

                    {/* 7. User-Generated Content */}
                    <section id="ugc" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            7. User-Generated Content
                        </h2>
                        <h3 className="font-bold text-slate-900 text-base mb-3">A. Ownership</h3>
                        <p className="mb-4">
                            You retain full ownership and all intellectual property rights in any User Content you create, upload, or share through the Service. WanderWith does not claim ownership over your itineraries, photographs, messages, budget records, or any other content you produce.
                        </p>

                        <h3 className="font-bold text-slate-900 text-base mb-3">B. License Grant</h3>
                        <p className="mb-4">
                            By uploading, submitting, or sharing User Content through the Service, you grant WanderWith a non-exclusive, worldwide, royalty-free, sublicensable, and transferable license to host, store, cache, display, reproduce, and distribute your User Content solely for the purpose of operating, providing, and improving the Service. This license is limited to what is technically necessary to deliver the Service to you and your invited trip collaborators.
                        </p>

                        <h3 className="font-bold text-slate-900 text-base mb-3">C. Content Responsibility</h3>
                        <p className="mb-4">
                            You are solely responsible for the User Content you submit. You represent and warrant that:
                        </p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li>You own or have the necessary rights, licenses, and permissions to submit such content.</li>
                            <li>Your User Content does not infringe upon the intellectual property rights, privacy rights, publicity rights, or other legal rights of any third party.</li>
                            <li>Your User Content does not contain unlawful, defamatory, obscene, harassing, or otherwise objectionable material.</li>
                        </ul>

                        <h3 className="font-bold text-slate-900 text-base mb-3 mt-6">D. Content Removal</h3>
                        <p>
                            WanderWith reserves the right (but has no obligation) to review, monitor, and remove User Content that violates these Terms, applicable law, or our community standards, without prior notice. We also reserve the right to remove content in response to valid legal requests, court orders, or reports of intellectual property infringement.
                        </p>
                    </section>

                    {/* 8. Intellectual Property Rights */}
                    <section id="intellectual-property" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            8. Intellectual Property Rights
                        </h2>
                        <p className="mb-4">
                            The Service, including but not limited to its software code, user interface design, visual elements, logos, trademarks, brand identity, icons, illustrations, documentation, AI models, algorithms, and all underlying technology, is the exclusive property of WanderWith and is protected by applicable intellectual property laws including copyright, trademark, patent, and trade secret laws.
                        </p>
                        <p>
                            You are granted a limited, non-exclusive, non-transferable, revocable license to access and use the Service for your personal, non-commercial purposes in accordance with these Terms. You may not copy, modify, distribute, sell, lease, reverse engineer, decompile, disassemble, or create derivative works of the Service or any part thereof without our prior written consent.
                        </p>
                    </section>

                    {/* 9. AI Features & Disclaimer */}
                    <section id="ai-disclaimer" className="scroll-mt-24 p-6 sm:p-8 rounded-3xl bg-amber-50/50 border border-amber-100">
                        <div className="flex items-center gap-2.5 mb-4 font-bold text-lg text-slate-900">
                            <AlertTriangle className="w-5 h-5 text-amber-600" />
                            <span>9. AI Features &amp; Disclaimer</span>
                        </div>
                        <div className="space-y-4 text-sm sm:text-base">
                            <p>
                                WanderWith utilizes artificial intelligence and machine learning technologies (including Google Gemini) to generate travel itineraries, provide destination recommendations, estimate budgets, suggest activities, and offer conversational travel guidance.
                            </p>
                            <p>
                                <strong>Important Disclaimers Regarding AI-Generated Content:</strong>
                            </p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>AI-generated itineraries, recommendations, and estimates are provided for <strong>informational and planning purposes only</strong> and should not be relied upon as professional travel advice.</li>
                                <li>AI outputs may contain inaccuracies, outdated information, or errors regarding operating hours, ticket prices, availability, travel restrictions, visa requirements, safety conditions, or local regulations.</li>
                                <li>You are solely responsible for independently verifying all AI-generated suggestions, including checking official government travel advisories, local business operating hours, booking confirmations, and safety conditions before making travel decisions or financial commitments.</li>
                                <li>WanderWith is <strong>not a licensed travel agency, tour operator, or booking platform</strong>. We do not sell tickets, make reservations, or guarantee the availability or quality of any third-party services, accommodations, or experiences referenced in AI-generated content.</li>
                                <li>WanderWith shall not be held liable for any losses, damages, injuries, delays, missed connections, financial expenses, or other consequences arising from reliance on AI-generated recommendations.</li>
                            </ul>
                        </div>
                    </section>

                    {/* 10. Travel Agency Packages */}
                    <section id="agency-packages" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            10. Travel Agency Packages
                        </h2>
                        <p className="mb-4">
                            WanderWith enables registered travel agencies and tour operators to create and publish curated trip packages through the Travel Agency Hub feature. With respect to Travel Agency Packages:
                        </p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li>Travel agencies are solely responsible for the accuracy, legality, and fulfillment of their published packages, including pricing, inclusions, exclusions, and terms of service.</li>
                            <li>WanderWith acts solely as a platform for discovery and does not endorse, verify, or guarantee the quality, safety, or reliability of any travel agency or their packages.</li>
                            <li>Any transactions, agreements, or disputes between users and travel agencies are strictly between those parties. WanderWith is not a party to such transactions and bears no liability for their outcome.</li>
                            <li>Travel agencies must comply with all applicable local, national, and international laws and regulations governing travel services, consumer protection, and advertising standards.</li>
                        </ul>
                    </section>

                    {/* 11. Acceptable Use Policy */}
                    <section id="acceptable-use" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            11. Acceptable Use Policy
                        </h2>
                        <p className="mb-4">
                            You agree to use the Service only for lawful purposes and in a manner consistent with these Terms and all applicable laws and regulations. You agree that you will:
                        </p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li>Treat other users with respect and courtesy in all interactions, including group chats, polls, and collaborative planning.</li>
                            <li>Only invite individuals to trip workspaces who have consented to participate.</li>
                            <li>Provide accurate information about yourself and your travel plans.</li>
                            <li>Respect the intellectual property rights of WanderWith and other users.</li>
                            <li>Report any bugs, vulnerabilities, or security issues to <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 font-semibold hover:underline">wanderwithplan@gmail.com</a> instead of exploiting them.</li>
                        </ul>
                    </section>

                    {/* 12. Prohibited Conduct */}
                    <section id="prohibited-conduct" className="scroll-mt-24 p-6 sm:p-8 rounded-3xl bg-red-50/50 border border-red-100">
                        <div className="flex items-center gap-2.5 mb-4 font-bold text-lg text-slate-900">
                            <Ban className="w-5 h-5 text-red-600" />
                            <span>12. Prohibited Conduct</span>
                        </div>
                        <p className="mb-4 text-sm sm:text-base">You expressly agree NOT to:</p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li>Upload, transmit, or share content that is unlawful, threatening, abusive, harassing, defamatory, vulgar, obscene, invasive of another&apos;s privacy, hateful, discriminatory, or racially or ethnically objectionable.</li>
                            <li>Impersonate any person or entity, or falsely state or misrepresent your affiliation with any person or entity.</li>
                            <li>Use the Service to distribute spam, unsolicited commercial messages, chain letters, or pyramid schemes.</li>
                            <li>Attempt to gain unauthorized access to any portion of the Service, other user accounts, or computer systems or networks connected to the Service.</li>
                            <li>Reverse engineer, decompile, disassemble, or otherwise attempt to derive the source code of the Service or any part thereof.</li>
                            <li>Use automated scripts, bots, scrapers, crawlers, or other automated means to access, collect data from, or interact with the Service without our express written permission.</li>
                            <li>Interfere with or disrupt the integrity, performance, security, or availability of the Service or its underlying infrastructure.</li>
                            <li>Use the Service to plan, coordinate, or promote any illegal, fraudulent, or harmful activities.</li>
                            <li>Upload content that contains malware, viruses, trojan horses, worms, or any other malicious code.</li>
                            <li>Create fake accounts, manipulate reviews or ratings, or engage in any form of deceptive behavior.</li>
                        </ul>
                    </section>

                    {/* 13. Third-Party Links & Services */}
                    <section id="third-party-links" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            13. Third-Party Links &amp; Services
                        </h2>
                        <p>
                            The Service may contain links to third-party websites, applications, or services that are not owned or controlled by WanderWith (including destination websites, hotel booking platforms, airline websites, and external travel resources). WanderWith has no control over, and assumes no responsibility for, the content, privacy policies, terms of service, practices, or availability of any third-party websites or services. You acknowledge and agree that WanderWith shall not be responsible or liable, directly or indirectly, for any damage or loss caused or alleged to be caused by or in connection with the use of or reliance on any third-party content, goods, or services.
                        </p>
                    </section>

                    {/* 14. Disclaimer of Warranties */}
                    <section id="disclaimer-warranties" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            14. Disclaimer of Warranties
                        </h2>
                        <div className="p-6 rounded-2xl bg-slate-100 border border-slate-200 text-sm sm:text-base uppercase tracking-wide font-semibold text-slate-700 leading-relaxed">
                            THE SERVICE IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, STATUTORY, OR OTHERWISE. TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, WANDERWITH EXPRESSLY DISCLAIMS ALL WARRANTIES, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, AND ANY WARRANTIES ARISING FROM COURSE OF DEALING, USAGE, OR TRADE PRACTICE. WANDERWITH DOES NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, SECURE, OR FREE OF VIRUSES OR OTHER HARMFUL COMPONENTS.
                        </div>
                    </section>

                    {/* 15. Limitation of Liability */}
                    <section id="limitation-liability" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            15. Limitation of Liability
                        </h2>
                        <p className="mb-4">
                            TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL WANDERWITH, ITS FOUNDERS, DIRECTORS, EMPLOYEES, AGENTS, OR AFFILIATES BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO DAMAGES FOR LOSS OF PROFITS, REVENUE, DATA, GOODWILL, USE, OR OTHER INTANGIBLE LOSSES, ARISING OUT OF OR IN CONNECTION WITH:
                        </p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base mb-4">
                            <li>Your access to, use of, or inability to access or use the Service.</li>
                            <li>Any conduct or content of any third party on the Service, including other users, travel agencies, or AI-generated content.</li>
                            <li>Any User Content or other content obtained from the Service.</li>
                            <li>Unauthorized access, use, or alteration of your transmissions or content.</li>
                            <li>Any travel decisions, bookings, expenses, or activities undertaken based on information provided through the Service.</li>
                        </ul>
                        <p>
                            IN NO EVENT SHALL WANDERWITH&apos;S AGGREGATE LIABILITY TO YOU FOR ALL CLAIMS ARISING OUT OF OR RELATING TO THESE TERMS OR THE SERVICE EXCEED THE AMOUNT YOU HAVE PAID TO WANDERWITH IN THE TWELVE (12) MONTHS PRECEDING THE EVENT GIVING RISE TO LIABILITY, OR ONE HUNDRED INDIAN RUPEES (INR 100), WHICHEVER IS GREATER.
                        </p>
                    </section>

                    {/* 16. Indemnification */}
                    <section id="indemnification" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            16. Indemnification
                        </h2>
                        <p>
                            You agree to defend, indemnify, and hold harmless WanderWith, its founders, directors, officers, employees, agents, and affiliates from and against any and all claims, damages, obligations, losses, liabilities, costs, and expenses (including reasonable attorney&apos;s fees) arising from: (a) your use of and access to the Service; (b) your violation of any provision of these Terms; (c) your violation of any third-party right, including any intellectual property, privacy, or proprietary right; (d) any claim that your User Content caused damage to a third party; or (e) any travel activities, decisions, or transactions undertaken by you in connection with the Service.
                        </p>
                    </section>

                    {/* 17. Termination & Suspension */}
                    <section id="termination" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            17. Termination &amp; Suspension
                        </h2>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li><strong>By You:</strong> You may terminate your use of the Service at any time by deleting your account through the app settings (Settings &gt; Account &gt; Danger Zone &gt; Delete My Account) or by contacting us at <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 font-semibold hover:underline">wanderwithplan@gmail.com</a>.</li>
                            <li><strong>By Us:</strong> We reserve the right to suspend or terminate your account and access to the Service, without prior notice or liability, if we reasonably believe that you have violated these Terms, engaged in fraudulent or abusive behavior, or if continued provision of the Service to you is no longer commercially viable.</li>
                            <li><strong>Effect of Termination:</strong> Upon termination, your right to access and use the Service ceases immediately. Sections of these Terms that by their nature should survive termination shall survive, including but not limited to Intellectual Property Rights, Disclaimer of Warranties, Limitation of Liability, Indemnification, and Governing Law.</li>
                        </ul>
                    </section>

                    {/* 18. Governing Law & Dispute Resolution */}
                    <section id="governing-law" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            18. Governing Law &amp; Dispute Resolution
                        </h2>
                        <p className="mb-4">
                            These Terms shall be governed by and construed in accordance with the laws of India, without regard to its conflict of law provisions. Any disputes arising out of or in connection with these Terms or the Service shall be subject to the exclusive jurisdiction of the courts located in India.
                        </p>
                        <p>
                            Before initiating any formal legal proceedings, you agree to first attempt to resolve any dispute informally by contacting us at <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 font-semibold hover:underline">wanderwithplan@gmail.com</a>. We will endeavor to resolve disputes amicably within 30 calendar days.
                        </p>
                    </section>

                    {/* 19. Severability */}
                    <section id="severability" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            19. Severability
                        </h2>
                        <p>
                            If any provision of these Terms is held to be invalid, illegal, or unenforceable by a court of competent jurisdiction, the validity, legality, and enforceability of the remaining provisions shall not in any way be affected or impaired thereby. The invalid or unenforceable provision shall be modified to the minimum extent necessary to make it valid and enforceable while preserving the original intent of the parties.
                        </p>
                    </section>

                    {/* 20. Changes to These Terms */}
                    <section id="changes" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            20. Changes to These Terms
                        </h2>
                        <p>
                            We reserve the right to modify or replace these Terms at any time at our sole discretion. When we make material changes, we will update the &quot;Last Updated&quot; date at the top of this page and, where appropriate, provide you with additional notice (such as an in-app notification or email). Your continued use of the Service following the posting of revised Terms constitutes your acceptance of and agreement to the changes. If you do not agree to the new Terms, you must stop using the Service and delete your account.
                        </p>
                    </section>

                    {/* 21. Contact Us */}
                    <section id="contact" className="scroll-mt-24 pt-8 border-t border-slate-200">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            21. Contact Us
                        </h2>
                        <p className="mb-4">
                            If you have any questions, concerns, or feedback regarding these Terms and Conditions, please contact our Legal Team:
                        </p>
                        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
                            <p className="font-bold text-slate-900 text-base mb-2">WanderWith Legal Team</p>
                            <p className="text-sm text-slate-600">
                                Email: <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 hover:underline font-semibold">wanderwithplan@gmail.com</a>
                            </p>
                            <p className="text-sm text-slate-600">
                                Website: <a href="https://www.wanderwith.online" className="text-indigo-600 hover:underline">www.wanderwith.online</a>
                            </p>
                            <p className="text-sm text-slate-600 mt-2">
                                We aim to respond to all legal inquiries within 15 business days.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
            <Footer />
        </main>
    );
}
