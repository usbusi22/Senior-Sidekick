import { useEffect, useState } from "react";
import type { WeatherData } from "../types";

const WEATHER_CACHE_KEY = "sidekick_weather_cache_v1";

const INITIAL_WEATHER: WeatherData = {
  city: "San Francisco",
  tempF: 61,
  highF: 65,
  lowF: 52,
  condition: "Partly Cloudy",
  icon: "partly",
  tip: "Mild weather today. Bring a light sweater if going for a walk.",
  days: [
    { label: "Today", highF: 65, lowF: 52, condition: "Partly Cloudy", icon: "partly" },
    { label: "Tomorrow", highF: 67, lowF: 53, condition: "Sunny", icon: "sun" },
    { label: "Next Day", highF: 62, lowF: 50, condition: "Cloudy", icon: "cloud" },
  ],
  live: false,
};

export function formatTemp(tempF: number, unit: "F" | "C"): string {
  const val = unit === "C" ? Math.round(((tempF - 32) * 5) / 9) : Math.round(tempF);
  return `${val}°${unit}`;
}

export function useWeather(city: string): {
  weather: WeatherData;
  isLoading: boolean;
  error: string | null;
} {
  const [weather, setWeather] = useState<WeatherData>(() => {
    try {
      const raw = window.localStorage.getItem(WEATHER_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WeatherData;
        if (parsed && typeof parsed.tempF === "number") {
          return parsed;
        }
      }
    } catch {
      // Ignore cache read errors
    }
    return INITIAL_WEATHER;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const cleanCity = city.trim() || "San Francisco";

    const loadWeather = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/weather?city=${encodeURIComponent(cleanCity)}`
        );
        const data = (await res.json()) as WeatherData & { error?: string };
        if (!active) return;

        if (!res.ok) {
          setError(data.error || "Could not find that city.");
          return;
        }

        setWeather(data);
        try {
          window.localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(data));
        } catch {
          // Ignore cache write errors
        }
      } catch {
        if (!active) return;
        setError(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadWeather();
    const interval = window.setInterval(() => {
      void loadWeather();
    }, 30 * 60 * 1000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [city]);

  return { weather, isLoading, error };
}
