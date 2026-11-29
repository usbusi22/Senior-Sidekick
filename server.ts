import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

interface ChatHistoryItem {
  role: "user" | "assistant";
  text: string;
}

interface AssistantContext {
  currentDateTime?: string;
  notes?: Array<{ title: string; content: string }>;
  events?: Array<{ title: string; date: string; time: string; location?: string }>;
  contacts?: Array<{ name: string; relation: string; phone: string }>;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get("/api/weather", async (req: Request, res: Response) => {
    const rawCity =
      typeof req.query.city === "string" ? req.query.city.trim() : "";
    const city = rawCity.slice(0, 80) || "San Francisco";

    const describeWmo = (
      code: number
    ): {
      condition: string;
      icon: "sun" | "partly" | "cloud" | "rain" | "snow" | "fog" | "storm";
      tip: string;
    } => {
      if (code === 0)
        return {
          condition: "Sunny",
          icon: "sun",
          tip: "Clear skies today. Sunglasses may be helpful outside.",
        };
      if (code === 1 || code === 2)
        return {
          condition: "Partly Cloudy",
          icon: "partly",
          tip: "Mild and comfortable outside with light clouds.",
        };
      if (code === 3)
        return {
          condition: "Cloudy",
          icon: "cloud",
          tip: "Overcast skies today. A light layer is a good idea.",
        };
      if (code === 45 || code === 48)
        return {
          condition: "Foggy",
          icon: "fog",
          tip: "Foggy conditions outside. Take extra care walking.",
        };
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82))
        return {
          condition: "Rain",
          icon: "rain",
          tip: "Rain expected today. Bring an umbrella or raincoat.",
        };
      if ((code >= 71 && code <= 77) || code === 85 || code === 86)
        return {
          condition: "Snow",
          icon: "snow",
          tip: "Snowy and cold outside. Wear a warm coat and sturdy shoes.",
        };
      if (code >= 95)
        return {
          condition: "Storms",
          icon: "storm",
          tip: "Storms in the area. Best to stay safely indoors.",
        };
      return {
        condition: "Partly Cloudy",
        icon: "partly",
        tip: "A light jacket is helpful if heading out later.",
      };
    };

    const buildFallback = () => ({
      city,
      tempF: 61,
      highF: 65,
      lowF: 52,
      condition: "Partly Cloudy",
      icon: "partly" as const,
      tip: "Mild weather today. Bring a light sweater if going for a walk.",
      days: [
        { label: "Today", highF: 65, lowF: 52, condition: "Partly Cloudy", icon: "partly" as const },
        { label: "Tomorrow", highF: 67, lowF: 53, condition: "Sunny", icon: "sun" as const },
        { label: "Next Day", highF: 62, lowF: 50, condition: "Cloudy", icon: "cloud" as const },
      ],
      live: false,
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        city
      )}&count=1&language=en&format=json`;
      const geoRes = await fetch(geoUrl, { signal: controller.signal });
      if (!geoRes.ok) {
        res.json(buildFallback());
        return;
      }

      const geoJson = (await geoRes.json()) as {
        results?: Array<{
          name: string;
          admin1?: string;
          latitude: number;
          longitude: number;
        }>;
      };

      const place = geoJson.results?.[0];
      if (!place) {
        res.status(404).json({ error: `Could not find a city named "${city}".` });
        return;
      }

      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&timezone=auto&forecast_days=4`;
      const weatherRes = await fetch(forecastUrl, { signal: controller.signal });
      if (!weatherRes.ok) {
        res.json(buildFallback());
        return;
      }

      const weatherJson = (await weatherRes.json()) as {
        current?: { temperature_2m?: number; weather_code?: number };
        daily?: {
          time?: string[];
          weather_code?: number[];
          temperature_2m_max?: number[];
          temperature_2m_min?: number[];
        };
      };

      const tempF = Math.round(weatherJson.current?.temperature_2m ?? 62);
      const currentMeta = describeWmo(weatherJson.current?.weather_code ?? 2);
      const highF = Math.round(weatherJson.daily?.temperature_2m_max?.[0] ?? tempF + 4);
      const lowF = Math.round(weatherJson.daily?.temperature_2m_min?.[0] ?? tempF - 8);

      const dailyTimes = weatherJson.daily?.time ?? [];
      const days = dailyTimes.slice(0, 3).map((iso, idx) => {
        const meta = describeWmo(weatherJson.daily?.weather_code?.[idx] ?? 2);
        let label = "Today";
        if (idx === 1) {
          label = "Tomorrow";
        } else if (idx > 1) {
          const [y, m, d] = iso.split("-").map(Number);
          const dt = new Date(y, (m || 1) - 1, d || 1);
          label = dt.toLocaleDateString("en-US", { weekday: "long" });
        }
        return {
          label,
          highF: Math.round(weatherJson.daily?.temperature_2m_max?.[idx] ?? highF),
          lowF: Math.round(weatherJson.daily?.temperature_2m_min?.[idx] ?? lowF),
          condition: meta.condition,
          icon: meta.icon,
        };
      });

      const tempTip =
        tempF <= 45
          ? "Chilly outside. Wear a warm coat before heading out."
          : tempF >= 85
          ? "Warm day ahead. Drink plenty of water and stay cool."
          : currentMeta.tip;

      let activeAlert: {
        id: string;
        severity: "alert" | "warning";
        title: string;
        summary: string;
      } | null = null;

      try {
        const nwsRes = await fetch(
          `https://api.weather.gov/alerts/active?point=${place.latitude.toFixed(
            4
          )},${place.longitude.toFixed(4)}`,
          {
            signal: controller.signal,
            headers: {
              "User-Agent": "SeniorSidekick/1.0 (accessibility-weather-alerts)",
              Accept: "application/geo+json",
            },
          }
        );
        if (nwsRes.ok) {
          const nwsJson = (await nwsRes.json()) as {
            features?: Array<{
              id?: string;
              properties?: {
                event?: string;
                headline?: string;
                instruction?: string;
                severity?: string;
              };
            }>;
          };
          const topFeature = nwsJson.features?.[0];
          const props = topFeature?.properties;
          if (props?.event) {
            const eventLower = props.event.toLowerCase();
            const isWarning =
              eventLower.includes("warning") ||
              props.severity === "Extreme" ||
              props.severity === "Severe";
            activeAlert = {
              id: topFeature?.id || `nws-${props.event}`,
              severity: isWarning ? "warning" : "alert",
              title: props.event,
              summary:
                props.instruction?.trim() ||
                props.headline?.trim() ||
                "Check local weather guidance and stay safe indoors.",
            };
          }
        }
      } catch {
        // Non-US locations or restricted networks simply omit NWS alerts
      }

      res.json({
        city: place.name,
        tempF,
        highF,
        lowF,
        condition: currentMeta.condition,
        icon: currentMeta.icon,
        tip: tempTip,
        days,
        live: true,
        alert: activeAlert,
      });
    } catch {
      res.json({ ...buildFallback(), alert: null });
    } finally {
      clearTimeout(timer);
    }
  });

  app.post("/api/assistant", async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        message?: unknown;
        history?: unknown;
        context?: unknown;
      };

      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message || message.length > 2000) {
        res.status(400).json({ error: "Please enter a short question or request." });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            "AI Assistant is not connected yet. Please check your GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const history: ChatHistoryItem[] = Array.isArray(body.history)
        ? body.history
            .slice(-8)
            .filter(
              (item): item is ChatHistoryItem =>
                Boolean(item) &&
                (item.role === "user" || item.role === "assistant") &&
                typeof item.text === "string"
            )
        : [];

      const context = (body.context && typeof body.context === "object"
        ? body.context
        : {}) as AssistantContext;

      const notesSummary =
        Array.isArray(context.notes) && context.notes.length > 0
          ? context.notes
              .slice(0, 12)
              .map((n) => `- ${n.title}: ${n.content}`)
              .join("\n")
          : "No saved notes yet.";

      const eventsSummary =
        Array.isArray(context.events) && context.events.length > 0
          ? context.events
              .slice(0, 12)
              .map(
                (e) =>
                  `- ${e.date} at ${e.time}: ${e.title}${e.location ? ` (${e.location})` : ""}`
              )
              .join("\n")
          : "No scheduled calendar appointments.";

      const contactsSummary =
        Array.isArray(context.contacts) && context.contacts.length > 0
          ? context.contacts
              .slice(0, 10)
              .map((c) => `- ${c.name} (${c.relation}): ${c.phone}`)
              .join("\n")
          : "No contacts listed.";

      const systemInstruction = [
        "You are Senior Sidekick, a warm, calm, patient personal assistant inside a simplified mobile phone home screen built for older adults and people with memory challenges.",
        "Guidelines:",
        "- Use clear, short, reassuring sentences. Keep answers concise (usually 2 to 5 short sentences) so they are easy to read on a phone screen without scrolling.",
        "- Never use markdown formatting like asterisks, bold symbols, bullet symbols, or technical jargon. Use plain, natural spoken-style sentences.",
        "- Be grounding and orienting when helpful (confirm the day, time, or upcoming plans clearly).",
        "- Answer directly from the user's saved Notes, Calendar, and Family Contacts whenever their question relates to their life, schedule, belongings, or family.",
        "- Never scold or point out forgetfulness. Always respond with warmth and dignity.",
        "",
        `Current Date & Time: ${context.currentDateTime || new Date().toLocaleString()}`,
        "",
        "Saved Notes:",
        notesSummary,
        "",
        "Calendar Appointments:",
        eventsSummary,
        "",
        "Family & Care Contacts:",
        contactsSummary,
      ].join("\n");

      const conversationContents = [
        ...history.map((item) => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: item.text }],
        })),
        {
          role: "user",
          parts: [{ text: message }],
        },
      ];

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: conversationContents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({
          error: "I didn't get a clear answer right now. Please tap Try Again in a moment.",
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : "Unknown error";
      console.error("Assistant API error:", errMessage);

      if (errMessage.includes("403") || errMessage.includes("API_KEY_INVALID")) {
        res.status(403).json({
          error:
            "There was a problem with the API key. Please check Settings > Secrets.",
        });
        return;
      }

      if (errMessage.includes("429") || errMessage.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error: "The assistant is busy right now. Please wait a few seconds and try again.",
        });
        return;
      }

      res.status(500).json({
        error: "Could not reach the assistant right now. Please try again in a moment.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Senior Sidekick server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
