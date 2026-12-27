'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Radio, Sparkles, Trophy } from 'lucide-react';
import { ballLabel } from '@/lib/format';
import type { BallChip, BallEvent, MatchCard, MatchSummary } from '@/lib/types';
import { TeamFlag } from './TeamFlag';
import { winProbability } from './WinProbability';

const TEAM_COLORS: Record<string, { accent: string; wash: string; glow: string; border: string }> = {
  IND: { accent: '#FF9933', wash: 'rgba(255,153,51,0.12)', glow: 'rgba(255,153,51,0.22)', border: 'rgba(255,153,51,0.28)' },
  AUS: { accent: '#F6C445', wash: 'rgba(246,196,69,0.12)', glow: 'rgba(246,196,69,0.2)', border: 'rgba(246,196,69,0.28)' },
  ENG: { accent: '#E34B5F', wash: 'rgba(227,75,95,0.12)', glow: 'rgba(227,75,95,0.2)', border: 'rgba(227,75,95,0.28)' },
  PAK: { accent: '#55C58A', wash: 'rgba(85,197,138,0.12)', glow: 'rgba(85,197,138,0.2)', border: 'rgba(85,197,138,0.28)' },
  NZ: { accent: '#8AB4F8', wash: 'rgba(138,180,248,0.12)', glow: 'rgba(138,180,248,0.2)', border: 'rgba(138,180,248,0.28)' },
  SA: { accent: '#55C58A', wash: 'rgba(85,197,138,0.12)', glow: 'rgba(85,197,138,0.2)', border: 'rgba(85,197,138,0.28)' },
  SL: { accent: '#D889A2', wash: 'rgba(216,137,162,0.12)', glow: 'rgba(216,137,162,0.2)', border: 'rgba(216,137,162,0.28)' },
  BAN: { accent: '#F06470', wash: 'rgba(240,100,112,0.12)', glow: 'rgba(240,100,112,0.2)', border: 'rgba(240,100,112,0.28)' },
  WI: { accent: '#D98BB7', wash: 'rgba(217,139,183,0.12)', glow: 'rgba(217,139,183,0.2)', border: 'rgba(217,139,183,0.28)' },
};

const DEFAULT_TEAM_COLOR = {
  accent: '#B8C6D9',
  wash: 'rgba(184,198,217,0.1)',
  glow: 'rgba(184,198,217,0.18)',
  border: 'rgba(184,198,217,0.24)',
};

function StadiumIllustration() {
  return (
    <svg
      viewBox="0 0 680 360"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="Field map with striped turf, a central cricket pitch, wickets at both ends, a bat, and a ball"
    >
      <defs>
        <linearGradient id="field-grass" x1="0" y1="0" x2="0.9" y2="1">
          <stop stopColor="#71974f" />
          <stop offset="1" stopColor="#315b36" />
        </linearGradient>
        <linearGradient id="pitch-clay" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#e6c997" />
          <stop offset=".5" stopColor="#cda66f" />
          <stop offset="1" stopColor="#a98152" />
        </linearGradient>
        <linearGradient id="bat-wood" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#f2d49a" />
          <stop offset="1" stopColor="#a96f3c" />
        </linearGradient>
        <linearGradient id="ball-leather" x1=".2" y1="0" x2=".8" y2="1">
          <stop stopColor="#f07053" />
          <stop offset=".55" stopColor="#b8372b" />
          <stop offset="1" stopColor="#6f211e" />
        </linearGradient>
        <pattern id="grass-stripes" width="92" height="92" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
          <rect width="46" height="92" fill="#a4bc68" opacity=".19" />
          <rect x="46" width="46" height="92" fill="#153f2b" opacity=".1" />
        </pattern>
        <clipPath id="oval-ground">
          <ellipse cx="340" cy="204" rx="326" ry="151" />
        </clipPath>
        <filter id="field-shadow" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#14291c" floodOpacity=".38" />
        </filter>
      </defs>

      <rect width="680" height="360" fill="#142d24" />
      <path d="M0 0h680v89q-170-22-340 0T0 89z" fill="#24372f" />
      <path d="M0 22q170-18 340 0t340 0M0 40q170-18 340 0t340 0M0 58q170-18 340 0t340 0" fill="none" stroke="#b8a37a" strokeWidth="2" opacity=".32" />
      <g fill="#d9c49a" opacity=".5">
        <circle cx="48" cy="18" r="2" /><circle cx="67" cy="30" r="2" /><circle cx="90" cy="14" r="2" /><circle cx="118" cy="33" r="2" />
        <circle cx="151" cy="18" r="2" /><circle cx="181" cy="32" r="2" /><circle cx="211" cy="14" r="2" /><circle cx="242" cy="29" r="2" />
        <circle cx="278" cy="17" r="2" /><circle cx="310" cy="32" r="2" /><circle cx="344" cy="15" r="2" /><circle cx="375" cy="31" r="2" />
        <circle cx="410" cy="17" r="2" /><circle cx="444" cy="32" r="2" /><circle cx="477" cy="15" r="2" /><circle cx="512" cy="30" r="2" />
        <circle cx="548" cy="17" r="2" /><circle cx="583" cy="32" r="2" /><circle cx="619" cy="15" r="2" /><circle cx="650" cy="30" r="2" />
      </g>
      <path d="M22 78q318-47 636 0" fill="none" stroke="#e6d4ae" strokeWidth="5" opacity=".42" />

      <g clipPath="url(#oval-ground)">
        <rect x="14" y="53" width="652" height="302" fill="url(#field-grass)" />
        <rect x="14" y="53" width="652" height="302" fill="url(#grass-stripes)" />
        <path d="M78 359 203 52M224 359 349 52M370 359 495 52M516 359 641 52" stroke="#d3df9d" strokeWidth="1" opacity=".13" />
        <ellipse cx="340" cy="204" rx="259" ry="112" fill="none" stroke="#f1edda" strokeWidth="2" opacity=".68" />
        <ellipse cx="340" cy="204" rx="172" ry="73" fill="none" stroke="#f1edda" strokeWidth="1.5" strokeDasharray="5 7" opacity=".36" />
        <path d="M42 201q298-118 596 0M42 209q298 118 596 0" fill="none" stroke="#f1edda" strokeWidth="1" opacity=".22" />

        <path d="M183 260 432 96l76 33-250 176z" fill="#694d32" opacity=".38" transform="translate(0 5)" filter="url(#field-shadow)" />
        <path d="M183 260 432 96l76 33-250 176z" fill="url(#pitch-clay)" stroke="#f3dfb7" strokeWidth="1.5" />
        <path d="M195 260 436 101m-26 218 242-159" fill="none" stroke="#f1d7a7" strokeWidth="1" opacity=".45" />
        <g fill="none" stroke="#fff7df" strokeWidth="2.2" strokeLinecap="round" opacity=".96">
          <path d="m195 259 29 15 16-10m-45-5 12 21m-12-21 21-14" />
          <path d="m432 96 31 13 17-11m-48-2 13 22m-13-22 22-15" />
          <path d="m203 254 29 16m208-176 31 15" strokeWidth="1.4" />
        </g>

        <g filter="url(#field-shadow)" strokeLinecap="round">
          <path d="m211 251 1-24m7 28 1-24m7 28 1-24" stroke="#f4d39a" strokeWidth="4" />
          <path d="m210 227 12 3m-12 3 12 3" stroke="#fff0c8" strokeWidth="2" />
          <path d="m452 113 1-22m7 25 1-22m7 25 1-22" stroke="#f4d39a" strokeWidth="3.5" />
          <path d="m451 91 12 3m-12 3 12 3" stroke="#fff0c8" strokeWidth="1.8" />
        </g>

        <g transform="translate(270 225) rotate(-34) scale(.65)" filter="url(#field-shadow)">
          <rect x="-4" y="-51" width="8" height="29" rx="3" fill="#8a5938" />
          <path d="M-4-25Q-13-19-13 5v32q13 9 26 0V5q0-24-9-30z" fill="url(#bat-wood)" stroke="#f6e0b4" strokeWidth="1.5" />
          <path d="M0-22v59" stroke="#986945" strokeWidth="1.2" opacity=".65" />
          <path d="M-8 27q8 4 16 0" stroke="#855337" strokeWidth="1" opacity=".65" />
        </g>
        <g transform="translate(248 236)" filter="url(#field-shadow)">
          <circle r="9" fill="url(#ball-leather)" stroke="#f3a38a" strokeWidth="1" />
          <path d="M-5-7q8 7 10 14M-9-2q7 2 13 8" fill="none" stroke="#f4d7c2" strokeWidth="1" opacity=".9" />
          <circle cx="-3" cy="-4" r="2" fill="#fff" opacity=".28" />
        </g>

        <g fill="#f4e7c8" stroke="#25482f" strokeWidth="3">
          <circle cx="147" cy="153" r="6" /><circle cx="263" cy="119" r="6" /><circle cx="364" cy="148" r="6" />
          <circle cx="517" cy="185" r="6" /><circle cx="429" cy="238" r="6" /><circle cx="316" cy="246" r="6" />
        </g>
        <g fill="#f8f2df" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="700" letterSpacing=".5">
          <text x="120" y="147">SLIP</text><text x="235" y="111">COVER</text><text x="369" y="143">MID-OFF</text>
          <text x="525" y="189">MID-ON</text><text x="437" y="252">SQUARE LEG</text><text x="277" y="260">LONG-ON</text>
        </g>
      </g>
      <ellipse cx="340" cy="204" rx="326" ry="151" fill="none" stroke="#d4c59d" strokeWidth="2" opacity=".72" />
    </svg>
  );
}

function chipTone(chip: BallChip): string {
  if (chip.isWicket) return 'bg-crimson text-white shadow-[0_0_16px_rgba(244,63,94,0.45)]';
  if (chip.runs >= 6) return 'bg-gold text-obsidian shadow-[0_0_14px_rgba(245,158,11,0.4)]';
  if (chip.runs >= 4) return 'bg-gold/85 text-obsidian';
  if (!chip.isLegal) return 'border border-crimson/40 bg-crimson/15 text-crimson';
  if (chip.runs === 0) return 'bg-white/[0.08] text-muted';
  return 'border border-turf/30 bg-turf/15 text-turf';
}

export function BroadcastHero({
  match,
  summary,
  balls,
}: {
  match: MatchCard | null;
  summary: MatchSummary | null;
  balls: BallEvent[];
}) {
  const home = match?.teams[0];
  const away = match?.teams[1];
  const homeColor = TEAM_COLORS[home?.code ?? ''] ?? DEFAULT_TEAM_COLOR;
  const awayColor = TEAM_COLORS[away?.code ?? ''] ?? DEFAULT_TEAM_COLOR;
  const odds = summary ? winProbability(summary) : null;
  const latest = balls[balls.length - 1];
  const legalBalls = summary ? Number(summary.overs.split('.')[0] || 0) * 6 + Number(summary.overs.split('.')[1] || 0) : 0;
  const need = summary?.target != null ? Math.max(0, summary.target - summary.runs) : null;
  const ballsLeft = Math.max(0, 120 - legalBalls);
  const requiredRate = need !== null && ballsLeft > 0 ? (need / ballsLeft) * 6 : null;
  const projected = summary && legalBalls > 0 ? Math.round((summary.runs / legalBalls) * 120) : null;
  const equation = summary
    ? summary.target !== null
      ? `${summary.battingTeam.code} need ${need} runs in ${ballsLeft} balls`
      : `${summary.battingTeam.code} ${summary.runs}/${summary.wickets} (${summary.overs} ov) · CRR ${summary.runRate.toFixed(2)}`
    : 'Connecting to the live feed…';
  const chips = summary?.currentOver ?? [];
  const commentary = latest
    ? latest.commentary ?? `${latest.bowler} to ${latest.batsman} — ${latest.isWicket ? 'OUT!' : `${latest.runs} run${latest.runs === 1 ? '' : 's'}`}`
    : 'The next ball is coming up at Wankhede.';

  const stats = [
    { label: 'Run rate', value: summary ? summary.runRate.toFixed(2) : '—', tone: 'text-turf' },
    { label: 'Target', value: summary?.target ? String(summary.target) : '—', tone: 'text-gold' },
    { label: 'Need', value: need !== null ? `${need}` : '—', hint: need !== null ? `${ballsLeft} balls` : undefined, tone: 'text-ink' },
    { label: 'Req. rate', value: requiredRate !== null ? requiredRate.toFixed(2) : projected ? String(projected) : '—', hint: requiredRate !== null ? undefined : 'projected', tone: 'text-ink' },
  ];

  return (
    <section
      className="glass glass-edge relative isolate overflow-hidden rounded-[28px] px-4 py-5 sm:px-6 sm:py-7"
      aria-labelledby="hero-title"
    >
      {/* Aurora floodlights */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -left-28 -top-40 h-[26rem] w-[26rem] animate-aurora rounded-full blur-[110px]" style={{ backgroundColor: homeColor.glow }} />
        <div className="absolute -right-24 -top-28 h-80 w-80 animate-aurora rounded-full blur-[100px] [animation-delay:-6s]" style={{ backgroundColor: awayColor.glow }} />
        <div className="absolute bottom-[-8rem] left-1/3 h-72 w-72 rounded-full bg-turf/10 blur-[90px]" />
        <div
          className="absolute inset-0 opacity-[0.05] [mask-image:radial-gradient(circle_at_30%_20%,#000,transparent_75%)]"
          style={{ backgroundImage: 'linear-gradient(rgb(255 255 255 / 0.6) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.6) 1px, transparent 1px)', backgroundSize: '46px 46px' }}
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-obsidian/70 to-transparent" />
      </div>

      {/* Broadcast top line */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="chip border border-crimson/30 bg-crimson/10 pl-2 pr-3 text-crimson">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-crimson/70" />
            <span className="relative h-2 w-2 rounded-full bg-crimson" />
          </span>
          <span className="font-bold tracking-[0.14em]">LIVE BROADCAST</span>
          <span className="text-crimson/40">/</span>
          <span className="max-w-[46vw] truncate font-medium text-crimson/85 sm:max-w-none">{match?.venue ?? 'Wankhede Stadium, Mumbai'}</span>
        </span>
        <span className="kicker hidden sm:block">
          {match?.format ?? 'T20'} · Demo broadcast · AI commentary
        </span>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-stretch lg:gap-6">
        {/* Left: title + scoreline */}
        <div className="min-w-0">
          <p className="kicker flex items-center gap-1.5 text-ink/70">
            <Sparkles className="h-3 w-3" /> Match of the day
          </p>
          <h1
            id="hero-title"
            className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 font-display tracking-tight sm:gap-3"
          >
            <span className="flex min-w-0 items-center gap-2 sm:gap-3">
              <TeamFlag code={home?.code ?? 'IND'} name={home?.name ?? 'India'} size={48} className="rounded-md shadow-lg" />
              <span className="min-w-0">
                <span className="block truncate text-xl font-black leading-tight sm:text-3xl" style={{ color: homeColor.accent }}>
                  {home?.name ?? 'India'}
                </span>
                <span className="mt-0.5 block text-[10px] font-bold tracking-[0.2em] text-muted sm:text-xs">
                  {home?.code ?? 'IND'}
                </span>
              </span>
            </span>
            <span className="rounded-full border border-white/10 bg-obsidian/55 px-2.5 py-1 text-[10px] font-black tracking-[0.18em] text-muted sm:px-3 sm:text-xs">
              VS
            </span>
            <span className="flex min-w-0 items-center justify-end gap-2 text-right sm:gap-3">
              <span className="min-w-0">
                <span className="block truncate text-xl font-black leading-tight sm:text-3xl" style={{ color: awayColor.accent }}>
                  {away?.name ?? 'Australia'}
                </span>
                <span className="mt-0.5 block text-[10px] font-bold tracking-[0.2em] text-muted sm:text-xs">
                  {away?.code ?? 'AUS'}
                </span>
              </span>
              <TeamFlag code={away?.code ?? 'AUS'} name={away?.name ?? 'Australia'} size={48} className="rounded-md shadow-lg" />
            </span>
          </h1>
          <p className="mt-2 max-w-md truncate text-xs font-medium text-muted sm:text-sm">
            {match?.format ?? 'T20'} match
            <span className="mx-1.5 text-muted/40">·</span>
            <span className="text-ink/70">{match?.venue ?? 'Wankhede Stadium, Mumbai'}</span>
          </p>

          {/* Team score rows */}
          <div className="mt-5 space-y-2.5">
            {(match?.teams ?? []).slice(0, 2).map((team) => {
              const batting = summary?.battingTeam.code === team.code;
              const teamColor = TEAM_COLORS[team.code] ?? DEFAULT_TEAM_COLOR;
              return (
                <div
                  key={team.name}
                  className="relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3.5 py-3 transition"
                  style={{
                    borderColor: teamColor.border,
                    background: `linear-gradient(100deg, ${teamColor.wash}, rgba(255,255,255,0.015) 72%)`,
                    boxShadow: batting ? `inset 0 1px 0 rgba(255,255,255,0.06), 0 8px 26px -20px ${teamColor.glow}` : undefined,
                  }}
                >
                  <span className="absolute inset-y-2 left-0 w-[3px] rounded-full" style={{ backgroundColor: teamColor.accent }} aria-hidden="true" />
                  <TeamFlag code={team.code} name={team.name} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold tracking-tight">{team.name}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                      {team.code}
                      {batting && <span className="ml-1.5" style={{ color: teamColor.accent }}>· batting</span>}
                    </p>
                  </div>
                  <motion.span
                    key={`${team.code}-${team.score}`}
                    initial={{ opacity: 0.35, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 480, damping: 26 }}
                    className="tnum shrink-0 font-display text-2xl font-black tracking-tight sm:text-3xl"
                    style={{ color: teamColor.accent }}
                  >
                    {team.score}
                  </motion.span>
                  <span className="w-11 shrink-0 text-right text-[11px] font-medium text-muted tnum">({team.overs})</span>
                </div>
              );
            })}
          </div>

          {(summary?.currentBatters.length || summary?.currentBowler) ? (
            <div className="mt-3 rounded-2xl border border-white/[0.08] bg-obsidian/35 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted">Players in action</p>
                <span className="text-[9px] font-semibold uppercase tracking-wider text-ink/60">
                  {summary?.battingTeam.name} batting
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="flex min-w-0 items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2">
                  <TeamFlag code={summary?.battingTeam.code ?? home?.code ?? 'IND'} size={24} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[9px] font-semibold uppercase tracking-wider text-muted">At the crease</p>
                    <p className="truncate text-xs font-bold">
                      {summary?.currentBatters.map((batter) => batter.name).join(' · ') || 'Waiting for batters'}
                    </p>
                  </div>
                  <span className="shrink-0 text-[9px] font-bold text-ink/70">
                    {summary?.currentBatters.map((batter) => `${batter.runs}(${batter.balls})`).join(' / ')}
                  </span>
                </div>
                <div className="flex min-w-0 items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2">
                  <TeamFlag code={summary?.bowlingTeam.code ?? away?.code ?? 'AUS'} size={24} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[9px] font-semibold uppercase tracking-wider text-muted">Bowling</p>
                    <p className="truncate text-xs font-bold">{summary?.currentBowler?.name ?? 'Bowler warming up'}</p>
                  </div>
                  {summary?.currentBowler && (
                    <span className="shrink-0 text-right text-[9px] font-bold text-ink/70 tnum">
                      {summary.currentBowler.wickets}/{summary.currentBowler.runs}
                      <span className="block font-medium text-muted">{summary.currentBowler.overs} ov</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-obsidian/50 px-3 py-1.5 text-xs font-semibold tnum backdrop-blur">
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-turf" />
              <span className="truncate">{equation}</span>
            </span>
            {summary?.paused && (
              <span className="chip border border-gold/30 bg-gold/10 text-gold">PAUSED</span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/match/demo" className="btn-primary group px-4 py-2.5 text-sm">
              <Radio className="h-4 w-4" /> Watch live match centre
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link href="/match/demo?tab=predict" className="btn-ghost px-4 py-2.5 text-sm">
              <Trophy className="h-4 w-4 text-gold" /> Quick predict
            </Link>
          </div>
        </div>

        {/* Right: live mini-broadcast card */}
        <div className="relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-obsidian/55 p-4 backdrop-blur-xl">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-turf/50 to-transparent" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-crimson">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-crimson" /> Pitch &amp; field map
            </span>
            <span className="text-[10px] text-muted tnum">{summary ? `${summary.overs} overs` : 'waiting'}</span>
          </div>

          <div className="relative mt-3 h-44 overflow-hidden rounded-xl border border-ink/15 shadow-[0_14px_34px_-20px_rgba(0,0,0,0.8)] sm:h-52 lg:h-56">
            <StadiumIllustration />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10271e]/70 via-transparent to-[#10271e]/20" />
            <span className="absolute left-2.5 top-2.5 rounded-sm border border-white/20 bg-[#10271e]/80 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#FFF9EF] backdrop-blur">
              {home?.code ?? 'IND'} <span className="text-[#F2C36B]">vs</span> {away?.code ?? 'AUS'}
            </span>
            <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-sm bg-[#10271e]/80 px-2 py-1 text-[10px] font-semibold text-white drop-shadow backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d9bd7c]" />
              {match?.venue ?? 'Wankhede Stadium, Mumbai'}
            </span>
            <span className="absolute bottom-2.5 right-2.5 rounded-sm border border-white/20 bg-[#10271e]/75 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur">
              22 yards · Field map
            </span>
          </div>

          {odds ? (
            <div className="mt-4">
              <div className="flex items-center justify-between text-[10px] font-bold tnum">
                <span className="text-turf">{summary?.battingTeam.code} {odds.batting}%</span>
                <span className="kicker text-[9px] tracking-[0.2em]">Win probability</span>
                <span className="text-gold">{summary?.bowlingTeam.code} {odds.bowling}%</span>
              </div>
              <div className="mt-1.5 flex h-2.5 overflow-hidden rounded-full border border-white/[0.07] bg-white/[0.07]">
                <motion.span
                  className="h-full bg-gradient-to-r from-turf/70 to-turf"
                  initial={false}
                  animate={{ width: `${odds.batting}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                />
                <span className="h-full flex-1 bg-gradient-to-r from-gold/70 to-gold" />
              </div>
            </div>
          ) : (
            <div className="mt-4 h-2.5 animate-pulse rounded-full bg-white/[0.06]" />
          )}

          <div className="mt-4 flex items-center gap-2">
            <span className="shrink-0 text-[9px] font-bold uppercase tracking-[0.16em] text-muted">This over</span>
            <div className="flex flex-1 items-center gap-1.5 overflow-x-auto scrollbar-thin">
              {chips.length === 0 && <span className="text-[10px] text-muted">New over</span>}
              <AnimatePresence initial={false}>
                {chips.map((chip, index) => (
                  <motion.span
                    key={`${index}-${chip.label}`}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tnum ${chipTone(chip)}`}
                  >
                    {chip.label}
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-3 min-h-[42px] rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2">
            <AnimatePresence mode="wait">
              <motion.p
                key={latest?.seq ?? 'idle'}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.22 }}
                className="line-clamp-2 text-[11px] leading-snug text-ink/85"
              >
                <span className="mr-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded bg-turf/20 px-1 text-[9px] font-bold text-turf tnum">
                  {latest ? ballLabel(latest) : '—'}
                </span>
                {commentary}
              </motion.p>
            </AnimatePresence>
          </div>

          <p className="mt-2 flex items-center gap-1 text-[9px] font-medium text-muted/80">
            <Sparkles className="h-2.5 w-2.5 text-turf" /> AI commentary · template fallback ready
          </p>
        </div>
      </div>

      {/* Premium stat strip */}
      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/[0.07] pt-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2">
            <p className="kicker text-[9px] tracking-[0.18em]">{stat.label}</p>
            <p className={`mt-0.5 font-display text-xl font-black leading-none tnum ${stat.tone}`}>{stat.value}</p>
            {stat.hint && <p className="mt-0.5 text-[9px] text-muted">{stat.hint}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
