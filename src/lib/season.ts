/**
 * Weather & Season Awareness Service for WanderWith Site.
 * Derives seasonal context, temperature ranges, precipitation likelihood,
 * and destination-specific tips from travel dates and destination.
 */

export interface SeasonContext {
  label: string;
  tempRange: string;
  rainLikelihood: 'low' | 'low-moderate' | 'moderate' | 'moderate-high' | 'high' | 'snow';
  note: string;
  hintBanner: string;
}

export function deriveSeason(destination: string, dateOrMonth?: Date | string | number): SeasonContext {
  let m = new Date().getMonth() + 1;
  if (typeof dateOrMonth === 'number') {
    m = dateOrMonth;
  } else if (dateOrMonth instanceof Date) {
    m = dateOrMonth.getMonth() + 1;
  } else if (typeof dateOrMonth === 'string' && dateOrMonth) {
    const parsed = new Date(dateOrMonth);
    if (!isNaN(parsed.getTime())) {
      m = parsed.getMonth() + 1;
    }
  }

  const dest = destination.toLowerCase().trim();

  // Himalayan / High Altitude regions
  const isHimalaya = dest.includes('manali') ||
    dest.includes('ladakh') ||
    dest.includes('kashmir') ||
    dest.includes('spiti') ||
    dest.includes('shimla') ||
    dest.includes('uttarakhand') ||
    dest.includes('rishikesh') ||
    dest.includes('nepal') ||
    dest.includes('sikkim') ||
    dest.includes('himachal');

  // Tropical / Indian Subcontinent / SE Asia
  const isTropical = dest.includes('india') ||
    dest.includes('goa') ||
    dest.includes('kerala') ||
    dest.includes('thailand') ||
    dest.includes('bali') ||
    dest.includes('vietnam') ||
    dest.includes('singapore') ||
    dest.includes('indonesia') ||
    dest.includes('malaysia') ||
    dest.includes('philippines') ||
    dest.includes('mumbai') ||
    dest.includes('rajasthan') ||
    dest.includes('jaipur');

  if (isHimalaya) {
    if (m === 12 || m === 1 || m === 2) {
      return {
        label: 'Winter Snow',
        tempRange: '-5 to 8°C',
        rainLikelihood: 'snow',
        note: 'Heavy snow and sub-zero nights. Warm thermal gear and winter activities recommended.',
        hintBanner: '❄️ Your dates fall in winter snow season — expect snowy vistas; we will plan warm thermal timing & snow trails.',
      };
    }
    if (m === 7 || m === 8) {
      return {
        label: 'Monsoon',
        tempRange: '15 to 22°C',
        rainLikelihood: 'moderate-high',
        note: 'Lush valley greenery with mountain showers. Indoor backups and safe roads prioritized.',
        hintBanner: '🌧️ Your dates fall in mountain monsoon — lush valleys; we will prioritize safe scenic corridors & indoor backup spots.',
      };
    }
    if (m >= 3 && m <= 6) {
      return {
        label: 'Summer Alpine Escape',
        tempRange: '12 to 25°C',
        rainLikelihood: 'low',
        note: 'Pleasant daytime weather, ideal for outdoor adventures, passes, and trekking.',
        hintBanner: '☀️ Peak summer escape season — clear skies and ideal weather for alpine viewpoints and outdoors.',
      };
    }
    return {
      label: 'Autumn / Golden Season',
      tempRange: '5 to 18°C',
      rainLikelihood: 'low',
      note: 'Crisp clear skies and colorful autumn foliage.',
      hintBanner: '🍁 Golden autumn season — crisp clear skies and comfortable sightseeing temperatures.',
    };
  }

  if (isTropical) {
    if (m >= 6 && m <= 9) {
      return {
        label: 'Monsoon',
        tempRange: '25 to 31°C',
        rainLikelihood: 'high',
        note: 'Tropical monsoon showers and lush greenery. Indoor backups and covered spots recommended.',
        hintBanner: '🌴 Your dates fall in monsoon season — lush landscapes; we will prioritize covered spots & indoor backups.',
      };
    }
    if (m === 11 || m === 12 || m === 1 || m === 2) {
      return {
        label: 'Peak Winter / Dry Season',
        tempRange: '20 to 29°C',
        rainLikelihood: 'low',
        note: 'Sunny, dry, and comfortably warm. Peak travel season for beaches, heritage, and outdoors.',
        hintBanner: '✨ Peak pleasant season — perfect dry weather for exploring, beaches, and sightseeing.',
      };
    }
    return {
      label: 'Summer / Shoulder Season',
      tempRange: '28 to 36°C',
      rainLikelihood: 'low-moderate',
      note: 'Warm tropical weather. Morning and golden hour sunset activities recommended.',
      hintBanner: '🌅 Warm sunny season — we will schedule outdoor sightseeing during cooler morning and sunset hours.',
    };
  }

  // Temperate / Global (Europe, North America, East Asia)
  if (m === 12 || m === 1 || m === 2) {
    return {
      label: 'Winter',
      tempRange: '0 to 10°C',
      rainLikelihood: 'moderate',
      note: 'Cool to cold winter weather. Warm layering and indoor cultural highlights recommended.',
      hintBanner: '🧣 Winter season — cozy cultural sights and festive spots prioritized.',
    };
  }
  if (m >= 3 && m <= 5) {
    return {
      label: 'Spring',
      tempRange: '12 to 21°C',
      rainLikelihood: 'low-moderate',
      note: 'Mild spring temperatures, blooming parks, and comfortable walking weather.',
      hintBanner: '🌸 Spring season — mild temperatures and blooming landscapes; ideal for walking tours.',
    };
  }
  if (m >= 6 && m <= 8) {
    return {
      label: 'Peak Summer',
      tempRange: '22 to 32°C',
      rainLikelihood: 'low',
      note: 'Long sunny days and vibrant city life. Peak season for outdoor sightseeing.',
      hintBanner: '☀️ Peak summer season — extended daylight hours and lively outdoor attractions.',
    };
  }
  return {
    label: 'Autumn / Fall',
    tempRange: '10 to 19°C',
    rainLikelihood: 'moderate',
    note: 'Pleasant cooler temperatures and colorful autumn foliage.',
    hintBanner: '🍂 Autumn season — comfortable temperatures, colorful scenery, and manageable crowds.',
  };
}
