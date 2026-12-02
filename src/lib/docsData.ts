export interface DocSection {
    id: string;
    title: string;
    items: DocItem[];
}

export interface DocItem {
    id: string;
    title: string;
    content: string;
}

export const docSections: DocSection[] = [
    {
        id: "getting-started",
        title: "Getting Started",
        items: [
            {
                id: "overview",
                title: "App Overview & Philosophy",
                content: `
                    <p>WanderWith is a free, full-featured social travel planning and group coordination platform. Founded in April 2026 in India, WanderWith was engineered to eliminate the fragmentation of group travel - where planning typically gets lost between scattered WhatsApp chats, messy spreadsheets, split billing calculators, and forgotten cloud photo folders.</p>
                    
                    <div class="doc-tip">
                        <strong>100% Free - Zero Ads & Privacy-First</strong>
                        <p>WanderWith is completely free. There are zero advertisement banners, no third-party tracking brokers, and no paywalled features. Every tool documented in this guide is available to all users without restrictions.</p>
                    </div>

                    <h3>What Makes WanderWith Different</h3>
                    <ul>
                        <li><strong>Generative AI Co-Pilot:</strong> Creates customized day-by-day itineraries with optimal transit routes, realistic pacing, and local budget estimation in under 10 seconds.</li>
                        <li><strong>Unified Group Workspace:</strong> Brings trip itineraries, real-time messaging, voting polls, expense splitting, and full-resolution photo albums into a single dashboard.</li>
                        <li><strong>100% Offline-First:</strong> Automatically caches your complete itinerary, place profiles, packing checklists, and emergency numbers locally so you stay organized on flights and remote trails.</li>
                        <li><strong>Debt Minimization:</strong> Automatically computes the fewest possible settlement transfers so settling group expenses is fast and dispute-free.</li>
                    </ul>
                `,
            },
            {
                id: "installation-auth",
                title: "Installation & Account Setup",
                content: `
                    <p>WanderWith is available on Android via Google Play Store and as a modern responsive web application at <a href="https://www.wanderwith.online" target="_blank" rel="noopener noreferrer">wanderwith.online</a>.</p>

                    <h3>Step-by-Step Onboarding</h3>
                    <ol>
                        <li><strong>Download & Launch:</strong> Open WanderWith on your Android device or browser.</li>
                        <li><strong>Choose Sign-In Method:</strong>
                            <ul>
                                <li><strong>Continue with Google (Recommended):</strong> Instant 1-tap onboarding via OAuth 2.0. Automatically imports your display name and profile picture.</li>
                                <li><strong>Email & Password:</strong> Enter your email and a strong password. A confirmation verification is sent to verify your identity.</li>
                            </ul>
                        </li>
                        <li><strong>Claim Your Username:</strong> Choose a unique handle (e.g., <code>@wander_priya</code>) so friends can tag and invite you to trips effortlessly.</li>
                    </ol>

                    <div class="doc-note">
                        <strong>Security & Row-Level Protection</strong>
                        <p>Your account is protected by Amazon Cognito authentication and authorization checks in the WanderWith AWS API. Passwords, private trips, and messages are not exposed to unauthorized users.</p>
                    </div>
                `,
            },
            {
                id: "profile-mood",
                title: "Profile, Vibe & Badges",
                content: `
                    <p>Your profile acts as your global traveler passport across all WanderWith trips and public expeditions.</p>

                    <h3>Personalizing Your Profile</h3>
                    <ul>
                        <li><strong>Bio & Home Base:</strong> Share your travel bio, visited countries, and home city.</li>
                        <li><strong>Active Travel Mood:</strong> Select your current travel vibe from the profile selector (<em>Adventure, Chill & Relaxed, Cultural Explorer, Nightlife & Party, Foodie, Backpacker</em>). WanderWith's AI takes your active travel mood into account when suggesting activities for your upcoming trips.</li>
                    </ul>

                    <h3>Travel Achievements & Badges</h3>
                    <p>As you plan trips and explore new destinations, you unlock achievements in your profile:</p>
                    <ul>
                        <li><strong>First Expedition:</strong> Create and complete your first WanderWith itinerary.</li>
                        <li><strong>Globe Trotter:</strong> Add 5+ domestic or international destinations.</li>
                        <li><strong>Master Organizer:</strong> Lead a group trip with 5+ members and settle all expenses.</li>
                        <li><strong>Social Pioneer:</strong> Participate in polls and share vacation photos in group galleries.</li>
                    </ul>
                `,
            },
            {
                id: "app-navigation",
                title: "Interface & Navigation",
                content: `
                    <p>WanderWith features a clean Apple-style interface with fluid gestures and instant visual feedback.</p>

                    <h3>Bottom Navigation Bar</h3>
                    <ul>
                        <li><strong>Home (Trips):</strong> Displays your active countdown card, ongoing trips, upcoming departures, and archived memories. Tap the floating <strong>+</strong> button here to start a new trip.</li>
                        <li><strong>Explore:</strong> Discover public trips, agency packages, curated destination guides, and community travel stories.</li>
                        <li><strong>Activity / Notifications:</strong> Real-time notifications for trip invites, chat @mentions, new poll votes, expense logs, and photo uploads.</li>
                        <li><strong>Profile & Settings:</strong> Manage your account, switch theme modes, update notification channels, and adjust privacy visibility.</li>
                    </ul>
                `,
            },
        ],
    },
    {
        id: "trip-planning",
        title: "AI & Trip Planning",
        items: [
            {
                id: "create-trip",
                title: "Creating a New Trip",
                content: `
                    <p>Creating a trip establishes a shared collaborative workspace for you and your travel companions.</p>

                    <h3>Step-by-Step Trip Initialization</h3>
                    <ol>
                        <li>Tap the floating <strong>+</strong> button on the Home screen.</li>
                        <li><strong>Destination:</strong> Enter your destination city, region, or country (e.g. <em>"Goa, India"</em> or <em>"Bali, Indonesia"</em>). Auto-complete suggests popular destinations with verified travel data.</li>
                        <li><strong>Dates:</strong> Select your departure and return dates on the interactive calendar. If your dates are tentative, you can adjust them later in trip settings.</li>
                        <li><strong>Budget Tier:</strong> Optionally specify an overall budget limit or choose a tier (<em>Budget, Moderate, Luxury</em>).</li>
                        <li><strong>Generation Mode:</strong>
                            <ul>
                                <li><strong>Plan with AI:</strong> The engine generates a complete day-by-day itinerary with activities, timings, and stops.</li>
                                <li><strong>Start Blank:</strong> Begin with an empty timeline and build your schedule manually.</li>
                            </ul>
                        </li>
                    </ol>

                    <div class="doc-tip">
                        <strong>Pro-Tip: Preset Templates</strong>
                        <p>You can also choose from pre-built travel templates (e.g., <em>3-Day Goa Weekend, 5-Day Manali Adventure, 7-Day Rajasthan Heritage</em>) to kickstart your plan instantly.</p>
                    </div>
                `,
            },
            {
                id: "ai-itinerary-engine",
                title: "AI Itinerary Engine",
                content: `
                    <p>WanderWith's AI travel engine generates actionable, realistic itineraries in seconds by analyzing geographic proximity, daylight hours, local transit, and budget limits.</p>

                    <h3>What the AI Generates</h3>
                    <ul>
                        <li><strong>Geographic Clustering:</strong> Activities are automatically grouped by neighborhood or zone to prevent unnecessary backtracking and transit fatigue.</li>
                        <li><strong>Balanced Time Slots:</strong> Morning, afternoon, and evening slots with built-in rest buffers and meal breaks.</li>
                        <li><strong>Curated Dining:</strong> Top-rated local breakfast spots, scenic lunch cafes, and dinner venues matching your group's dietary preferences.</li>
                        <li><strong>Place Intelligence:</strong> Estimated ticket costs, optimal photography hours, dress codes, and local tips.</li>
                        <li><strong>Weather-Aware Packing Checklist:</strong> Automatic packing recommendations based on your destination's seasonal climate during your travel dates.</li>
                    </ul>

                    <h3>Editing & Customizing Your Plan</h3>
                    <p>Every element generated by AI is 100% editable. Drag and drop to reorder stops, change timings, swap activities, or delete items with a single swipe.</p>
                `,
            },
            {
                id: "ai-guide-assistant",
                title: "In-Trip AI Guide & Co-Pilot",
                content: `
                    <p>Every trip comes with a dedicated 24/7 AI Guide assistant accessible from the trip dashboard. The assistant understands your itinerary, destination weather, and budget in real time.</p>

                    <h3>Conversational Capabilities</h3>
                    <ul>
                        <li><strong>Local Recommendations:</strong> <em>"Find the best vegetarian cafe within 10 minutes of our current stop."</em></li>
                        <li><strong>Transit & Route Advice:</strong> <em>"What's the easiest way to travel from North Goa to Dudhsagar Falls?"</em></li>
                        <li><strong>Emergency & Language Support:</strong> <em>"How do I say 'please don't add spicy chili' in Thai?"</em></li>
                        <li><strong>Plan Modifications:</strong> <em>"It's raining today in Manali. What indoor activities can we swap into Day 2?"</em></li>
                    </ul>

                    <div class="doc-tip">
                        <strong>Memory Control</strong>
                        <p>You can clear your AI guide's conversational memory at any time by tapping the settings menu inside the AI Guide screen.</p>
                    </div>
                `,
            },
            {
                id: "places-maps",
                title: "Adding Custom Places & Maps",
                content: `
                    <p>Easily enrich your itinerary with custom stops, secret viewpoints, or reservations found on travel blogs or social media.</p>

                    <h3>How to Add a Place</h3>
                    <ol>
                        <li>Navigate to the <strong>Plan</strong> tab in your trip dashboard.</li>
                        <li>Select the specific day and tap <strong>+ Add Activity</strong>.</li>
                        <li>Search for any landmark, hotel, cafe, or address.</li>
                        <li>WanderWith automatically pulls high-res cover photos, address details, geo-coordinates, and phone numbers.</li>
                        <li>Set the activity time, attach booking links, and add custom notes for your group.</li>
                    </ol>

                    <h3>Integrated Map View</h3>
                    <p>Toggle the interactive map view on your plan to visualize all stops plotted on Google Maps with optimal driving/walking routes connecting them.</p>
                `,
            },
        ],
    },
    {
        id: "trip-dashboard",
        title: "The Trip Dashboard (7 Tabs)",
        items: [
            {
                id: "overview-tab",
                title: "Tab 1: Overview & Travel SOS",
                content: `
                    <p>The <strong>Overview Tab</strong> is the control center for your trip, providing an instant summary of everything your group needs at a glance.</p>

                    <h3>Overview Modules</h3>
                    <ul>
                        <li><strong>Departure Countdown:</strong> Live countdown timer showing days, hours, and minutes until departure.</li>
                        <li><strong>Live Weather Forecast:</strong> 5-day temperature and condition forecast for your destination so you pack appropriately.</li>
                        <li><strong>Interactive Packing Checklist:</strong> Category-based checklist (<em>Documents, Clothes, Toiletries, Electronics, First Aid</em>). Check items off or tap <strong>Generate with AI</strong> to build a personalized list.</li>
                        <li><strong>International Travel Info:</strong> For international destinations, view visa requirements, power plug types, currency exchange rates, local time zones, and tipping etiquette.</li>
                        <li><strong>Emergency SOS Directory:</strong> 1-tap calling for Police, Ambulance, Fire, and Tourist Helpline tailored to your trip destination.</li>
                        <li><strong>Trip Export:</strong> Export your full trip itinerary as a shareable summary or sync dates with your system calendar.</li>
                    </ul>
                `,
            },
            {
                id: "plan-tab",
                title: "Tab 2: Plan & Day Timelines",
                content: `
                    <p>The <strong>Plan Tab</strong> contains your day-by-day itinerary with an interactive timeline view.</p>

                    <h3>Features</h3>
                    <ul>
                        <li><strong>Day Selector:</strong> Switch seamlessly between Day 1, Day 2, Day 3, etc.</li>
                        <li><strong>Activity Cards:</strong> Displays activity title, time, location, cost estimate, and thumbnail photo.</li>
                        <li><strong>Drag-to-Reorder:</strong> Long-press and drag any activity card to rearrange the sequence.</li>
                        <li><strong>Direct Navigation:</strong> Tap the map icon on any place card to launch turn-by-turn directions in Google Maps or Apple Maps.</li>
                    </ul>
                `,
            },
            {
                id: "chat-tab",
                title: "Tab 3: In-Trip Group Chat",
                content: `
                    <p>Keep all trip-related messaging inside the trip so crucial information never gets lost in personal WhatsApp threads.</p>

                    <h3>Chat Tools</h3>
                    <ul>
                        <li><strong>Dedicated Feed:</strong> Real-time messaging synced with all invited members.</li>
                        <li><strong>Rich Media Sharing:</strong> Share photos, voice notes, and location pins directly in chat.</li>
                        <li><strong>@Mentions & Reactions:</strong> Tag specific members to request quick decisions and react with emojis.</li>
                        <li><strong>Pinned Announcements:</strong> Pin vital messages (e.g. hotel room numbers or driver contacts) to the top of the chat for permanent 1-tap access.</li>
                    </ul>
                `,
            },
            {
                id: "budget-tab",
                title: "Tab 4: Budget & Split Expenses",
                content: `
                    <p>WanderWith eliminates post-trip financial disputes with a multi-currency expense tracker and automated debt-minimization settlement engine.</p>

                    <h3>Logging an Expense</h3>
                    <ol>
                        <li>Go to the <strong>Expenses</strong> tab and tap <strong>+ Add Expense</strong>.</li>
                        <li>Enter the amount, title (e.g. <em>"Seafood Dinner at Fisherman's Wharf"</em>), and category (<em>Food, Stay, Travel, Activities, Fuel, Other</em>).</li>
                        <li>Select <strong>Paid By</strong> (who fronted the bill).</li>
                        <li>Select <strong>Split With</strong> (split equally among all members, or select a specific subset).</li>
                    </ol>

                    <h3>Settlement & Debt Simplification</h3>
                    <p>WanderWith runs a debt-minimization algorithm that computes the absolute fewest payments required to clear all balances (e.g. <em>"Ankit pays Priya ₹1,200"</em> instead of 5 separate back-and-forth transfers). Tap <strong>Settle Up</strong> to record completed UPI or cash payments.</p>
                `,
            },
            {
                id: "polls-tab",
                title: "Tab 5: Polls & Group Voting",
                content: `
                    <p>Make democratic decisions in seconds without 50-message debates.</p>

                    <h3>Creating & Managing Polls</h3>
                    <ul>
                        <li><strong>Create a Poll:</strong> Add a question and candidate options (e.g. <em>"Which day should we do scuba diving?"</em>).</li>
                        <li><strong>Voting Rules:</strong> Enable single-choice or multi-choice voting.</li>
                        <li><strong>Deadlines:</strong> Set an optional countdown timer to enforce prompt decision-making.</li>
                        <li><strong>Live Results:</strong> See who voted for which option in real time with animated percentage bars.</li>
                    </ul>
                `,
            },
            {
                id: "gallery-tab",
                title: "Tab 6: Shared Photo Vault",
                content: `
                    <p>A centralized photo vault where all group members can upload vacation memories directly from their camera rolls.</p>

                    <h3>Gallery Highlights</h3>
                    <ul>
                        <li><strong>Full-Resolution Preservation:</strong> Uploads maintain crisp original quality without aggressive compression.</li>
                        <li><strong>Chronological Day Grouping:</strong> Photos are automatically sorted by day and time taken.</li>
                        <li><strong>Batch Downloads:</strong> Download the entire group album or selected favorites in 1 tap to your phone gallery.</li>
                    </ul>
                `,
            },
            {
                id: "links-tab",
                title: "Tab 7: Saved Links & Bookings",
                content: `
                    <p>Keep all travel vouchers, flight confirmations, Airbnb links, and restaurant reservations organized in one shared vault.</p>

                    <h3>Saving Links</h3>
                    <ul>
                        <li>Paste any URL (hotel booking, flight confirmation, event ticket, travel blog).</li>
                        <li>WanderWith automatically retrieves the web page title, thumbnail, and favicon.</li>
                        <li>Assign links to specific itinerary days or keep them as general trip documents for all members to access.</li>
                    </ul>
                `,
            },
        ],
    },
    {
        id: "collaboration-social",
        title: "Collaboration & Social Features",
        items: [
            {
                id: "invite-system",
                title: "Inviting Friends & Permissions",
                content: `
                    <p>Bringing friends into your trip is frictionless with multiple invitation channels.</p>

                    <h3>Invitation Methods</h3>
                    <ul>
                        <li><strong>Shareable Link:</strong> Generate a dynamic link to send via WhatsApp, Telegram, iMessage, or SMS. Clicking the link opens the app directly to the trip.</li>
                        <li><strong>In-App QR Code:</strong> Display a dynamic QR code for friends nearby to scan using the WanderWith camera scanner.</li>
                        <li><strong>Direct Username Search:</strong> Search by <code>@username</code> to send an instant in-app trip invite.</li>
                    </ul>

                    <h3>Member Roles</h3>
                    <ul>
                        <li><strong>Trip Organizer (Admin):</strong> Full editing rights. Can modify trip dates, add/remove members, manage permissions, or delete the trip.</li>
                        <li><strong>Trip Member:</strong> Collaborative rights. Can add activities, log split expenses, chat, vote in polls, and upload photos.</li>
                    </ul>
                `,
            },
            {
                id: "explore-public-trips",
                title: "Explore Feed & Travel Stories",
                content: `
                    <p>Discover inspiration and connect with the global traveler community on the <strong>Explore</strong> tab.</p>

                    <h3>Features</h3>
                    <ul>
                        <li><strong>Travel Stories:</strong> Browse photo and itinerary stories shared by fellow travelers with geo-tagged destinations.</li>
                        <li><strong>Public Trip Packages:</strong> View verified travel agency tours and public group expeditions that you can join.</li>
                        <li><strong>Clone Itineraries:</strong> Found a trip plan you love? Tap <strong>Clone Itinerary</strong> to duplicate the entire day-by-day plan into your own account to customize for your upcoming vacation.</li>
                    </ul>
                `,
            },
            {
                id: "agency-hub",
                title: "Travel Agency Hub & Tour Operators",
                content: `
                    <p>WanderWith provides a dedicated suite of tools designed specifically for travel agencies, tour coordinators, and community trip leaders.</p>

                    <h3>Agency Tooling</h3>
                    <ul>
                        <li><strong>Branded Trip Packages:</strong> Build verified multi-day packages complete with pricing, inclusions/exclusions, departure dates, and detailed day schedules.</li>
                        <li><strong>Public Directory Publishing:</strong> Publish tours to the WanderWith Explore directory for prospective travelers to discover.</li>
                        <li><strong>Interactive Client Links:</strong> Replace outdated PDF itineraries with modern interactive mobile links that update in real time.</li>
                        <li><strong>Broadcast Updates:</strong> Send push announcements, meeting point updates, and schedule changes directly to all registered clients.</li>
                    </ul>
                `,
            },
        ],
    },
    {
        id: "settings-security",
        title: "Settings, Privacy & Offline Sync",
        items: [
            {
                id: "preferences-appearance",
                title: "Preferences & Theme Modes",
                content: `
                    <p>Customize your WanderWith experience from the Settings screen (<em>Profile > Settings</em>).</p>

                    <h3>Appearance Options</h3>
                    <ul>
                        <li><strong>Light Mode:</strong> Crisp, high-contrast daylight aesthetic.</li>
                        <li><strong>Dark Mode:</strong> Deep slate-950 dark interface optimized for OLED screens and nighttime battery savings.</li>
                        <li><strong>System Default:</strong> Automatically matches your device operating system theme.</li>
                    </ul>

                    <h3>Notification Preferences</h3>
                    <p>Granular controls for push and email alerts: toggle trip invites, chat messages, expense updates, poll reminders, and announcement alerts individually.</p>
                `,
            },
            {
                id: "privacy-safety",
                title: "Privacy Settings & Blocked Accounts",
                content: `
                    <p>WanderWith is built with strict user safety and data privacy controls.</p>

                    <h3>Privacy Controls</h3>
                    <ul>
                        <li><strong>Private by Default:</strong> All personal trips are private and accessible strictly to invited members.</li>
                        <li><strong>Story & Profile Visibility:</strong> Control who can view your travel stories, visited badges, and travel mood.</li>
                        <li><strong>Blocked & Restricted Accounts:</strong> Manage blocked users from <em>Settings > Privacy & Safety > Blocked Users</em>. Blocked users cannot message you, view your profile, or join your trips.</li>
                    </ul>
                `,
            },
            {
                id: "danger-zone",
                title: "Account Deletion & Data Rights",
                content: `
                    <p>You have complete ownership over your data and account life cycle.</p>

                    <h3>Account Management & Danger Zone</h3>
                    <ul>
                        <li><strong>Change Email & Password:</strong> Update your credentials securely with re-authentication confirmation.</li>
                        <li><strong>Log Out:</strong> Sign out of the active device session.</li>
                        <li><strong>Delete Account:</strong> Permanently erase your profile, personal trips, uploaded photos, and message history with an irreversible database purge (<em>Settings > Danger Zone > Delete Account</em>).</li>
                    </ul>
                `,
            },
            {
                id: "offline-architecture",
                title: "100% Offline Caching & Background Sync",
                content: `
                    <p>Traveling frequently involves dead zones, mountain hikes, and long flights with zero internet. WanderWith is architected offline-first.</p>

                    <h3>How Offline Mode Works</h3>
                    <ul>
                        <li><strong>Local SQLite / Hive Storage:</strong> All your trips, day-by-day schedules, packing lists, expense records, and emergency SOS contacts are stored locally on your device hardware.</li>
                        <li><strong>Offline Edits:</strong> You can add expenses, check off packing items, or view notes without any network connection.</li>
                        <li><strong>Automated Background Sync:</strong> The instant your device reconnects to Wi-Fi or cellular network, WanderWith automatically pushes queued edits to the cloud and pulls updates made by your group members seamlessly.</li>
                    </ul>
                `,
            },
        ],
    },
];
