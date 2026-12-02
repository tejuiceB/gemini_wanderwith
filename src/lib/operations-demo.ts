export type LeadStatus = "Pending" | "Follow-up sent" | "Confirmed";
export type BookingStatus = "Confirmed" | "Pending vendor" | "Payment due";
export type OperationActionType = "follow_up" | "pickup_update" | "broadcast" | "payment_reminder";
export type OperationActionStatus = "pending" | "completed" | "rejected";

export interface DemoLead {
  id: string;
  name: string;
  destination: string;
  channel: "WhatsApp" | "Email" | "Call";
  status: LeadStatus;
  priority: "Hot" | "Warm" | "New";
  value: number;
  lastMessage: string;
  replyDraft: string;
}

export interface DemoGroupTrip {
  id: string;
  name: string;
  destination: string;
  departureDate: string;
  confirmedCount: number;
  pendingCount: number;
  participants?: string[];
  pickupTime: string;
  pickupLocation: string;
  itinerary: string[];
  status: "Upcoming" | "In progress";
  lastBroadcast?: string;
}

export interface DemoBooking {
  id: string;
  tripId: string;
  tripName: string;
  vendor: string;
  category: "Flight" | "Hotel" | "Cab";
  status: BookingStatus;
  amount: number;
  dueDate?: string;
  reference: string;
  lastReminder?: string;
}

export interface OperationAction {
  id: string;
  type: OperationActionType;
  title: string;
  description: string;
  status: OperationActionStatus;
  createdAt: string;
  destination?: string;
  tripId?: string;
  leadIds?: string[];
  bookingId?: string;
  pickupTime?: string;
  message?: string;
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: "Mochi" | "You" | "System";
  event: string;
  result: "info" | "success" | "warning";
}

export interface OperationsState {
  version: 1;
  leads: DemoLead[];
  trips: DemoGroupTrip[];
  bookings: DemoBooking[];
  actions: OperationAction[];
  audit: AuditEvent[];
}

export interface PlannedAction {
  type: OperationActionType;
  title: string;
  description: string;
  destination?: string;
  tripId?: string;
  leadIds?: string[];
  bookingId?: string;
  pickupTime?: string;
  message?: string;
}

export interface AgentPlan {
  summary: string;
  language: string;
  clarification?: string;
  actions: PlannedAction[];
  mode: "gemini" | "demo";
  note: string;
}

const STORAGE_KEY = "wanderwith-operations-demo-v1";

function makeId(): string {
  return crypto.randomUUID();
}

function dateOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function makeSeedState(): OperationsState {
  const trips: DemoGroupTrip[] = [
    {
      id: "group-manali",
      name: "Manali winter escape",
      destination: "Manali",
      departureDate: dateOffset(1),
      confirmedCount: 18,
      pendingCount: 2,
      participants: ["Aarav Mehta", "Neha Shah", "Kabir Rao", "Tara Nair", "Dev Patel"],
      pickupTime: "07:30",
      pickupLocation: "Agency office, Mall Road",
      itinerary: ["Arrival & welcome briefing", "Solang Valley day", "Old Manali & local market", "Checkout and return"],
      status: "Upcoming",
    },
    {
      id: "group-goa",
      name: "Goa long-weekend group",
      destination: "Goa",
      departureDate: dateOffset(5),
      confirmedCount: 12,
      pendingCount: 3,
      participants: ["Riya Kapoor", "Priya Sharma", "Meera Iyer", "Arjun Das"],
      pickupTime: "09:00",
      pickupLocation: "Dabolim Airport arrivals",
      itinerary: ["Airport pickup & check-in", "Old Goa heritage walk", "South Goa beach day"],
      status: "Upcoming",
    },
    {
      id: "group-jaipur",
      name: "Jaipur culture trail",
      destination: "Jaipur",
      departureDate: dateOffset(12),
      confirmedCount: 9,
      pendingCount: 1,
      participants: ["Anaya Sen", "Kunal Roy", "Mira Joshi"],
      pickupTime: "08:00",
      pickupLocation: "Jaipur Junction",
      itinerary: ["Pink City orientation", "Amber Fort & old bazaar", "Craft market and departure"],
      status: "Upcoming",
    },
  ];

  return {
    version: 1,
    leads: [
      {
        id: "lead-aarav",
        name: "Aarav Mehta",
        destination: "Goa",
        channel: "WhatsApp",
        status: "Pending",
        priority: "Hot",
        value: 42000,
        lastMessage: "Can you share a quote for a 4-person Goa trip?",
        replyDraft: "Hi Aarav! I’ve put together a Goa option for your group. Would you prefer a relaxed beach stay or a mix of beaches and local sightseeing?",
      },
      {
        id: "lead-priya",
        name: "Priya Sharma",
        destination: "Goa",
        channel: "Email",
        status: "Pending",
        priority: "Warm",
        value: 28500,
        lastMessage: "Checking if you have availability for next weekend.",
        replyDraft: "Hi Priya, thanks for checking in. We’re confirming the latest availability for your Goa dates and will share the options shortly.",
      },
      {
        id: "lead-riya",
        name: "Riya Kapoor",
        destination: "Goa",
        channel: "WhatsApp",
        status: "Confirmed",
        priority: "Hot",
        value: 36000,
        lastMessage: "Paid the advance. Please confirm the pickup details.",
        replyDraft: "Hi Riya, your advance is noted. We’ll send the confirmed pickup details before departure.",
      },
      {
        id: "lead-kabir",
        name: "Kabir Rao",
        destination: "Manali",
        channel: "Call",
        status: "Pending",
        priority: "New",
        value: 31500,
        lastMessage: "Asked about snow activities and a family room.",
        replyDraft: "Hi Kabir, we can help with a family-friendly Manali plan. I’ll share activity and room options after checking availability.",
      },
      {
        id: "lead-meera",
        name: "Meera Iyer",
        destination: "Jaipur",
        channel: "Email",
        status: "Follow-up sent",
        priority: "Warm",
        value: 19500,
        lastMessage: "Requested a heritage-focused itinerary.",
        replyDraft: "Hi Meera, sharing a heritage-focused Jaipur outline. Let me know if you’d like us to hold these dates while you review.",
      },
    ],
    trips,
    bookings: [
      {
        id: "booking-flight",
        tripId: "group-manali",
        tripName: "Manali winter escape",
        vendor: "Himalayan Air",
        category: "Flight",
        status: "Confirmed",
        amount: 126000,
        reference: "HA-2048",
      },
      {
        id: "booking-hotel",
        tripId: "group-manali",
        tripName: "Manali winter escape",
        vendor: "Pine & Peak Retreat",
        category: "Hotel",
        status: "Confirmed",
        amount: 94500,
        reference: "PP-7712",
      },
      {
        id: "booking-cab",
        tripId: "group-manali",
        tripName: "Manali winter escape",
        vendor: "NorthLine Cabs",
        category: "Cab",
        status: "Pending vendor",
        amount: 18500,
        dueDate: dateOffset(0),
        reference: "NL-3901",
      },
      {
        id: "booking-goa-hotel",
        tripId: "group-goa",
        tripName: "Goa long-weekend group",
        vendor: "Seabreeze Residency",
        category: "Hotel",
        status: "Payment due",
        amount: 38000,
        dueDate: dateOffset(1),
        reference: "SR-1055",
      },
    ],
    actions: [
      {
        id: "approval-goa-follow-up",
        type: "follow_up",
        title: "Review 2 pending Goa follow-up drafts",
        description: "AI drafts are ready for Aarav and Priya. Confirmed customers are excluded.",
        status: "pending",
        createdAt: new Date().toISOString(),
        destination: "Goa",
        leadIds: ["lead-aarav", "lead-priya"],
        message: "Hi! Following up on your Goa enquiry. Can I share the latest options for your trip?",
      },
      {
        id: "approval-manali-pickup",
        type: "pickup_update",
        title: "Update Manali pickup to 6:00 AM",
        description: "Change the trip schedule at Agency office, Mall Road. Review before applying.",
        status: "pending",
        createdAt: new Date().toISOString(),
        destination: "Manali",
        tripId: "group-manali",
        pickupTime: "06:00",
      },
    ],
    audit: [{
      id: "audit-welcome",
      at: new Date().toISOString(),
      actor: "System",
      event: "Local demo workspace ready with two illustrative actions awaiting human approval. No messages or bookings have been sent.",
      result: "info",
    }],
  };
}

export function getOperationsState(): OperationsState {
  if (typeof window === "undefined") return makeSeedState();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = makeSeedState();
    saveOperationsState(seeded);
    return seeded;
  }

  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || (parsed as Partial<OperationsState>).version !== 1) {
    throw new Error("Saved operations demo data is unreadable. Clear this browser's WanderWith operations demo data to continue.");
  }
  const state = parsed as OperationsState;
  if (!Array.isArray(state.leads) || !Array.isArray(state.trips) || !Array.isArray(state.bookings) || !Array.isArray(state.actions) || !Array.isArray(state.audit)) {
    throw new Error("Saved operations demo data is incomplete. Clear this browser's WanderWith operations demo data to continue.");
  }
  return state;
}

export function saveOperationsState(state: OperationsState): void {
  if (typeof window === "undefined") throw new Error("Operations data can only be saved in a browser.");
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function addAudit(state: OperationsState, actor: AuditEvent["actor"], event: string, result: AuditEvent["result"] = "info"): void {
  state.audit.unshift({ id: makeId(), at: new Date().toISOString(), actor, event, result });
  state.audit = state.audit.slice(0, 80);
}

export function createLocalAgentPlan(command: string, state: OperationsState): AgentPlan {
  const normalized = command.toLowerCase();
  const actions: PlannedAction[] = [];
  let clarification: string | undefined;

  const clauses = command.split(/[,;.!?\n]|\b(?:and|then|also|aur|phir)\b/i).map((clause) => clause.trim()).filter(Boolean);
  const followUpIntent = /(follow.?up|enquir|lead|bhej|remind|message|reply|contact)/i;
  const pickupIntent = /(pickup|pick up|departure|utha|samay|time|baje|am\b|pm\b)/i;
  const asksFollowUp = followUpIntent.test(normalized);
  const mentionedTrips = state.trips.filter((trip) => normalized.includes(trip.destination.toLowerCase()));
  const followUpTrip = state.trips.find((trip) => clauses.some((clause) =>
    clause.toLowerCase().includes(trip.destination.toLowerCase()) && followUpIntent.test(clause),
  )) || (mentionedTrips.length === 1 && asksFollowUp ? mentionedTrips[0] : undefined);
  const asksPickup = pickupIntent.test(normalized);
  const pickupTrip = state.trips.find((trip) => clauses.some((clause) =>
    clause.toLowerCase().includes(trip.destination.toLowerCase()) && pickupIntent.test(clause),
  )) || (mentionedTrips.length === 1 && asksPickup ? mentionedTrips[0] : undefined);
  const pickupClause = clauses.find((clause) => pickupTrip && clause.toLowerCase().includes(pickupTrip.destination.toLowerCase()) && pickupIntent.test(clause)) || "";

  if (asksFollowUp && followUpTrip) {
    const leadIds = state.leads
      .filter((lead) => lead.destination.toLowerCase() === followUpTrip.destination.toLowerCase() && lead.status === "Pending")
      .map((lead) => lead.id);
    if (leadIds.length > 0) {
      actions.push({
        type: "follow_up",
        title: `Follow up ${leadIds.length} pending ${followUpTrip.destination} enquiries`,
        description: `Draft personalized replies for ${leadIds.length} pending lead${leadIds.length === 1 ? "" : "s"}. Confirmed customers are excluded.`,
        destination: followUpTrip.destination,
        leadIds,
        message: "Hi! Following up on your travel enquiry. Can I share the latest options for your trip?",
      });
    } else {
      clarification = `There are no pending ${followUpTrip.destination} enquiries to follow up. Confirmed customers were not selected.`;
    }
  } else if (asksFollowUp && mentionedTrips.length > 1) {
    clarification = "Which destination's enquiries should I follow up? I couldn't safely match the request to one group.";
  }

  if (asksPickup && pickupTrip) {
    const time = parseTime(command);
    if (!pickupTrip.pickupLocation) {
      clarification = `I couldn't find a saved pickup point for ${pickupTrip.destination}. Use the agency office or enter a new pickup location?`;
    } else if (!time) {
      clarification = `What pickup time should I stage for the ${pickupTrip.destination} group?`;
    } else {
      actions.push({
        type: "pickup_update",
        title: `Update ${pickupTrip.destination} pickup to ${formatTime(time)}`,
        description: `Change the pickup schedule for ${pickupTrip.name}. Saved pickup point: ${pickupTrip.pickupLocation}.`,
        destination: pickupTrip.destination,
        tripId: pickupTrip.id,
        pickupTime: time,
      });
      if (/(notify|alert|broadcast|traveller|traveler|message|inform|announce|bhej)/i.test(pickupClause)) {
        actions.push({
          type: "broadcast",
          title: `Draft a pickup reminder for ${pickupTrip.confirmedCount} ${pickupTrip.destination} travellers`,
          description: `Prepare a pickup update for confirmed travellers only. Pending guests are excluded.`,
          destination: pickupTrip.destination,
          tripId: pickupTrip.id,
          pickupTime: time,
          message: `Your ${pickupTrip.destination} group pickup is now ${formatTime(time)} at ${pickupTrip.pickupLocation}.`,
        });
      }
    }
  }

  if (/(manali|goa|jaipur)/i.test(normalized) && asksPickup && !pickupTrip) {
    clarification = "Which saved group trip should I update? I couldn't match that destination.";
  }

  if (!actions.length && !clarification) {
    clarification = "I couldn't safely match that request to a demo workflow. Try: “Follow up Goa pending enquiries and set Manali pickup to 6 AM.”";
  }

  return {
    summary: actions.length
      ? `I staged ${actions.length} action${actions.length === 1 ? "" : "s"} from your instruction. Nothing has been sent or changed yet.`
      : "I need one detail before I can stage a safe action.",
    language: /[\u0900-\u097f]/.test(command) || /\b(kar do|bhejo|kal|baje|chhod ke)\b/i.test(command) ? "Hindi / Hinglish detected" : "English detected",
    clarification,
    actions,
    mode: "demo",
    note: "Personalized local demo interpretation. Review every action before approval.",
  };
}

function parseTime(command: string): string | undefined {
  const numeric = command.match(/\b(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)\b/i);
  if (numeric) {
    let hours = Number(numeric[1]);
    const minutes = numeric[2] ? Number(numeric[2]) : 0;
    if (hours < 1 || hours > 12 || minutes > 59) return undefined;
    const isPm = /^p/i.test(numeric[3]);
    if (isPm && hours < 12) hours += 12;
    if (!isPm && hours === 12) hours = 0;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  }
  const hindi = command.match(/\b(\d{1,2})\s*(?:baje|बजे)\b/i);
  if (hindi) {
    const hours = Number(hindi[1]);
    if (hours < 1 || hours > 12) return undefined;
    return `${String(hours).padStart(2, "0")}:00`;
  }
  return undefined;
}

export function formatTime(value: string): string {
  const [hoursText, minutes = "00"] = value.split(":");
  const hours = Number(hoursText);
  if (!Number.isFinite(hours)) return value;
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${minutes} ${suffix}`;
}

export async function interpretAgentCommand(command: string, state: OperationsState): Promise<AgentPlan> {
  const fallback = createLocalAgentPlan(command, state);
  try {
    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "agent",
        prompt: command,
        context: {
          destinations: state.trips.map((trip) => ({
            destination: trip.destination,
            tripId: trip.id,
            pickupLocation: trip.pickupLocation,
            confirmedCount: trip.confirmedCount,
            pendingCount: trip.pendingCount,
          })),
          leads: state.leads.map((lead) => ({ id: lead.id, destination: lead.destination, status: lead.status })),
          supportedActions: ["follow_up", "pickup_update", "broadcast", "payment_reminder"],
        },
      }),
    });
    const result = await response.json();
    if (!response.ok || result.mode !== "gemini" || !result.plan || typeof result.plan !== "object") {
      return { ...fallback, note: result.error || "Gemini is unavailable. A local demo plan is ready for review." };
    }
    const plan = normalizeGeminiPlan(result.plan, command, state);
    if (!plan.actions.length && !plan.clarification) {
      return { ...fallback, note: "Gemini returned no safe supported actions. A local demo plan is ready for review." };
    }
    return { ...plan, mode: "gemini", note: "Gemini interpreted the request. Review every staged action before approval." };
  } catch {
    return { ...fallback, note: "Gemini could not be reached. A local demo plan is ready for review." };
  }
}

function normalizeGeminiPlan(value: unknown, command: string, state: OperationsState): AgentPlan {
  const local = createLocalAgentPlan(command, state);
  if (!value || typeof value !== "object") return local;
  const candidate = value as { summary?: unknown; clarification?: unknown; language?: unknown; actions?: unknown };
  const actions: PlannedAction[] = [];
  const rawActions = Array.isArray(candidate.actions) ? candidate.actions : [];
  for (const raw of rawActions.slice(0, 4)) {
    if (!raw || typeof raw !== "object") continue;
    const action = raw as { type?: unknown; destination?: unknown; pickupTime?: unknown };
    if (typeof action.type !== "string" || !["follow_up", "pickup_update", "broadcast", "payment_reminder"].includes(action.type)) continue;
    const requestedDestination = typeof action.destination === "string" ? action.destination : null;
    const destination = requestedDestination
      ? state.trips.find((trip) => trip.destination.toLowerCase() === requestedDestination.toLowerCase())
      : state.trips.find((trip) => command.toLowerCase().includes(trip.destination.toLowerCase()));
    if (!destination) continue;

    if (action.type === "follow_up") {
      const leadIds = state.leads.filter((lead) => lead.destination.toLowerCase() === destination.destination.toLowerCase() && lead.status === "Pending").map((lead) => lead.id);
      if (leadIds.length) actions.push({
        type: "follow_up",
        title: `Follow up ${leadIds.length} pending ${destination.destination} enquiries`,
        description: `Draft replies for pending leads only. Confirmed customers are excluded.`,
        destination: destination.destination,
        leadIds,
        message: "Hi! Following up on your travel enquiry. Can I share the latest options for your trip?",
      });
      continue;
    }

    if (action.type === "pickup_update" || action.type === "broadcast") {
      const pickupTime = typeof action.pickupTime === "string" && /^\d{2}:\d{2}$/.test(action.pickupTime)
        ? action.pickupTime
        : parseTime(command);
      if (!pickupTime || !destination.pickupLocation) continue;
      actions.push({
        type: action.type,
        title: action.type === "pickup_update"
          ? `Update ${destination.destination} pickup to ${formatTime(pickupTime)}`
          : `Draft a pickup reminder for ${destination.confirmedCount} ${destination.destination} travellers`,
        description: action.type === "pickup_update"
          ? `Change the pickup schedule for ${destination.name}. Saved pickup point: ${destination.pickupLocation}.`
          : "Prepare a pickup update for confirmed travellers only. Pending guests are excluded.",
        destination: destination.destination,
        tripId: destination.id,
        pickupTime,
        message: `Your ${destination.destination} group pickup is now ${formatTime(pickupTime)} at ${destination.pickupLocation}.`,
      });
    }
  }

  return {
    summary: typeof candidate.summary === "string" ? candidate.summary.slice(0, 300) : local.summary,
    language: typeof candidate.language === "string" ? candidate.language.slice(0, 60) : local.language,
    clarification: typeof candidate.clarification === "string" ? candidate.clarification.slice(0, 300) : (actions.length ? undefined : local.clarification),
    actions,
    mode: "gemini",
    note: "",
  };
}

export function stagePlannedActions(actions: PlannedAction[]): OperationAction[] {
  const state = getOperationsState();
  const pending = state.actions.filter((action) => action.status === "pending");
  const staged = actions.flatMap((action) => {
    if (action.type === "follow_up") {
      const alreadyQueued = new Set(pending.filter((item) => item.type === "follow_up").flatMap((item) => item.leadIds || []));
      const leadIds = (action.leadIds || []).filter((id) => !alreadyQueued.has(id));
      if (!leadIds.length) return [];
      return [{ ...action, leadIds, title: `Follow up ${leadIds.length} pending ${action.destination || ""} enquiries`, id: makeId(), status: "pending" as const, createdAt: new Date().toISOString() }];
    }
    if (action.type === "payment_reminder" && pending.some((item) => item.type === action.type && item.bookingId === action.bookingId)) return [];
    if ((action.type === "pickup_update" || action.type === "broadcast") &&
      pending.some((item) => item.type === action.type && item.tripId === action.tripId && item.pickupTime === action.pickupTime)) return [];
    return [{ ...action, id: makeId(), status: "pending" as const, createdAt: new Date().toISOString() }];
  });
  if (!staged.length) throw new Error("Matching actions are already awaiting approval. The duplicate guard did not stage them again.");
  state.actions = [...staged, ...state.actions];
  addAudit(state, "Mochi", `Staged ${staged.length} action${staged.length === 1 ? "" : "s"} for approval.`, "warning");
  saveOperationsState(state);
  return staged;
}

export function stageLeadFollowUp(leadId: string): OperationAction {
  const state = getOperationsState();
  const lead = state.leads.find((item) => item.id === leadId);
  if (!lead || lead.status !== "Pending") throw new Error("This lead is no longer pending. The duplicate guard prevented another follow-up.");
  if (state.actions.some((action) => action.status === "pending" && action.type === "follow_up" && action.leadIds?.includes(leadId))) {
    throw new Error("A follow-up for this lead is already awaiting approval. The duplicate guard prevented another draft.");
  }
  const action: OperationAction = {
    id: makeId(),
    type: "follow_up",
    title: `Follow up ${lead.name}`,
    description: `Review this ${lead.destination} reply draft before the local lead record is updated.`,
    status: "pending",
    createdAt: new Date().toISOString(),
    destination: lead.destination,
    leadIds: [lead.id],
    message: lead.replyDraft,
  };
  state.actions.unshift(action);
  addAudit(state, "You", `Prepared a follow-up draft for ${lead.name}.`, "warning");
  saveOperationsState(state);
  return action;
}

export function stagePaymentReminder(bookingId: string): OperationAction {
  const state = getOperationsState();
  const booking = state.bookings.find((item) => item.id === bookingId);
  if (!booking || booking.status !== "Payment due") throw new Error("This booking has no pending payment reminder.");
  if (state.actions.some((action) => action.status === "pending" && action.type === "payment_reminder" && action.bookingId === bookingId)) {
    throw new Error("A reminder for this booking is already awaiting approval.");
  }
  const action: OperationAction = {
    id: makeId(),
    type: "payment_reminder",
    title: `Prepare payment reminder for ${booking.vendor}`,
    description: `Review the ₹${booking.amount.toLocaleString()} reminder for ${booking.tripName}.`,
    status: "pending",
    createdAt: new Date().toISOString(),
    bookingId: booking.id,
    message: `A payment of ₹${booking.amount.toLocaleString()} is due for booking ${booking.reference}.`,
  };
  state.actions.unshift(action);
  addAudit(state, "You", `Prepared a payment reminder for ${booking.vendor}.`, "warning");
  saveOperationsState(state);
  return action;
}

export function updatePendingOperationAction(actionId: string, values: { pickupTime?: string; message?: string }): OperationsState {
  const state = getOperationsState();
  const action = state.actions.find((item) => item.id === actionId);
  if (!action || action.status !== "pending") throw new Error("Only an action awaiting approval can be edited.");
  if (values.pickupTime !== undefined) {
    const [hours, minutes] = values.pickupTime.split(":").map(Number);
    if (action.type !== "pickup_update" || !/^\d{2}:\d{2}$/.test(values.pickupTime) || hours > 23 || minutes > 59) {
      throw new Error("Enter a valid pickup time for this schedule change.");
    }
    if (state.actions.some((item) => item.id !== actionId && item.status === "pending" && item.type === "pickup_update" && item.tripId === action.tripId && item.pickupTime === values.pickupTime)) {
      throw new Error("A matching pickup change is already awaiting approval.");
    }
    action.pickupTime = values.pickupTime;
    action.title = `Update ${action.destination || "group"} pickup to ${formatTime(values.pickupTime)}`;
  }
  if (values.message !== undefined) {
    if (!["follow_up", "broadcast", "payment_reminder"].includes(action.type)) {
      throw new Error("This action does not have an editable message.");
    }
    if (!values.message.trim() || values.message.length > 500) throw new Error("Message must be between 1 and 500 characters.");
    action.message = values.message.trim();
  }
  addAudit(state, "You", `Edited the staged action: ${action.title}`, "info");
  saveOperationsState(state);
  return state;
}

export function resolveOperationAction(actionId: string, decision: "approve" | "reject"): OperationsState {
  const state = getOperationsState();
  const action = state.actions.find((item) => item.id === actionId);
  if (!action || action.status !== "pending") throw new Error("This staged action is no longer awaiting approval.");

  if (decision === "reject") {
    action.status = "rejected";
    addAudit(state, "You", `Rejected: ${action.title}`, "warning");
    saveOperationsState(state);
    return state;
  }

  if (action.type === "follow_up") {
    const selected = new Set(action.leadIds || []);
    let sent = 0;
    state.leads = state.leads.map((lead) => {
      if (!selected.has(lead.id) || lead.status !== "Pending") return lead;
      sent += 1;
      return { ...lead, status: "Follow-up sent" };
    });
    addAudit(state, "You", `Approved follow-up. ${sent} eligible lead${sent === 1 ? "" : "s"} marked as contacted in this demo. No real message was sent.`, "success");
  } else if (action.type === "pickup_update") {
    const trip = state.trips.find((item) => item.id === action.tripId);
    if (!trip || !action.pickupTime) throw new Error("The group trip or pickup time is unavailable; this action was not executed.");
    trip.pickupTime = action.pickupTime;
    addAudit(state, "You", `Approved pickup change for ${trip.name}: ${formatTime(action.pickupTime)} at ${trip.pickupLocation}.`, "success");
  } else if (action.type === "broadcast") {
    const trip = state.trips.find((item) => item.id === action.tripId);
    if (!trip) throw new Error("The group trip is unavailable; this broadcast was not staged.");
    trip.lastBroadcast = new Date().toISOString();
    addAudit(state, "You", `Approved a demo broadcast to ${trip.confirmedCount} confirmed ${trip.destination} travellers. No real message was sent.`, "success");
  } else if (action.type === "payment_reminder") {
    const booking = state.bookings.find((item) => item.id === action.bookingId);
    if (!booking || booking.status !== "Payment due") throw new Error("The payment is no longer due; the duplicate guard prevented a reminder.");
    booking.lastReminder = new Date().toISOString();
    addAudit(state, "You", `Approved a demo payment reminder for ${booking.vendor}. No real message was sent.`, "success");
  }

  action.status = "completed";
  saveOperationsState(state);
  return state;
}

export function updateLeadStatus(leadId: string, status: LeadStatus): OperationsState {
  const state = getOperationsState();
  const lead = state.leads.find((item) => item.id === leadId);
  if (!lead) throw new Error("This lead is no longer in the local demo inbox.");
  if (lead.status === status) return state;
  lead.status = status;
  addAudit(state, "You", `Updated ${lead.name}'s lead status to ${status}.`, "success");
  saveOperationsState(state);
  return state;
}
