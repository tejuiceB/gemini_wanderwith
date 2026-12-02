# WanderWith prototype

WanderWith is a local-first travel-business operations prototype and group travel planner built for a hackathon demo. It opens directly into the app—no sign-in, database, or external backend is required.

## Run locally

```powershell
npm ci
npm run dev
```

Open `http://localhost:3000`. The agency workspace includes a command dashboard, CRM inbox, group rosters and pickup coordination, booking/vendor tracking, and an approval and audit hub. Mochi can interpret voice or typed commands into proposed actions; review and edit them before adding them to the approval queue. The original traveller trip planner remains available under Personal trip planner: create a trip with dates, group size, budget, pace, interests, and notes, then save an itinerary, check off stops, add ideas, log expenses, or run a demo group vote.

Trips and agency demo records are stored in browser local storage on the current device. They do not sync between people or devices. Approval simulates updates to those local records only; no messages, bookings, payments, vendor requests, or broadcasts are sent.

## Optional Gemini

For Gemini-generated itineraries, chat replies, and agency command interpretation, set `GEMINI_API_KEY` in the server environment. Keep it server-side—never use a `NEXT_PUBLIC_` prefix or commit the key. Restart the dev server after changing the environment.

If the key is missing, invalid, or Gemini is unreachable, Mochi switches to a clearly labeled local response based on the user's actual input and sample workspace records. Browser-based speech recognition is used where supported; Gemini Live audio is not connected. The app does not claim that suggested prices, hours, weather, availability, or vendor status are live or verified.

Copy `.env.example` only as a reference; do not commit secrets. The prototype's main trip flows do not use the former AWS API or Cognito configuration.

## Validation

```powershell
npm run lint
npm run build
```
