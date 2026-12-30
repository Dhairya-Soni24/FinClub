import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Brain,
  ExternalLink,
  Heart,
  Megaphone,
  MessageSquare,
  Newspaper,
  Pin,
  Play,
  RefreshCw,
  Search,
  Trash2,
  Trophy,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { EmptyState } from "../components/ui";
import { MembersTab } from "./admin/ContentTabs";
import type {
  MarketNewsCategory,
  QuizRecord,
} from "../types/cms";

const NEWS_CATEGORIES: ("All" | MarketNewsCategory)[] = [
  "All",
  "India",
  "Global",
  "Markets",
  "Macro",
  "Startups",
  "Crypto",
];

const NEWS_CAT_STYLE: Record<MarketNewsCategory, string> = {
  India: "bg-[#D4AF37]/15 text-[#F2D57E]",
  Global: "bg-blue-500/15 text-blue-300",
  Markets: "bg-emerald-500/15 text-emerald-300",
  Macro: "bg-red-500/15 text-red-300",
  Startups: "bg-amber-500/15 text-amber-300",
  Crypto: "bg-purple-500/15 text-purple-300",
};

const ANNOUNCEMENT_CAT_STYLE: Record<string, string> = {
  General: "bg-[#D4AF37]/15 text-[#F2D57E]",
  Event: "bg-blue-500/15 text-blue-300",
  Deadline: "bg-red-500/15 text-red-300",
  Achievement: "bg-emerald-500/15 text-emerald-300",
  Opportunity: "bg-amber-500/15 text-amber-300",
};

function safeHttpUrl(raw?: string): string {
  if (!raw) return "";
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}

function timeAgo(iso?: string): string {
  const t = Date.parse(iso || "");
  if (Number.isNaN(t)) return "";
  const mins = Math.floor((Date.now() - t) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

// â”€â”€ HOME PAGE (Matches Original Finance Club Portal) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function HomePage() {
  const { members, events, posts, announcements, marketNews } = useApp();
  const pubAnnouncements = announcements.filter((a) => a.is_published);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Hero Card matching original portal */}
      <section className="relative overflow-hidden rounded-3xl border border-[#25304D] bg-gradient-to-br from-[#161e31] via-[#121829] to-[#0f1524] p-7 sm:p-9 shadow-xl">
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#D4AF37]/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <img
            src="/logo.png"
            alt="Finance Club"
            className="h-20 w-auto shrink-0 rounded-lg bg-white px-3 py-2 object-contain"
          />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-[#D4AF37]">
              Member Portal
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-[#F2D57E]">
              Welcome back ðŸ‘‹
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Your hub for events, discussions, quizzes, and everything finance.
            </p>
          </div>
        </div>

        <div className="relative mt-7 grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#25304D] bg-[#0e1424]/80 py-5 text-center">
            <div className="font-display text-2xl font-bold text-[#F2D57E]">{members.length}</div>
            <div className="mt-1 text-xs text-slate-400">Members</div>
          </div>
          <div className="rounded-2xl border border-[#25304D] bg-[#0e1424]/80 py-5 text-center">
            <div className="font-display text-2xl font-bold text-[#F2D57E]">{events.length}</div>
            <div className="mt-1 text-xs text-slate-400">Events</div>
          </div>
          <div className="rounded-2xl border border-[#25304D] bg-[#0e1424]/80 py-5 text-center">
            <div className="font-display text-2xl font-bold text-[#F2D57E]">{posts.length}</div>
            <div className="mt-1 text-xs text-slate-400">Discussions</div>
          </div>
        </div>
      </section>

      {/* Latest Announcements matching original portal */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Latest Announcements
          </div>
          <Link to="/news?tab=club" className="text-xs text-[#F2D57E] hover:underline">
            View all â†’
          </Link>
        </div>
        {pubAnnouncements.length === 0 ? (
          <div className="card-panel text-xs text-slate-400">No announcements yet.</div>
        ) : (
          <div className="space-y-3">
            {pubAnnouncements.slice(0, 3).map((a) => (
              <Link
                key={a.id}
                to="/news?tab=club"
                className="card-panel flex items-center gap-4 transition hover:border-[#D4AF37]/50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
                  <Megaphone className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white">{a.title}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        ANNOUNCEMENT_CAT_STYLE[a.category] || "bg-[#D4AF37]/15 text-[#F2D57E]"
                      }`}
                    >
                      {a.category}
                    </span>
                  </div>
                  <div className="truncate text-xs text-slate-400">{a.body}</div>
                  {a.date_label && <div className="mt-0.5 text-[11px] text-slate-500">{a.date_label}</div>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Top Market News */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Top Market News
          </div>
          <Link to="/news?tab=market" className="text-xs text-[#F2D57E] hover:underline">
            Explore feed â†’
          </Link>
        </div>
        {marketNews.length === 0 ? (
          <div className="card-panel text-xs text-slate-400">
            No market headlines yet. Sync RSS feeds or curate links in Admin Panel â†’ Manage News.
          </div>
        ) : (
          <div className="space-y-3">
            {marketNews.slice(0, 3).map((n) => (
              <Link
                key={n.id}
                to="/news?tab=market"
                className="card-panel flex items-center gap-4 transition hover:border-[#D4AF37]/50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F2D57E]">
                  <Newspaper className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 font-semibold text-white">{n.title}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span className="font-medium text-slate-300">{n.source}</span>
                    <span>Â· {timeAgo(n.published_at)}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        NEWS_CAT_STYLE[n.category] || "bg-[#D4AF37]/15 text-[#F2D57E]"
                      }`}
                    >
                      {n.category}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// â”€â”€ MEMBERS PAGE (Admin Only) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function MembersPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Members</h1>
        <p className="text-sm text-slate-400">Manage Finance Club members.</p>
      </div>
      <MembersTab />
    </div>
  );
}

// ── EVENTS PAGE (Dedicated modular component) ────────────────────────
export { EventsPage } from "./EventsPage";

// â”€â”€ QUIZ PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function QuizPage() {
  const { quizzes } = useApp();
  const visible = quizzes.filter((q) => q.is_published);

  const [playing, setPlaying] = useState<QuizRecord | null>(null);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<"a" | "b" | "c" | "d" | null>(null);

  const startQuiz = (q: QuizRecord) => {
    setPlaying(q);
    setIdx(0);
    setScore(0);
    setChosen(null);
  };

  const handleAnswer = (opt: "a" | "b" | "c" | "d") => {
    if (!playing || chosen) return;
    const curr = playing.questions[idx];
    setChosen(opt);
    const nextScore = opt === curr.correct ? score + 1 : score;
    setTimeout(() => {
      setScore(nextScore);
      setIdx((i) => i + 1);
      setChosen(null);
    }, 850);
  };

  if (playing) {
    const done = idx >= playing.questions.length;
    const curr = playing.questions[idx];
    return (
      <div className="mx-auto max-w-2xl">
        <div className="card-panel space-y-5 p-6">
          {done ? (
            <div className="space-y-4 py-6 text-center">
              <Trophy className="mx-auto h-12 w-12 text-[#D4AF37]" />
              <div className="font-display text-3xl font-bold text-[#F2D57E]">
                {score} / {playing.questions.length}
              </div>
              <p className="text-sm text-slate-300">
                {score >= playing.questions.length * 0.7
                  ? "Excellent work!"
                  : "Good try â€” keep learning!"}
              </p>
              <button className="btn-primary" onClick={() => setPlaying(null)}>
                Back to Quizzes
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-[#F2D57E]">{playing.title}</span>
                <span>
                  Question {idx + 1} / {playing.questions.length}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-[#D4AF37] transition-all"
                  style={{ width: `${Math.round((idx / playing.questions.length) * 100)}%` }}
                />
              </div>
              <h2 className="font-display text-lg font-semibold text-white">{curr.q}</h2>
              <div className="space-y-2.5">
                {(["a", "b", "c", "d"] as const)
                  .filter((k) => curr[k])
                  .map((k) => {
                    let cls =
                      "border-slate-700 bg-[#0d1428] text-slate-200 hover:border-[#D4AF37]";
                    if (chosen) {
                      if (k === curr.correct) {
                        cls = "border-emerald-500 bg-emerald-500/20 text-emerald-200";
                      } else if (k === chosen) {
                        cls = "border-red-500 bg-red-500/20 text-red-200";
                      }
                    }
                    return (
                      <button
                        key={k}
                        disabled={Boolean(chosen)}
                        onClick={() => handleAnswer(k)}
                        className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${cls}`}
                      >
                        <span className="font-mono text-xs font-bold uppercase opacity-60">{k}</span>
                        <span>{curr[k]}</span>
                      </button>
                    );
                  })}
              </div>
              <button className="text-xs text-slate-400 hover:text-white" onClick={() => setPlaying(null)}>
                â† Exit Quiz
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Quizzes</h1>
        <p className="text-sm text-slate-400">Test your finance knowledge with interactive quizzes.</p>
      </div>
      {visible.length === 0 ? (
        <EmptyState
          title="No quizzes yet"
          description="Admins can create quizzes from Admin Panel â†’ Manage Quizzes."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((q) => (
            <div key={q.id} className="card-panel flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-[#D4AF37]/15 p-2 text-[#F2D57E]">
                  <Brain className="h-5 w-5" />
                </div>
                <span className="text-xs text-slate-400">{q.topic || "General"}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-white">{q.title}</h3>
              <p className="text-xs text-slate-400">{q.questions.length} question(s)</p>
              <button className="btn-primary mt-auto w-full" onClick={() => startQuiz(q)}>
                <Play className="h-4 w-4" /> Play Quiz
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// â”€â”€ FORUM PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function ForumPage() {
  const { posts, user, isAdmin, createPost, likePost, deletePost } = useApp();
  const { notify } = useToast();
  const location = useLocation();
  const [author, setAuthor] = useState("");
  const [tag, setTag] = useState("Markets");
  const [body, setBody] = useState("");

  useEffect(() => {
    const state = location.state as { prefillBody?: string; prefillTag?: string } | null;
    if (state?.prefillBody) setBody(state.prefillBody);
    if (state?.prefillTag) setTag(state.prefillTag);
  }, [location.state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    await createPost({
      author: author.trim() || user?.full_name || "Anonymous",
      tag,
      body: body.trim(),
      date_label: new Date().toLocaleDateString("en-IN"),
    });
    setBody("");
    notify("Discussion posted!");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Forum</h1>
        <p className="text-sm text-slate-400">Share market views, ideas, and club discussions.</p>
      </div>

      <form onSubmit={handleSubmit} className="card-panel space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className="input-base"
            placeholder={user?.full_name || "Your name (optional)"}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
          <select className="input-base" value={tag} onChange={(e) => setTag(e.target.value)}>
            <option>Markets</option>
            <option>Investing</option>
            <option>Macro</option>
            <option>Crypto</option>
            <option>Career</option>
            <option>General</option>
          </select>
        </div>
        <textarea
          rows={3}
          required
          className="input-base"
          placeholder="Start a discussionâ€¦"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <div className="flex justify-end">
          <button type="submit" className="btn-primary">
            <MessageSquare className="h-4 w-4" /> Post Discussion
          </button>
        </div>
      </form>

      {posts.length === 0 ? (
        <EmptyState title="No discussions yet" description="Be the first to start a conversation!" />
      ) : (
        <div className="space-y-3">
          {posts.map((p) => (
            <div key={p.id} className="card-panel space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4AF37]/20 text-xs font-bold text-[#F2D57E]">
                    {p.author.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{p.author}</div>
                    <div className="text-[11px] text-slate-400">
                      {p.date_label} Â· <span className="text-[#F2D57E]">{p.tag}</span>
                    </div>
                  </div>
                </div>
                {isAdmin && (
                  <button
                    className="btn-danger py-1 text-xs"
                    onClick={async () => {
                      await deletePost(p.id);
                      notify("Post deleted.");
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="whitespace-pre-wrap text-sm text-slate-200">{p.body}</p>
              <button
                onClick={() => likePost(p.id, p.likes)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 transition hover:border-[#D4AF37] hover:text-[#F2D57E]"
              >
                <Heart className="h-3.5 w-3.5" /> {p.likes}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// â”€â”€ NEWS PAGE (Market News + Club Updates) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function NewsPage() {
  const {
    announcements,
    marketNews,
    isAdmin,
    refreshAll,
    updateMarketNews,
    deleteMarketNews,
  } = useApp();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "club" ? "club" : "market";

  const [category, setCategory] = useState<"All" | MarketNewsCategory>("All");
  const [search, setSearch] = useState("");
  const [clubCat, setClubCat] = useState("All");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("finclub_last_seen_news_at", new Date().toISOString());
    } catch {
      // ignore storage errors
    }
  }, [announcements.length, marketNews.length]);

  const setTab = (tab: "market" | "club") => {
    setSearchParams({ tab }, { replace: true });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshAll();
      notify("News refreshed!");
    } catch {
      notify("Could not refresh news.", "error");
    } finally {
      setRefreshing(false);
    }
  };

  const discussInForum = (title: string, url: string, cat: MarketNewsCategory) => {
    const tagMap: Record<MarketNewsCategory, string> = {
      India: "Macro",
      Global: "Macro",
      Markets: "Markets",
      Macro: "Macro",
      Startups: "Investing",
      Crypto: "Crypto",
    };
    navigate("/forum", {
      state: {
        prefillTag: tagMap[cat] || "Markets",
        prefillBody: `ðŸ“° ${title}\n${url}\n\nWhat do you think? `,
      },
    });
  };

  const filteredNews = marketNews.filter((n) => {
    const matchCat = category === "All" || n.category === category;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      `${n.title} ${n.summary} ${n.source} ${n.takeaway}`.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const visibleAnnouncements = announcements
    .filter((a) => a.is_published)
    .filter((a) => (clubCat === "All" ? true : a.category === clubCat));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">News & Announcements</h1>
          <p className="text-sm text-slate-400">
            Live finance headlines and official FinClub updates.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[#25304D] bg-[#0e1424] p-1">
          <button
            onClick={() => setTab("market")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === "market"
                ? "bg-[#D4AF37] text-[#0B1020]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Market News
          </button>
          <button
            onClick={() => setTab("club")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === "club"
                ? "bg-[#D4AF37] text-[#0B1020]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Club Updates
          </button>
        </div>
      </div>

      {activeTab === "market" ? (
        <div className="space-y-4">
          <div className="card-panel space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  className="input-base pl-9"
                  placeholder="Search headlines, sources, or takeawaysâ€¦"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="btn-secondary shrink-0 px-3"
                title="Refresh news"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {NEWS_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    category === cat
                      ? "bg-[#D4AF37] text-[#0B1020]"
                      : "border border-slate-700 text-slate-300 hover:border-[#D4AF37]/60 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredNews.length === 0 ? (
            <EmptyState
              title={marketNews.length ? "No matching headlines" : "No market news yet"}
              description={
                marketNews.length
                  ? "Try clearing your search or choosing another category."
                  : "Headlines sync automatically from finance RSS feeds, or admins can add links in Admin Panel â†’ Manage News."
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredNews.map((n) => {
                const href = safeHttpUrl(n.url);
                const thumb = safeHttpUrl(n.image_url);
                return (
                  <article
                    key={n.id}
                    className={`card-panel flex flex-col gap-4 transition hover:border-[#D4AF37]/50 sm:flex-row ${
                      n.pinned ? "border-[#D4AF37]/60" : ""
                    }`}
                  >
                    {thumb && (
                      <img
                        src={thumb}
                        alt=""
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                        className="h-40 w-full shrink-0 rounded-xl bg-slate-900 object-cover sm:h-24 sm:w-32"
                      />
                    )}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        {n.pinned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37]/20 px-2 py-0.5 font-semibold text-[#F2D57E]">
                            <Pin className="h-3 w-3" /> Pinned
                          </span>
                        )}
                        <span className="font-semibold text-slate-200">{n.source}</span>
                        <span>Â· {timeAgo(n.published_at)}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-medium ${
                            NEWS_CAT_STYLE[n.category] || "bg-[#D4AF37]/15 text-[#F2D57E]"
                          }`}
                        >
                          {n.category}
                        </span>
                      </div>

                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block font-display text-base font-semibold leading-snug text-white transition hover:text-[#F2D57E]"
                        >
                          {n.title}
                        </a>
                      ) : (
                        <h3 className="font-display text-base font-semibold leading-snug text-white">
                          {n.title}
                        </h3>
                      )}

                      {n.summary && (
                        <p className="text-xs leading-relaxed text-slate-300">{n.summary}</p>
                      )}

                      {n.takeaway && (
                        <div className="rounded-r-lg border-l-2 border-[#D4AF37] bg-[#D4AF37]/10 px-3 py-2 text-xs text-slate-200 whitespace-pre-wrap">
                          <span className="font-semibold text-[#F2D57E]">Club Takeaway: </span>
                          {n.takeaway}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {href && (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 px-2.5 py-1 text-xs font-medium text-[#F2D57E] transition hover:bg-[#D4AF37]/15"
                          >
                            Read <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        <button
                          onClick={() => discussInForum(n.title, href || n.url, n.category)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 transition hover:border-[#D4AF37] hover:text-[#F2D57E]"
                        >
                          <MessageSquare className="h-3 w-3" /> Discuss
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={async () => {
                                await updateMarketNews(n.id, { pinned: !n.pinned });
                                notify(n.pinned ? "Unpinned." : "Pinned to top!");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 transition hover:border-[#D4AF37] hover:text-[#F2D57E]"
                            >
                              <Pin className="h-3 w-3" /> {n.pinned ? "Unpin" : "Pin"}
                            </button>
                            <button
                              onClick={async () => {
                                await deleteMarketNews(n.id);
                                notify("Article removed.");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs text-red-300 transition hover:bg-red-500/20"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              All Announcements
            </span>
            <select
              className="input-base w-44 py-1.5 text-xs"
              value={clubCat}
              onChange={(e) => setClubCat(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option>General</option>
              <option>Event</option>
              <option>Deadline</option>
              <option>Achievement</option>
              <option>Opportunity</option>
            </select>
          </div>

          {visibleAnnouncements.length === 0 ? (
            <EmptyState
              title="No announcements yet"
              description="Admins can publish updates from Admin Panel â†’ Manage News."
            />
          ) : (
            <div className="space-y-3">
              {visibleAnnouncements.map((a) => (
                <div key={a.id} className="card-panel flex items-start gap-4">
                  <div className="rounded-xl bg-blue-500/15 p-2.5 text-blue-300">
                    <Megaphone className="h-5 w-5" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-white">{a.title}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          ANNOUNCEMENT_CAT_STYLE[a.category] || "bg-[#D4AF37]/15 text-[#F2D57E]"
                        }`}
                      >
                        {a.category}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-slate-300">{a.body}</p>
                    {a.date_label && <div className="text-xs text-slate-500">{a.date_label}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
