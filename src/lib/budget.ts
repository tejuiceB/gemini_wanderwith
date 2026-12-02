/**
 * 100% Dynamic Budget & Currency Intelligence for WanderWith Web.
 * Calculated dynamically via Mochi AI Backend with ZERO hardcoded values.
 */

export interface DynamicCostItem {
  amount: number;
  notes: string;
}

export interface DynamicBudgetTier {
  name: string;
  tagline: string;
  totalSquadCost: number;
  perPersonCost: number;
  breakdown: {
    outbound_travel: DynamicCostItem;
    return_travel: DynamicCostItem;
    accommodation: DynamicCostItem;
    food_dining: DynamicCostItem;
    local_transit: DynamicCostItem;
    sightseeing_activities: DynamicCostItem;
    contingency_buffer: DynamicCostItem;
  };
  whyThisBudget: string;
}

export interface DynamicBudgetTiersResult {
  currency: string;
  origin: string;
  destination: string;
  durationDays: number;
  travelerCount: number;
  seasonContext: string;
  journeyRouteSummary: string;
  tiers: {
    budget: DynamicBudgetTier;
    comfort: DynamicBudgetTier;
    luxury: DynamicBudgetTier;
  };
}

export interface BudgetTierBreakdown {
  tierName: string;
  tierIcon: string;
  totalPerPerson: number;
  totalSquad: number;
  outboundCost: number;
  returnCost: number;
  stayCost: number;
  foodCost: number;
  localTransitCost: number;
  sightseeingCost: number;
  emergencyBuffer: number;
  stayDescription: string;
  foodDescription: string;
  localTransitDescription: string;
  originTransitDescription: string;
  rationaleSummary: string;
}

export function getCurrencySymbol(currency: string): string {
  const symbols: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
    AED: 'AED ',
    JPY: '¥',
    THB: '฿',
    SGD: 'S$',
    AUD: 'A$',
    CAD: 'C$',
    IDR: 'Rp ',
    MYR: 'RM ',
    CHF: 'CHF ',
    NZD: 'NZ$',
    ZAR: 'R ',
  };
  return symbols[currency] || `${currency} `;
}

export function transformDynamicTierToBreakdown(
  key: 'budget' | 'comfort' | 'luxury',
  tier: DynamicBudgetTier,
  currency: string,
  routeSummary?: string
): BudgetTierBreakdown {
  const icons: Record<string, string> = {
    budget: '🎒',
    comfort: '🌟',
    luxury: '💎',
  };

  const raw = tier as unknown as Record<string, any>;
  const b = raw.breakdown || {};
  const outbound = b.outbound_travel?.amount ?? 0;
  const returnCost = b.return_travel?.amount ?? 0;
  const stay = b.accommodation?.amount ?? 0;
  const food = b.food_dining?.amount ?? 0;
  const localTransit = b.local_transit?.amount ?? 0;
  const sightseeing = b.sightseeing_activities?.amount ?? 0;
  const buffer = b.contingency_buffer?.amount ?? 0;

  const perPerson = raw.perPersonCost ?? raw.per_person_cost ?? (outbound + returnCost + stay + food + localTransit + sightseeing + buffer);
  const totalSquad = raw.totalSquadCost ?? raw.total_squad_cost ?? perPerson;

  return {
    tierName: raw.name || (key === 'budget' ? 'Budget Explorer' : key === 'comfort' ? 'Comfort Squad' : 'Luxury Escape'),
    tierIcon: icons[key] || '🌟',
    totalPerPerson: perPerson,
    totalSquad: totalSquad,
    outboundCost: outbound,
    returnCost: returnCost,
    stayCost: stay,
    foodCost: food,
    localTransitCost: localTransit,
    sightseeingCost: sightseeing,
    emergencyBuffer: buffer,
    stayDescription: b.accommodation?.notes || 'Accommodation',
    foodDescription: b.food_dining?.notes || 'Daily Food & Dining',
    localTransitDescription: b.local_transit?.notes || 'Local Transit',
    originTransitDescription: routeSummary || b.outbound_travel?.notes || 'Origin to Destination Transit',
    rationaleSummary: raw.whyThisBudget ?? raw.why_this_budget ?? raw.tagline ?? '',
  };
}
