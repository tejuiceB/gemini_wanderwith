// Shared FAQ data for the home page. Kept in a non-client module so both
// the client <HomeFAQ> component and the server page (for JSON-LD) import
// the real array — importing a value from a "use client" file would yield
// a client-reference proxy, not the data.

export interface HomeFaq {
    q: string;
    a: string;
    category: string;
}

export const faqs: HomeFaq[] = [
    {
        q: "What is WanderWith and how does it work?",
        a: "WanderWith is a free, privacy-first AI travel planner and group collaboration platform founded in April 2026. It combines artificial intelligence with real-time group editing, allowing you to generate multi-day itineraries, vote on destinations, split expenses fairly, chat in real-time, and store all trip bookings in one unified offline-ready hub.",
        category: "General",
    },
    {
        q: "Is WanderWith truly 100% free to use?",
        a: "Yes! WanderWith is completely free to download and use on Android and the web. There are zero third-party ads, no paywalled itinerary limits, no subscription fees, and no hidden charges for AI generation or group collaboration features.",
        category: "Pricing",
    },
    {
        q: "How intelligent is the AI trip itinerary generator?",
        a: "WanderWith's AI evaluates your target destination, trip duration, travel style (e.g. Foodie, Adventure, Culture), budget tier, and group pace to construct an optimized day-by-day itinerary. It clusters nearby places to eliminate transit fatigue, calculates realistic timing buffers, and provides local hidden gems.",
        category: "AI Planner",
    },
    {
        q: "How does group trip collaboration and invitation work?",
        a: "Creating a group trip takes seconds. Once initiated, you can invite friends via a shareable 1-tap link or QR code. Every member can suggest places, vote on activities using interactive polls, upload photos to the shared gallery, and track expenses in real-time.",
        category: "Collaboration",
    },
    {
        q: "How does WanderWith handle group budget tracking and expense splitting?",
        a: "WanderWith includes a built-in multi-currency expense ledger. Group members can log shared costs (villas, fuel, meals), assign custom split percentages or exact amounts, attach receipt photos, and run a debt-simplification algorithm that minimizes the number of net transfers needed to settle up.",
        category: "Expenses",
    },
    {
        q: "Does WanderWith work offline without an active internet connection?",
        a: "Yes. WanderWith automatically caches your active trip itineraries, day schedules, accommodation vouchers, checklist items, and emergency contacts locally on your device. You can view your full itinerary anywhere in the world without cellular data or Wi-Fi.",
        category: "Offline",
    },
    {
        q: "How does WanderWith protect my personal privacy and trip data?",
        a: "We are privacy-first by design: zero third-party ad tracking, zero data brokerage, and zero location selling. Database access is governed by strict Row-Level Security (RLS), meaning your private itineraries, chat logs, and uploaded photos are accessible only to you and your invited members.",
        category: "Privacy",
    },
    {
        q: "How does WanderWith compare to Wanderlog, TripIt, or Splitwise?",
        a: "Instead of forcing you to use three different apps (Wanderlog for itineraries, Splitwise for expenses, and WhatsApp for chat), WanderWith combines AI itinerary creation, real-time group chat, expense splitting, democratic polls, and agency tools into one unified, ad-free mobile platform.",
        category: "Comparison",
    },
    {
        q: "Can travel agencies and tour operators use WanderWith?",
        a: "Yes! WanderWith includes a dedicated Agency Hub where tour operators and travel agencies can build branded travel packages, broadcast push updates to clients, manage departure rosters, and publish public itineraries to our global discovery feed.",
        category: "Agencies",
    },
    {
        q: "Can I customize an AI-generated itinerary after creation?",
        a: "Absolutely. The AI itinerary is 100% editable. You and your friends can add new stops, reorder activities, adjust timings, swap out recommendations, or ask the in-app AI co-pilot for real-time weather and rain alternatives during the trip.",
        category: "AI Planner",
    },
    {
        q: "What devices and platforms support WanderWith?",
        a: "WanderWith is available natively on Android via the Google Play Store and accessible on any desktop or mobile browser at www.wanderwith.online. All changes sync seamlessly across all connected devices.",
        category: "Platforms",
    },
    {
        q: "How do group voting polls work?",
        a: "Instead of circular WhatsApp debates, any member can launch an interactive poll for hotels, dates, restaurants, or activity choices. Members vote directly in the app, and winning choices can be added to the itinerary with a single tap.",
        category: "Collaboration",
    },
    {
        q: "Can I store flight, hotel, and activity bookings in WanderWith?",
        a: "Yes. WanderWith includes a dedicated Saved Links & Attachments hub where you can store hotel booking links, flight confirmation references, digital ticket vouchers, and reference URLs accessible by the entire group.",
        category: "Bookings",
    },
    {
        q: "Does WanderWith support multi-city international road trips?",
        a: "Yes. WanderWith seamlessly handles multi-city routes across international borders (e.g. Thailand to Vietnam, or Delhi to Leh-Ladakh). It calculates transit routes, multi-currency conversions, and city-by-city day schedules.",
        category: "General",
    },
];
