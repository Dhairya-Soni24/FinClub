import {
  EVENT_FALLBACK_IMAGE,
  addDaysToDateString,
  getTodayIstDate,
} from "../lib/eventStatus";
import type { EventRecord } from "../types/cms";

export interface DemoEventRecord extends EventRecord {
  is_demo: true;
}

/**
 * Reference demo events derived ONLY from text placeholders actually present
 * in the old Finance-club repository (`index.html` lines 113, 116, 119, 158):
 * - "Bull vs Bear Market Panel" / "Seminar Hall B"
 * - "Stock Market 101 Workshop"
 *
 * The old repository did not contain event images or hardcoded Firestore documents,
 * so the local fallback image is used. These items are kept strictly separate from
 * saved admin-created events and are NEVER written to Supabase or localStorage.
 */
export function getDemoEvents(nowMs: number = Date.now()): DemoEventRecord[] {
  const todayIst = getTodayIstDate(nowMs);
  const upcomingDate = addDaysToDateString(todayIst, 7);
  const pastDate = addDaysToDateString(todayIst, -14);
  const investmentWorkshopDate = addDaysToDateString(todayIst, 3);
  const marketsSessionDate = addDaysToDateString(todayIst, -5);

  return [
    {
      id: "demo-bull-vs-bear-panel",
      title: "Bull vs Bear Market Panel",
      short_description: "Reference event from the previous Finance-club portal template.",
      long_description: "",
      type: "Seminar",
      status: "Upcoming",
      event_date: upcomingDate,
      event_time: "16:00",
      start_time: "16:00",
      end_time: "18:00",
      location: "Seminar Hall B",
      max_capacity: 0,
      tags: ["Reference"],
      banner_url: EVENT_FALLBACK_IMAGE,
      gallery_urls: [],
      form_fields: [],
      is_published: true,
      created_at: "2026-11-11T04:35:44.000Z",
      is_demo: true,
    },
    {
      id: "demo-stock-market-101",
      title: "Stock Market 101 Workshop",
      short_description: "Reference workshop topic from the previous Finance-club portal template.",
      long_description: "",
      type: "Workshop",
      status: "Past",
      event_date: pastDate,
      event_time: "14:00",
      start_time: "14:00",
      end_time: "16:00",
      location: "Seminar Hall B",
      max_capacity: 0,
      tags: ["Reference"],
      banner_url: EVENT_FALLBACK_IMAGE,
      gallery_urls: [],
      form_fields: [],
      is_published: true,
      created_at: "2026-11-11T04:35:44.000Z",
      is_demo: true,
    },
    {
      id: "demo-investment-analysis-workshop",
      title: "Investment Analysis Workshop",
      short_description:
        "Fictional demo session exploring valuation frameworks, risk metrics, and portfolio construction.",
      long_description: "",
      type: "Workshop",
      status: "Upcoming",
      event_date: investmentWorkshopDate,
      event_time: "15:00",
      start_time: "15:00",
      end_time: "17:00",
      location: "Finance Lab 201",
      max_capacity: 0,
      tags: ["Demo", "Valuation"],
      banner_url: "/demo-investment.svg",
      gallery_urls: [],
      form_fields: [],
      is_published: true,
      created_at: "2026-12-30T06:00:00.000Z",
      is_demo: true,
    },
    {
      id: "demo-financial-markets-session",
      title: "Financial Markets Discussion Session",
      short_description:
        "Fictional demo roundtable covering macroeconomic trends, equity flows, and rate expectations.",
      long_description: "",
      type: "Session",
      status: "Past",
      event_date: marketsSessionDate,
      event_time: "17:00",
      start_time: "17:00",
      end_time: "18:30",
      location: "Auditorium Room 104",
      max_capacity: 0,
      tags: ["Demo", "Markets"],
      banner_url: "/demo-markets.svg",
      gallery_urls: [],
      form_fields: [],
      is_published: true,
      created_at: "2026-12-20T06:00:00.000Z",
      is_demo: true,
    },
  ];
}
