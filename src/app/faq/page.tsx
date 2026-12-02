import { Metadata } from "next";
import FAQClient, { FAQCategory } from "./FAQClient";

export const metadata: Metadata = {
    title: "Frequently Asked Questions (FAQ) – WanderWith AI Trip Planner",
    description:
        "Comprehensive FAQ guide for WanderWith. Learn how our AI trip planner generates itineraries, how group expense splitting works, privacy policies, offline capabilities, and travel agency tools.",
    keywords: [
        "WanderWith FAQ",
        "trip planner FAQ",
        "AI travel planner questions",
        "group trip planning help",
        "WanderWith support",
        "how to split travel expenses app",
        "offline travel app FAQ",
    ],
    alternates: { canonical: "https://www.wanderwith.online/faq" },
    openGraph: {
        title: "Frequently Asked Questions (FAQ) – WanderWith AI Trip Planner",
        description: "Comprehensive FAQ guide for WanderWith. Learn how our AI trip planner generates itineraries, group features, expense splitting, and agency tools.",
        url: "https://www.wanderwith.online/faq",
        siteName: "WanderWith",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Frequently Asked Questions (FAQ) – WanderWith AI Trip Planner",
        description: "Comprehensive FAQ guide for WanderWith. Learn how our AI trip planner works, group features, pricing, and more.",
    },
};

export const faqCategories: FAQCategory[] = [
    {
        title: "Getting Started & Platform",
        description: "Everything you need to know about setting up WanderWith and getting started.",
        questions: [
            {
                q: "What is WanderWith?",
                a: "WanderWith is an AI-powered collaborative trip planning platform founded in April 2026. It helps travelers generate tailored multi-day itineraries, invite friends to co-plan, vote on activities with interactive polls, split group budgets, chat in real time, and access trip details offline.",
            },
            {
                q: "Is WanderWith 100% free to use?",
                a: "Yes! WanderWith is completely free for all users. There are zero third-party ads, no paywalled feature limits, no premium subscription tiers, and no hidden fees for AI itinerary generation or group collaboration.",
            },
            {
                q: "What devices and platforms are supported?",
                a: "WanderWith is available natively on Android via the Google Play Store and accessible on desktop and mobile web browsers at www.wanderwith.online. Your account and trip data sync automatically across all devices.",
            },
            {
                q: "Do I need an account to use WanderWith?",
                a: "You can browse destinations and read travel guides without an account. However, creating a free account (via Google OAuth 2.0 or email) is required to generate AI itineraries, save trips, collaborate with friends, and access offline features.",
            },
            {
                q: "How do I download the WanderWith Android app?",
                a: "Visit the Google Play Store on your Android device, search for 'WanderWith', and tap Install. Alternatively, click the 'Download App' links on our website at www.wanderwith.online.",
            },
        ],
    },
    {
        title: "AI Trip Planner & Co-Pilot",
        description: "How our artificial intelligence generates and adapts custom travel itineraries.",
        questions: [
            {
                q: "How does the AI itinerary generator work?",
                a: "WanderWith's AI evaluates your target destination, travel dates, trip duration, travel style (e.g. Foodie, Adventure, Culture), budget tier, and group pace. It uses spatial clustering to group nearby attractions, calculates realistic transit time buffers, and suggests top-rated local spots.",
            },
            {
                q: "Can I customize the AI-generated itinerary?",
                a: "Yes, completely! The AI itinerary is a flexible starting point. You and your trip members can add custom places, reorder days, adjust timings, swap out activities, or delete suggestions with 1-tap controls.",
            },
            {
                q: "What is the In-Trip AI Co-Pilot?",
                a: "The AI Co-Pilot is an interactive, conversational assistant built right into your trip workspace. During your vacation, you can ask it real-time questions like 'Suggest a quiet cafe within a 10-minute walk' or 'It's raining in Goa today, what indoor museum alternatives should we do?'",
            },
            {
                q: "Is my private trip data used to train public AI models?",
                a: "No. WanderWith maintains a strict privacy policy. Your private itinerary prompts, member chat logs, and uploaded photos are processed anonymously and are never used to train public machine learning models.",
            },
            {
                q: "Does the AI support multi-city and international itineraries?",
                a: "Yes. WanderWith AI supports multi-city routes worldwide (e.g., Bangkok-Phuket-Krabi, or Delhi-Manali-Leh). It calculates inter-city transit options, currency conversions, and location-specific day schedules.",
            },
        ],
    },
    {
        title: "Group Collaboration & Voting",
        description: "Tools for planning trips with friends without chaotic WhatsApp group chats.",
        questions: [
            {
                q: "How do I invite friends to join my trip?",
                a: "Open your trip in WanderWith, tap 'Invite Friends', and share the 1-tap join link via WhatsApp, SMS, or email. Invited friends can join your trip instantly without tedious signup hurdles.",
            },
            {
                q: "Can everyone in the group edit the itinerary?",
                a: "Yes. By default, all invited group members have collaborative editing permissions. Everyone can add places, suggest activities, vote in polls, and upload photos. The trip creator can adjust member permissions if needed.",
            },
            {
                q: "How do interactive group polls work?",
                a: "Instead of circular WhatsApp debates, any member can launch a poll for hotel choices, travel dates, restaurant picks, or activity options. Members vote directly in the app, and winning choices can be added to the itinerary with a single tap.",
            },
            {
                q: "Is there a limit on how many friends can join a trip?",
                a: "No. WanderWith supports group sizes from 2 to 50+ members per trip workspace without performance lag.",
            },
            {
                q: "What is the Shared Photo Vault?",
                a: "Every trip workspace includes a dedicated, private media gallery where all members can upload, view, and download full-resolution vacation photos and videos.",
            },
        ],
    },
    {
        title: "Budgeting & Expense Splitting",
        description: "Fair expense tracking and debt simplification for group vacations.",
        questions: [
            {
                q: "How does group budget tracking work?",
                a: "You can set an overall trip budget and log expenses as they happen. WanderWith categorizes spending (accommodations, food, transport, activities) and displays real-time budget progress charts.",
            },
            {
                q: "How does WanderWith split expenses between friends?",
                a: "When logging an expense, you specify who paid and which members participated. You can split costs equally, by percentages, or by exact custom amounts. WanderWith automatically calculates individual balances.",
            },
            {
                q: "What is net debt simplification?",
                a: "Instead of requiring 12 confusing back-and-forth bank transfers among friends, WanderWith runs an algorithm that calculates the absolute fewest payments required to clear all balances cleanly.",
            },
            {
                q: "Does WanderWith support multiple currencies?",
                a: "Yes. You can log expenses in any global currency (e.g. INR, USD, EUR, THB, IDR). WanderWith auto-converts costs so the group always sees a unified budget summary.",
            },
        ],
    },
    {
        title: "Privacy, Security & Offline Access",
        description: "Our data protection standards, offline storage, and zero-ad guarantee.",
        questions: [
            {
                q: "Does WanderWith show third-party ads or sell user data?",
                a: "No. WanderWith operates with a strict Zero-Ad & No-Tracking guarantee. We do not load third-party ad SDKs, sell user location data to data brokers, or track browsing across other apps.",
            },
            {
                q: "Does WanderWith work when traveling offline without internet?",
                a: "Yes! WanderWith automatically caches your active trip itineraries, day schedules, checklist items, and emergency contacts locally on your device. You can view your full itinerary anywhere in the world without a cellular signal.",
            },
            {
                q: "How is my data secured?",
                a: "Data in transit is encrypted using TLS 1.3 protocol, and database records are encrypted at rest using AES-256 encryption. Database access is protected by strict Row-Level Security (RLS).",
            },
            {
                q: "How do I permanently delete my account and data?",
                a: "You can delete your account and purge all associated personal data at any time directly through the app settings (Settings > Account > Danger Zone) or by emailing wanderwithplan@gmail.com.",
            },
        ],
    },
    {
        title: "Travel Agencies & Packages",
        description: "Features for tour operators, travel agents, and commercial trip leaders.",
        questions: [
            {
                q: "Can travel agencies use WanderWith?",
                a: "Yes! WanderWith includes a dedicated Agency Hub where travel agencies and tour operators can build branded travel packages, manage client departure rosters, broadcast push updates, and deliver modern mobile itineraries.",
            },
            {
                q: "How do travel agencies publish packages for public discovery?",
                a: "Agencies can create verified travel packages and publish them to WanderWith's global Explore Directory, exposing their itineraries to active travelers searching for curated group expeditions.",
            },
            {
                q: "Is the Agency Hub free for travel operators?",
                a: "Yes, the Agency Hub is currently available at no cost to verified travel agencies and independent tour leaders.",
            },
        ],
    },
];

const allFaqs = faqCategories.flatMap((c) => c.questions);

export default function Page() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "FAQPage",
                mainEntity: allFaqs.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wanderwith.online" },
                    { "@type": "ListItem", position: 2, name: "FAQ", item: "https://www.wanderwith.online/faq" },
                ],
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <FAQClient categories={faqCategories} />
        </>
    );
}
