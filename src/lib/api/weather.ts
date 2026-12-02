import { dataQuery, dataUpsert } from "./client";

export interface WeatherCurrent {
  tempC: number;
  feelsLikeC: number;
  condition: string;
  iconUrl?: string;
  humidity: number;
  windKph: number;
  uv: number;
}

export interface WeatherDay {
  date: string;
  maxTempC: number;
  minTempC: number;
  avgTempC: number;
  condition: string;
  iconUrl?: string;
  chanceOfRain: number;
  maxWindKph: number;
  uv: number;
  sunrise?: string;
  sunset?: string;
}

export interface WeatherForecast {
  location: string;
  current: WeatherCurrent;
  days: WeatherDay[];
  fetchedAt: string;
}

/**
 * Weather Service for WanderWith Site.
 * Mirrors Flutter's WeatherService: wttr.in with RDS caching in trip_metadata.
 */
export class WeatherService {
  static async getWeatherForTrip(
    tripId: string,
    location: string
  ): Promise<WeatherForecast | null> {
    if (!location) return null;

    // 1. Try DB cache first
    try {
      const rows = await dataQuery({
        table: "trip_metadata",
        select: "weather_data, weather_updated_at",
        where: { trip_id: tripId },
        limit: 1,
      });

      if (rows.length && rows[0].weather_data) {
        const raw = rows[0].weather_data;
        const data = typeof raw === "string" ? JSON.parse(raw) : raw;
        const updatedAt = rows[0].weather_updated_at
          ? new Date(String(rows[0].weather_updated_at)).getTime()
          : 0;
        const isStale = Date.now() - updatedAt > 6 * 60 * 60 * 1000; // 6 hours
        if (!isStale && data?.current) {
          return data as WeatherForecast;
        }
      }
    } catch {
      // Ignore cache lookup errors
    }

    // 2. Fetch fresh weather from wttr.in
    try {
      const city = location.split(",")[0].trim();
      const res = await fetch(
        `https://wttr.in/${encodeURIComponent(city)}?format=j1`,
        { headers: { "User-Agent": "WanderWith-Site/1.0" } }
      );

      if (res.ok) {
        const data = await res.json();
        const curArr = data.current_condition;
        const weatherArr = data.weather;

        if (curArr && curArr.length > 0) {
          const cur = curArr[0];
          const current: WeatherCurrent = {
            tempC: parseFloat(cur.temp_C) || 20,
            feelsLikeC: parseFloat(cur.FeelsLikeC) || 20,
            condition: cur.weatherDesc?.[0]?.value || "Sunny",
            humidity: parseInt(cur.humidity) || 50,
            windKph: parseFloat(cur.windspeedKmph) || 10,
            uv: parseFloat(cur.uvIndex) || 5,
          };

          const days: WeatherDay[] = (weatherArr || []).map((d: any) => ({
            date: d.date,
            maxTempC: parseFloat(d.maxtempC) || 25,
            minTempC: parseFloat(d.mintempC) || 15,
            avgTempC: parseFloat(d.avgtempC) || 20,
            condition: d.hourly?.[4]?.weatherDesc?.[0]?.value || "Pleasant",
            chanceOfRain: parseInt(d.hourly?.[4]?.chanceofrain) || 0,
            maxWindKph: parseFloat(d.hourly?.[4]?.windspeedKmph) || 12,
            uv: parseFloat(d.uvIndex) || 5,
            sunrise: d.astronomy?.[0]?.sunrise || "06:00 AM",
            sunset: d.astronomy?.[0]?.sunset || "06:30 PM",
          }));

          const forecast: WeatherForecast = {
            location,
            current,
            days,
            fetchedAt: new Date().toISOString(),
          };

          // Cache in background
          dataUpsert(
            "trip_metadata",
            {
              trip_id: tripId,
              weather_data: JSON.stringify(forecast),
              weather_updated_at: new Date().toISOString(),
            },
            "trip_id"
          ).catch(() => {});

          return forecast;
        }
      }
    } catch (e) {
      console.warn("Weather fetch fallback:", e);
    }

    return null;
  }
}
