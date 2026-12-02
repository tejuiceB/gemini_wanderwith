import Footer from "@/components/Footer";
import Link from "next/link";
import type { Metadata } from "next";
import { ShieldCheck, Lock, EyeOff, UserX, Database, HelpCircle, CheckCircle2, Globe, Server, Smartphone, Trash2, Mail, AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
    title: "Privacy Policy | WanderWith - How We Protect Your Data",
    description: "Learn how WanderWith collects, uses, stores, and protects your personal data. Comprehensive privacy policy covering data security, your legal rights, zero-ad principles, GDPR compliance, and account deletion.",
    keywords: [
        "WanderWith privacy policy",
        "travel app privacy",
        "data protection travel app",
        "WanderWith data security",
        "GDPR travel app",
        "privacy first travel planner",
    ],
    alternates: { canonical: "https://www.wanderwith.online/privacy" },
    openGraph: {
        title: "Privacy Policy | WanderWith",
        description: "Learn how WanderWith collects, uses, and protects your personal data.",
        url: "https://www.wanderwith.online/privacy",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary",
        title: "Privacy Policy | WanderWith",
        description: "Learn how WanderWith collects, uses, and protects your personal data.",
    },
};

const toc = [
    { id: "introduction", label: "Introduction" },
    { id: "definitions", label: "Definitions" },
    { id: "data-we-collect", label: "Data We Collect" },
    { id: "how-we-use", label: "How We Use Your Data" },
    { id: "legal-basis", label: "Legal Basis for Processing" },
    { id: "zero-ad-promise", label: "Zero-Ad & No-Tracking Guarantee" },
    { id: "third-party", label: "Third-Party Services" },
    { id: "data-security", label: "Data Security & Encryption" },
    { id: "data-storage", label: "Data Storage & Offline Caching" },
    { id: "data-retention", label: "Data Retention" },
    { id: "account-deletion", label: "Account Deletion & Data Erasure" },
    { id: "your-rights", label: "Your Rights" },
    { id: "children", label: "Children's Privacy" },
    { id: "international-transfers", label: "International Data Transfers" },
    { id: "cookies", label: "Cookies & Tracking Technologies" },
    { id: "changes", label: "Changes to This Policy" },
    { id: "contact", label: "Contact Us" },
];

export default function PrivacyPolicy() {
    return (
        <main className="min-h-screen bg-slate-50/50 text-slate-800 pt-16">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {/* Header */}
                <div className="mb-10 border-b border-slate-200/80 pb-8">
                    <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-500">
                        <Link href="/" className="hover:text-slate-600 transition-colors">Home</Link>
                        <span>/</span>
                        <span className="text-slate-900">Privacy Policy</span>
                    </nav>

                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider mb-4">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Privacy First
                    </div>

                    <h1 className="font-serif font-semibold text-4xl sm:text-5xl text-slate-900 tracking-tight mb-3">
                        Privacy Policy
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
                    {/* 1. Introduction */}
                    <section id="introduction" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            1. Introduction
                        </h2>
                        <p className="mb-4">
                            WanderWith (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;, or the &quot;Company&quot;) is a privacy-first collaborative travel planning platform founded in April 2026. We operate the WanderWith mobile application (available on Android via the Google Play Store) and the website located at <a href="https://www.wanderwith.online" className="text-indigo-600 font-semibold hover:underline">www.wanderwith.online</a> (collectively, the &quot;Service&quot;).
                        </p>
                        <p className="mb-4">
                            This Privacy Policy describes in detail the types of personal information we collect from you when you access or use our Service, the purposes for which we process that information, the legal bases for processing, how we protect your data, and the rights and choices available to you regarding your information.
                        </p>
                        <p>
                            By accessing or using WanderWith, you acknowledge that you have read, understood, and agree to the practices described in this Privacy Policy. If you do not agree with any part of this policy, you should discontinue use of the Service immediately. For questions, contact us at <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 font-semibold hover:underline">wanderwithplan@gmail.com</a>.
                        </p>
                    </section>

                    {/* 2. Definitions */}
                    <section id="definitions" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            2. Definitions
                        </h2>
                        <p className="mb-4">For the purposes of this Privacy Policy, the following terms shall have the meanings set out below:</p>
                        <ul className="list-disc pl-5 space-y-3 text-sm sm:text-base">
                            <li><strong>&quot;Personal Data&quot;</strong> means any information that relates to an identified or identifiable natural person, including but not limited to name, email address, profile photograph, location data, and device identifiers.</li>
                            <li><strong>&quot;User&quot;</strong> or <strong>&quot;You&quot;</strong> means any individual who accesses, downloads, installs, or uses the WanderWith Service, whether as a registered account holder or as a guest visitor to our website.</li>
                            <li><strong>&quot;Trip Data&quot;</strong> means all information created, uploaded, or shared within a WanderWith trip workspace, including itineraries, schedules, budget entries, expense records, poll votes, chat messages, photographs, links, and any other user-generated content associated with a specific trip.</li>
                            <li><strong>&quot;Processing&quot;</strong> means any operation or set of operations performed on Personal Data, whether or not by automated means, such as collection, recording, organization, structuring, storage, adaptation, retrieval, consultation, use, disclosure, dissemination, alignment, restriction, erasure, or destruction.</li>
                            <li><strong>&quot;Third-Party Service&quot;</strong> means any external service, platform, API, or SDK integrated with or used by WanderWith to provide the Service, including authentication providers, cloud infrastructure, AI model providers, and analytics tools.</li>
                        </ul>
                    </section>

                    {/* 3. Data We Collect */}
                    <section id="data-we-collect" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            3. Data We Collect
                        </h2>

                        <h3 className="font-bold text-slate-900 text-base mb-3">A. Information You Provide Directly</h3>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base mb-6">
                            <li><strong>Account Registration Data:</strong> When you create a WanderWith account, we collect your email address, display name, and profile photograph. If you sign in through Google OAuth 2.0, we receive your Google account email address, display name, and profile picture URL as authorized by your Google account permissions.</li>
                            <li><strong>Profile Information:</strong> You may optionally provide additional profile details including a username, bio, travel mood preferences (e.g., &quot;Explorer&quot;, &quot;Foodie&quot;, &quot;Culture Buff&quot;), and profile customization settings.</li>
                            <li><strong>Trip Content & Itineraries:</strong> Destinations, travel dates, day-by-day schedules, activity descriptions, checklists, notes, and custom itinerary modifications you create or edit within trip workspaces.</li>
                            <li><strong>Budget & Financial Records:</strong> Expense titles, amounts, currency types, payer assignments, split configurations, and settlement records entered into the trip budget tracker. We do not collect or store bank account numbers, credit card numbers, UPI IDs, or any payment instrument details.</li>
                            <li><strong>Group Collaboration Data:</strong> Messages sent in trip-specific group chat channels, poll questions and votes, media files (photographs and videos) uploaded to shared trip galleries, and saved links bookmarked within trip workspaces.</li>
                            <li><strong>AI Interaction Data:</strong> Prompts, destination preferences, group size, travel dates, budget constraints, and dietary or accessibility filters you provide when using WanderWith&apos;s AI itinerary generation and AI co-pilot chat features.</li>
                            <li><strong>Communications:</strong> Information you provide when you contact our support team, submit feedback, report bugs, or correspond with us via email at wanderwithplan@gmail.com.</li>
                        </ul>

                        <h3 className="font-bold text-slate-900 text-base mb-3">B. Information Collected Automatically</h3>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base mb-6">
                            <li><strong>Device Information:</strong> Device model, operating system type and version, unique device identifiers, screen resolution, and application version number.</li>
                            <li><strong>Usage Data:</strong> Features accessed, screens viewed, interaction timestamps, session duration, and crash reports used exclusively for debugging and stability improvements.</li>
                            <li><strong>Network Information:</strong> IP address (anonymized and not stored long-term), connection type (Wi-Fi, cellular), and general geographic region (country-level only, derived from IP for compliance purposes).</li>
                        </ul>

                        <h3 className="font-bold text-slate-900 text-base mb-3">C. Information We Do NOT Collect</h3>
                        <div className="p-6 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                            <ul className="space-y-2 text-sm sm:text-base">
                                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" /> <span>We do <strong>not</strong> access your device contacts, call logs, SMS messages, or phone book.</span></li>
                                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" /> <span>We do <strong>not</strong> collect precise GPS location data or track your real-time geographical movements.</span></li>
                                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" /> <span>We do <strong>not</strong> collect or store bank account details, credit card numbers, debit card numbers, UPI IDs, or any financial instrument credentials.</span></li>
                                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" /> <span>We do <strong>not</strong> access, read, or scan your personal photo gallery, files, or documents beyond media you explicitly upload to trip galleries.</span></li>
                                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" /> <span>We do <strong>not</strong> record audio, video, or microphone input at any time.</span></li>
                            </ul>
                        </div>
                    </section>

                    {/* 4. How We Use Your Data */}
                    <section id="how-we-use" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            4. How We Use Your Data
                        </h2>
                        <p className="mb-4">We process your Personal Data solely for the following purposes:</p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li><strong>Service Delivery:</strong> To create and manage your account, authenticate your identity, synchronize trip data across devices, and provide core trip planning, group collaboration, budget tracking, and chat functionality.</li>
                            <li><strong>AI-Powered Features:</strong> To generate personalized travel itineraries, provide real-time AI co-pilot recommendations, and deliver contextual travel suggestions based on the destination, group size, budget, and preferences you provide. AI prompts are processed anonymously and are <strong>never used to train public machine learning models</strong>.</li>
                            <li><strong>Trip Collaboration:</strong> To facilitate invite link generation, group member management, real-time data synchronization, poll creation and voting, and shared media galleries among trip participants.</li>
                            <li><strong>Communication:</strong> To respond to your support inquiries, send essential service notifications (e.g., trip invitation alerts, password reset emails), and deliver critical product updates. We will <strong>never</strong> send unsolicited marketing emails or promotional spam.</li>
                            <li><strong>Safety & Compliance:</strong> To detect, prevent, and investigate fraud, abuse, security incidents, or violations of our Terms & Conditions, and to comply with applicable legal obligations.</li>
                            <li><strong>Product Improvement:</strong> To analyze aggregated, anonymized usage patterns (never individual-level data) to improve application stability, fix bugs, and prioritize feature development.</li>
                        </ul>
                    </section>

                    {/* 5. Legal Basis for Processing */}
                    <section id="legal-basis" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            5. Legal Basis for Processing
                        </h2>
                        <p className="mb-4">We process your Personal Data under the following legal bases as applicable under the General Data Protection Regulation (GDPR), the Information Technology Act, 2000 (India), and other applicable data protection laws:</p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li><strong>Contractual Necessity:</strong> Processing necessary to perform our contract with you (i.e., providing the WanderWith Service as described in our Terms & Conditions).</li>
                            <li><strong>Consent:</strong> Where you have provided explicit consent, such as when you voluntarily create an account, upload media to shared galleries, or opt into AI-powered features.</li>
                            <li><strong>Legitimate Interests:</strong> Processing necessary for our legitimate interests, including application security, fraud prevention, crash analytics, and product improvement, provided these interests are not overridden by your fundamental rights and freedoms.</li>
                            <li><strong>Legal Obligation:</strong> Processing necessary to comply with a legal obligation to which we are subject, such as responding to lawful government requests or court orders.</li>
                        </ul>
                    </section>

                    {/* 6. Zero-Ad & No-Tracking Guarantee */}
                    <section id="zero-ad-promise" className="scroll-mt-24 p-6 sm:p-8 rounded-3xl bg-slate-900 text-white">
                        <div className="flex items-center gap-2.5 mb-4 font-bold text-lg">
                            <Lock className="w-5 h-5 text-indigo-400" />
                            <span>6. Our Zero-Advertising & No-Tracking Guarantee</span>
                        </div>
                        <div className="space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed">
                            <p>
                                WanderWith makes the following binding commitments regarding advertising and tracking:
                            </p>
                            <ul className="space-y-2.5">
                                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" /> <span><strong className="text-white">Zero Third-Party Advertising:</strong> We do not integrate, embed, or load any third-party advertising SDKs, ad networks, or sponsored content delivery systems. You will never see banner ads, interstitial ads, video ads, or sponsored recommendations within WanderWith.</span></li>
                                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" /> <span><strong className="text-white">No Cross-App Tracking:</strong> We do not use tracking pixels, fingerprinting techniques, or any mechanism to monitor your browsing activity across other websites or applications.</span></li>
                                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" /> <span><strong className="text-white">No Data Brokerage:</strong> We do not sell, rent, license, or trade your Personal Data, Trip Data, location history, or behavioral profiles to data brokers, advertisers, marketing agencies, or any third parties for commercial purposes.</span></li>
                                <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" /> <span><strong className="text-white">Private by Default:</strong> All trips are private by default. Trip content is visible only to the trip creator and explicitly invited collaborators. No trip data is ever exposed publicly unless the user intentionally publishes a travel agency package to the public Explore directory.</span></li>
                            </ul>
                        </div>
                    </section>

                    {/* 7. Third-Party Services */}
                    <section id="third-party" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            7. Third-Party Services
                        </h2>
                        <p className="mb-4">WanderWith integrates with the following third-party services to provide core functionality. Each service has its own privacy policy governing their data handling practices:</p>
                        <div className="rounded-2xl border border-slate-200 overflow-hidden">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-slate-100 text-slate-900 text-xs font-bold uppercase tracking-wider">
                                        <th className="py-3 px-4 text-left">Service Provider</th>
                                        <th className="py-3 px-4 text-left">Purpose</th>
                                        <th className="py-3 px-4 text-left">Data Shared</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-slate-600">
                                    <tr><td className="py-3 px-4 font-semibold text-slate-900">Google (OAuth 2.0)</td><td className="py-3 px-4">Authentication & Sign-In</td><td className="py-3 px-4">Email, display name, profile image URL</td></tr>
                                    <tr><td className="py-3 px-4 font-semibold text-slate-900">Amazon Web Services</td><td className="py-3 px-4">Cognito authentication, API Gateway, Lambda, RDS database, and S3 media storage</td><td className="py-3 px-4">Account data, trip content, and uploaded media</td></tr>
                                    <tr><td className="py-3 px-4 font-semibold text-slate-900">Google Gemini AI</td><td className="py-3 px-4">AI itinerary generation & co-pilot chat</td><td className="py-3 px-4">Anonymized prompts (destination, dates, budget)</td></tr>
                                    <tr><td className="py-3 px-4 font-semibold text-slate-900">Google Play Store</td><td className="py-3 px-4">App distribution & crash reporting</td><td className="py-3 px-4">Device model, OS version, crash stack traces</td></tr>
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-4 text-sm">
                            We carefully vet all third-party integrations for their privacy and security standards. We do not integrate any third-party analytics SDKs (such as Google Analytics, Facebook Pixel, or Amplitude) into our mobile application.
                        </p>
                    </section>

                    {/* 8. Data Security & Encryption */}
                    <section id="data-security" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            8. Data Security & Encryption
                        </h2>
                        <p className="mb-4">We implement industry-standard technical and organizational security measures to protect your Personal Data against unauthorized access, alteration, disclosure, or destruction:</p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li><strong>Encryption in Transit:</strong> All data transmitted between your device and our cloud infrastructure is encrypted using Transport Layer Security (TLS) 1.3 protocol.</li>
                            <li><strong>Encryption at Rest:</strong> Database records are encrypted at rest using AES-256 encryption provided by our cloud infrastructure partner.</li>
                            <li><strong>Row-Level Security (RLS):</strong> Our database enforces row-level security policies ensuring that each authenticated user can only access trip records they own or have been explicitly invited to. No user can view, modify, or delete another user&apos;s private trip data.</li>
                            <li><strong>Authentication Security:</strong> Passwords are never stored in plaintext. Authentication tokens are managed by Amazon Cognito using short-lived JWTs and secure session refresh.</li>
                            <li><strong>Access Controls:</strong> Internal access to production databases and user data is restricted to authorized personnel only, protected by multi-factor authentication and audit logging.</li>
                            <li><strong>Incident Response:</strong> In the unlikely event of a data breach, we will notify affected users within 72 hours of discovery, consistent with GDPR Article 33 notification requirements, and take immediate remedial action.</li>
                        </ul>
                    </section>

                    {/* 9. Data Storage & Offline Caching */}
                    <section id="data-storage" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            9. Data Storage & Offline Caching
                        </h2>
                        <p className="mb-4">
                            WanderWith&apos;s cloud backend infrastructure is hosted on secure, SOC 2 Type II compliant data centers. Trip data, including itineraries, chat messages, and uploaded media, is stored in cloud databases with automated daily backups and geographic redundancy.
                        </p>
                        <p className="mb-4">
                            <strong>Offline Functionality:</strong> WanderWith caches trip itineraries, emergency contact information, and essential trip metadata locally on your device&apos;s storage. This local cache enables you to view your trip plans, checklists, and contacts without an active internet connection. Locally cached data remains on your device until you explicitly clear app data, uninstall the application, or delete your account.
                        </p>
                        <p>
                            <strong>Media Storage:</strong> Photographs and videos uploaded to shared trip galleries are stored in Amazon S3 through time-limited upload instructions. Media access is limited according to trip and sharing permissions.
                        </p>
                    </section>

                    {/* 10. Data Retention */}
                    <section id="data-retention" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            10. Data Retention
                        </h2>
                        <p className="mb-4">We retain your Personal Data only for as long as necessary to fulfill the purposes outlined in this Privacy Policy, or as required by law:</p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li><strong>Active Account Data:</strong> Retained for the duration of your active account. Your profile, trip data, and collaboration history remain accessible as long as your account exists.</li>
                            <li><strong>Deleted Account Data:</strong> Upon account deletion (see Section 11), all Personal Data and Trip Data associated with your account is permanently erased from our production databases within 30 calendar days. Backup copies are purged within 90 calendar days.</li>
                            <li><strong>Anonymized Analytics:</strong> Aggregated, anonymized usage statistics (which cannot be used to identify any individual) may be retained indefinitely for product improvement purposes.</li>
                            <li><strong>Legal Retention:</strong> Where we are required by applicable law, regulation, or valid legal process to retain certain data for a specified period, we will comply with such requirements.</li>
                        </ul>
                    </section>

                    {/* 11. Account Deletion & Data Erasure */}
                    <section id="account-deletion" className="scroll-mt-24 p-6 sm:p-8 rounded-3xl bg-red-50/50 border border-red-100">
                        <div className="flex items-center gap-2.5 mb-4 font-bold text-lg text-slate-900">
                            <Trash2 className="w-5 h-5 text-red-600" />
                            <span>11. Account Deletion & Data Erasure</span>
                        </div>
                        <p className="mb-4 text-sm sm:text-base">
                            You have the right to permanently delete your WanderWith account and request the erasure of all associated Personal Data at any time. You can do this through either of the following methods:
                        </p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base mb-4">
                            <li><strong>In-App Deletion:</strong> Navigate to <em>Settings &gt; Account &gt; Danger Zone &gt; Delete My Account</em> within the WanderWith mobile application. This process is immediate and requires confirmation.</li>
                            <li><strong>Email Request:</strong> Send a deletion request to <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 font-semibold hover:underline">wanderwithplan@gmail.com</a> from the email address associated with your account. We will process the request within 15 business days.</li>
                        </ul>
                        <p className="text-sm sm:text-base">
                            <strong>Scope of Deletion:</strong> Account deletion permanently removes your profile, display name, email address, travel preferences, all trips you created (and your membership in trips created by others), uploaded media, chat messages, budget records, and poll votes from our production database. This action is irreversible.
                        </p>
                    </section>

                    {/* 12. Your Rights */}
                    <section id="your-rights" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            12. Your Rights
                        </h2>
                        <p className="mb-4">Depending on your jurisdiction, you may have the following rights regarding your Personal Data under the GDPR, the Indian Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, and other applicable data protection regulations:</p>
                        <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base">
                            <li><strong>Right of Access:</strong> You have the right to request a copy of the Personal Data we hold about you.</li>
                            <li><strong>Right to Rectification:</strong> You have the right to request correction of inaccurate or incomplete Personal Data.</li>
                            <li><strong>Right to Erasure (&quot;Right to Be Forgotten&quot;):</strong> You have the right to request deletion of your Personal Data, subject to certain legal exceptions.</li>
                            <li><strong>Right to Restriction of Processing:</strong> You have the right to request that we restrict the processing of your Personal Data under certain circumstances.</li>
                            <li><strong>Right to Data Portability:</strong> You have the right to receive your Personal Data in a structured, commonly used, machine-readable format.</li>
                            <li><strong>Right to Object:</strong> You have the right to object to the processing of your Personal Data for specific purposes, including direct marketing (though WanderWith does not engage in direct marketing).</li>
                            <li><strong>Right to Withdraw Consent:</strong> Where processing is based on your consent, you have the right to withdraw that consent at any time without affecting the lawfulness of processing based on consent before its withdrawal.</li>
                        </ul>
                        <p className="mt-4">
                            To exercise any of these rights, please contact us at <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 font-semibold hover:underline">wanderwithplan@gmail.com</a>. We will respond to verified requests within 30 calendar days.
                        </p>
                    </section>

                    {/* 13. Children's Privacy */}
                    <section id="children" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            13. Children&apos;s Privacy
                        </h2>
                        <p>
                            WanderWith is not directed to children under the age of 13 (or the applicable age of digital consent in your jurisdiction). We do not knowingly collect, solicit, or maintain Personal Data from children under 13. If we become aware that we have collected Personal Data from a child under 13 without verified parental consent, we will take immediate steps to delete such information. If you believe a child under 13 has provided us with Personal Data, please contact us at <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 font-semibold hover:underline">wanderwithplan@gmail.com</a>.
                        </p>
                    </section>

                    {/* 14. International Data Transfers */}
                    <section id="international-transfers" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            14. International Data Transfers
                        </h2>
                        <p>
                            WanderWith&apos;s cloud infrastructure may process and store data in data centers located outside your country of residence. By using the Service, you consent to the transfer of your information to countries that may have different data protection laws than your home jurisdiction. We ensure that all international transfers comply with applicable data protection regulations, including the implementation of appropriate safeguards such as Standard Contractual Clauses (SCCs) where required by the GDPR.
                        </p>
                    </section>

                    {/* 15. Cookies & Tracking Technologies */}
                    <section id="cookies" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            15. Cookies & Tracking Technologies
                        </h2>
                        <p className="mb-4">
                            <strong>Website (www.wanderwith.online):</strong> Our website may use strictly necessary cookies to maintain session state and provide essential website functionality. We do not use advertising cookies, tracking cookies, or third-party analytics cookies.
                        </p>
                        <p>
                            <strong>Mobile Application:</strong> The WanderWith mobile application does not use cookies. Authentication state is managed through secure token storage on your device.
                        </p>
                    </section>

                    {/* 16. Changes to This Policy */}
                    <section id="changes" className="scroll-mt-24">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            16. Changes to This Policy
                        </h2>
                        <p>
                            We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal requirements, or other factors. When we make material changes, we will notify you by posting the updated policy on our website and updating the &quot;Last Updated&quot; date at the top of this page. For significant changes that affect your rights, we may also send you a notification via email or an in-app alert. Your continued use of the Service after any changes constitutes acceptance of the updated Privacy Policy.
                        </p>
                    </section>

                    {/* 17. Contact Us */}
                    <section id="contact" className="scroll-mt-24 pt-8 border-t border-slate-200">
                        <h2 className="font-serif font-bold text-2xl text-slate-900 mb-4">
                            17. Contact Us
                        </h2>
                        <p className="mb-4">
                            If you have any questions, concerns, or complaints regarding this Privacy Policy or our data handling practices, or if you wish to exercise your data protection rights, please contact our Privacy Team using the information below:
                        </p>
                        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
                            <p className="font-bold text-slate-900 text-base mb-2">WanderWith Privacy Team</p>
                            <p className="text-sm text-slate-600">
                                Email: <a href="mailto:wanderwithplan@gmail.com" className="text-indigo-600 hover:underline font-semibold">wanderwithplan@gmail.com</a>
                            </p>
                            <p className="text-sm text-slate-600">
                                Website: <a href="https://www.wanderwith.online" className="text-indigo-600 hover:underline">www.wanderwith.online</a>
                            </p>
                            <p className="text-sm text-slate-600 mt-2">
                                We aim to respond to all privacy-related inquiries within 15 business days.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
            <Footer />
        </main>
    );
}
