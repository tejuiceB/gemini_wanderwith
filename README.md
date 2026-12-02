# WanderWith

**AI-assisted group trip planning and travel-agency operations.** WanderWith is a hackathon prototype that brings traveler planning and agency workflows into one app. The core `/app` experience can be used without signing in or connecting a database.

## Video demos

Watch the product demo first, followed by the app walkthrough:

1. **Product demo**

   [![WanderWith product demo](https://img.youtube.com/vi/5Gx49KNcngY/hqdefault.jpg)](https://youtu.be/5Gx49KNcngY)

   [Watch the product demo on YouTube](https://youtu.be/5Gx49KNcngY)

2. **App demo**

   [![WanderWith app demo](https://img.youtube.com/vi/piiPWuHJO0w/hqdefault.jpg)](https://youtu.be/piiPWuHJO0w)

   [Watch the app demo on YouTube](https://youtu.be/piiPWuHJO0w)

## Product overview

WanderWith addresses two sides of group travel:

- **Travelers** can build a trip around their destination, dates, group size, budget, interests, pace, dietary needs, and notes.
- **Travel operators** can review enquiries, coordinate group trips, track booking and payment status, and prepare follow-up actions in one workspace.

The assistant, **Mochi**, turns typed or spoken requests into suggestions and proposed workflows. Gemini can power itinerary generation, trip chat, and agency command interpretation. When Gemini is not configured or cannot respond, the app provides a clearly labeled, input-based local fallback.

## Features

### Personal trip planner

- Generate a day-by-day plan from traveler preferences.
- Review the itinerary and save trips in the browser.
- Track activities and manage trip details, expenses, and group-vote demo data.
- Ask Mochi for trip-specific suggestions through chat.

### Agency operations workspace

- **Command dashboard:** see sample leads, groups, bookings, pending approvals, and recent activity.
- **CRM inbox:** review sample enquiries and stage follow-up actions.
- **Groups:** view rosters, pickup details, and proposed traveler broadcasts.
- **Bookings and vendors:** review sample booking and payment records and stage reminders.
- **Approval and audit hub:** review, approve, or reject staged actions and inspect the local audit history.

### Voice and action safeguards

- Use browser speech recognition where supported, or type the request. The voice UI offers English (India), Hindi, and English (US) recognition settings.
- Mochi can propose supported actions such as lead follow-ups, pickup updates, broadcasts, and payment reminders.
- Review proposed changes before adding them to the approval queue. Duplicate and unsupported actions are guarded against.
- Approval changes only the local demo records. It does **not** send real messages, make bookings, charge payments, or contact vendors.

## Data, privacy, and prototype limits

- Trip and agency demo records are saved in **browser local storage** on the current device and browser profile.
- Data does not sync to other people, devices, or browsers. Clearing this site's browser storage removes the local demo records.
- The agency dashboard uses sample records. Figures such as booking volume are illustrative.
- Suggested prices, venue hours, availability, weather, accessibility, and vendor status are not verified live facts.
- Voice capture relies on the browser's speech-recognition support. This prototype does not connect Gemini Live audio.
- The core hackathon workflow does not require an account or database. Other legacy routes in the codebase may have separate integrations and are not required for this demo.

## Technology

- Next.js App Router 16
- React 19 and TypeScript
- Tailwind CSS 4
- Gemini API through a server-side Next.js route
- Browser local storage for prototype data
- Browser speech recognition and speech synthesis where supported

## Run locally

### Requirements

- Node.js **20.9 or later**
- npm

### Install and start

From the project directory:

```powershell
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The home route redirects to `/app`.

To create a local environment file in PowerShell:

```powershell
Copy-Item .env.example .env.local
```

On macOS or Linux, use `cp .env.example .env.local`. Add your API key as described below, then restart the development server.

## Gemini configuration

The app uses the server-side `GEMINI_API_KEY` for Gemini-generated itineraries, trip chat, and agency command interpretation.

```dotenv
GEMINI_API_KEY=your_google_ai_studio_api_key
```

Set this in `.env.local` for local development or in the server environment for a deployment. **Never commit a real key or expose it with a `NEXT_PUBLIC_` prefix.**

If the key is missing, invalid, or Gemini is unavailable, the planner and Mochi use local fallback responses based on the user's input and sample workspace data. The interface identifies when a response is in demo/fallback mode.

An optional `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is used by existing map/budget integrations. Because `NEXT_PUBLIC_` variables are exposed to the browser, restrict this key by allowed websites and APIs in Google Cloud. It is not required for the core hackathon demo.

## Deployment

For a Vercel deployment:

1. Import the site repository into Vercel.
2. Add `GEMINI_API_KEY` to the required deployment environments in the project settings.
3. Deploy or redeploy so the server route can read the key.
4. Optionally add a restricted `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` if using the related map/budget integrations.

Do not put secrets in source code, `.env.example`, or client-side variables.

## Validation

```powershell
npm run lint
npm run build
```

The build may print a warning if Next.js cannot download its configured Google fonts in the current network environment; check the build exit code to determine whether the build itself succeeded.

## Project structure

```text
src/
  app/
    api/gemini/       Gemini itinerary, chat, and agent endpoint
    app/              Main app, trip planner, and agency workspace routes
  components/         Shared application UI
  hooks/              Client-side state hooks
  lib/
    demo.ts           Trip generation, local fallback, and trip storage
    operations-demo.ts Agency sample data, workflow rules, and local audit state
```

## License

No license is currently specified for this repository. Contact the project owners before reusing or redistributing the code.
