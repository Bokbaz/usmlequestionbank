import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Brain, CirclePlay, Layers3, Zap } from "lucide-react";
import { PageHeader, Panel, SectionTitle } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarList } from "@/components/charts/bar-list";
import { ActivityCalendar } from "@/components/charts/calendar";
import { Stat, StatCell, StatRow } from "@/components/charts/stat";
import { effectivePlan, requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getArgoInputs, getInsights } from "@/lib/argo/data";
import { planAllows, TRIAL } from "@/lib/plans";
import { getStudyTrial, trialArgoReady } from "@/lib/study-trial";
import { ProgressBar } from "@/components/ui/misc";
import { SubmitButton } from "@/components/ui/submit-button";
import { quickStart, startArgoSession } from "@/app/actions/tests";
import type { DailyState } from "@/lib/daily/types";
import { daysUntil, formatSeconds, pct } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

function greeting() {
  const h = new Date().getUTCHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default async function DashboardPage() {
  const { profile } = await requireUser("/dashboard");
  if (profile && !profile.onboarded) redirect("/welcome");
  const plan = effectivePlan(profile);
  const supabase = await createClient();
  const [insights, testsRes, dailyRes, dueRes, completedRes, trial] = await Promise.all([
    getInsights(),
    supabase.from("tests").select("id, name, kind, mode, status, question_count, correct_count, answered_count, created_at, completed_at").order("created_at", { ascending: false }).limit(6),
    supabase.rpc("daily_today", { p_guest: null }),
    supabase.from("flashcards").select("id", { count: "exact", head: true }).lte("due_at", new Date().toISOString()),
    supabase.from("tests").select("id").eq("status", "completed").gt("answered_count", 0).limit(1),
    getStudyTrial(),
  ]);
  const tests = testsRes.data ?? [];
  const daily = dailyRes.data as DailyState | null;
  const active = tests.find((t) => t.status !== "completed");
  const answered = insights.totals.answered;
  const canStartArgo = planAllows(plan, "argo") || trialArgoReady(trial);
  const isNew = answered === 0;
  const daysToExam = profile?.exam_date ? daysUntil(profile.exam_date) : null;
  const name = profile?.display_name?.split(" ")[0] ?? "there";
  const examLabel = profile?.target_exam === "step2ck" ? "Step 2 CK" : profile?.target_exam === "step3" ? "Step 3" : "Step 1";
  if (!completedRes.error && !completedRes.data?.length) {
    return (
      <>
        <PageHeader eyebrow="Your study plan" title="Let’s build your study profile" description="Your first answers help ARGO see which topics need more practice." />
        <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Panel className="p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3 text-sm font-semibold">
              <span>Calibration progress</span>
              <span className="tabular">{Math.min(answered, TRIAL.calibration)} / {TRIAL.calibration}</span>
            </div>
            <ProgressBar value={100 * Math.min(answered, TRIAL.calibration) / TRIAL.calibration} className="mt-3" aria-label="Calibration progress" />
            <div className="mt-7 border-t border-border pt-6">
              <h2 className="text-xl font-bold">{active ? "Finish your study block" : "10-question diagnostic block"}</h2>
              <p className="mt-2 text-sm text-muted">{active ? `${active.question_count} questions · ${active.mode} mode` : `${examLabel} · Tutor mode · About 15 minutes`}</p>
              {active ? (
                <Button asChild size="lg" className="mt-5"><Link href={`/test/${active.id}`}>Resume block <ArrowRight className="size-4" aria-hidden /></Link></Button>
              ) : trial?.questions === 0 ? (
                <Button asChild size="lg" className="mt-5"><Link href="/study/upgrade">Continue with lifetime access</Link></Button>
              ) : (
                <form action={quickStart} className="mt-5">
                  <input type="hidden" name="count" value={TRIAL.blockSize} />
                  <input type="hidden" name="diagnostic" value="true" />
                  <SubmitButton size="lg">Start my first block <ArrowRight className="size-4" aria-hidden /></SubmitButton>
                </form>
              )}
            </div>
          </Panel>
          <Panel className="p-5 sm:p-7">
            <h2 className="text-[17px] font-bold">Your next milestones</h2>
            <ol className="mt-3 grid divide-y divide-border text-sm">
              {["Complete a practice block", "Discover your weakest subjects", "Complete an adaptive ARGO session"].map((milestone) => <li key={milestone} className="py-3">{milestone}</li>)}
            </ol>
            {trial && <p className="mt-3 text-sm font-semibold text-brand-strong">Free trial · {trial.questions} questions remaining</p>}
          </Panel>
        </div>
      </>
    );
  }
  const weakest = insights.systems
    .filter((s) => s.n > 0 && s.accuracy != null)
    .sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0))
    .slice(0, 6);
  const peerBySystem = new Map<number, number | null>();
  // getArgoInputs is request-cached: this reuses the performance_overview call getInsights made.
  const { overview } = await getArgoInputs();
  for (const s of ((overview as { by_system?: { id: number; peer_accuracy: number | null }[] } | null)?.by_system ?? [])) peerBySystem.set(s.id, s.peer_accuracy);

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${name}`}
        description={
          <>
            {examLabel}
            {daysToExam != null && daysToExam >= 0 ? ` in ${daysToExam} ${daysToExam === 1 ? "day" : "days"}` : ""}
            {insights.studyStreak > 1 ? ` · ${insights.studyStreak}-day study streak` : ""}
          </>
        }
        actions={
          <>
            <Button asChild variant="secondary">
              <Link href="/qbank">Create test</Link>
            </Button>
            {canStartArgo && (!trial || answered >= TRIAL.calibration) && (
              <form action={startArgoSession}>
                <SubmitButton><Brain className="size-4" /> Start ARGO session</SubmitButton>
              </form>
            )}
          </>
        }
      />

      {trial && (
        <Panel className="mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h2 className="font-bold">{answered < TRIAL.calibration && trial.questions > 0 ? "Keep building your study profile" : "Your study trial"}</h2>
            <p className="mt-1 text-sm text-muted">
              {Math.min(answered, TRIAL.calibration)} / {TRIAL.calibration} calibration answers · {trial.questions} trial questions · {trial.sessions} ARGO sessions remaining
            </p>
          </div>
          {!active && answered < TRIAL.calibration && trial.questions > 0 ? (
            <form action={quickStart}>
              <input type="hidden" name="count" value={Math.min(trial.questions, TRIAL.blockSize, TRIAL.calibration - answered)} />
              <SubmitButton>Continue calibration</SubmitButton>
            </form>
          ) : !canStartArgo && (
            <Button asChild><Link href="/study/upgrade">Continue with lifetime access</Link></Button>
          )}
        </Panel>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid content-start gap-6">
          <Panel>
            <div className="border-b border-border px-5 py-3.5">
              <h2 className="text-[15px] font-[700]">Today</h2>
            </div>
            <ul className="divide-y divide-border">
              {active && (
                <TodayRow
                  icon={<CirclePlay className="size-[18px] text-brand-strong" />}
                  title={active.status === "suspended" ? "Resume your suspended block" : "Continue your block"}
                  body={`${active.name ?? (active.kind === "argo" ? "ARGO session" : "Custom block")} · ${active.question_count} questions · ${active.mode}`}
                  action={
                    <Button asChild size="sm">
                      <Link href={`/test/${active.id}`}>Resume</Link>
                    </Button>
                  }
                />
              )}
              {daily?.available && (
                <TodayRow
                  icon={<Zap className="size-[18px] text-gold-ink" />}
                  title={`Daily Challenge #${daily.number}`}
                  body={
                    daily.state === "done" && daily.payload?.result
                      ? daily.payload.result.is_correct
                        ? `Correct in ${formatSeconds(daily.payload.result.time_ms)} · rank #${daily.payload.result.rank.toLocaleString()} of ${daily.payload.result.players.toLocaleString()}`
                        : "Missed today. Review the explanation and come back tomorrow."
                      : `${daily.system ?? "Mixed"} · ultra hard · 2 minutes · ${daily.players.toLocaleString()} played`
                  }
                  action={
                    <Button asChild size="sm" variant={daily.state === "done" ? "secondary" : "primary"}>
                      <Link href="/daily">{daily.state === "done" ? "Review" : daily.state === "started" ? "Finish" : "Play"}</Link>
                    </Button>
                  }
                />
              )}
              <TodayRow
                icon={<Brain className="size-[18px] text-brand-strong" />}
                title={isNew ? "ARGO is waiting for data" : insights.weaknesses[0] ? `Weakest right now: ${insights.weaknesses[0].name}` : "ARGO"}
                body={
                  isNew
                    ? "Answer your first 20 questions and ARGO will map your strengths and weaknesses."
                    : insights.weaknesses[0]
                      ? insights.weaknesses[0].reasons.join(" · ")
                      : "Keep answering to sharpen your model."
                }
                action={
                  <Button asChild size="sm" variant="secondary">
                    <Link href="/argo">Open ARGO</Link>
                  </Button>
                }
              />
              {(dueRes.count ?? 0) > 0 && (
                <TodayRow
                  icon={<Layers3 className="size-[18px] text-muted" />}
                  title={`${dueRes.count} flashcards due`}
                  body="Spaced review takes about a minute per ten cards."
                  action={
                    <Button asChild size="sm" variant="secondary">
                      <Link href="/flashcards">Review</Link>
                    </Button>
                  }
                />
              )}
            </ul>
          </Panel>

          <StatRow>
            <StatCell>
              <Stat label="Answered" value={insights.totals.firstAttempts.toLocaleString()} context={`${insights.totals.omitted} omitted`} />
            </StatCell>
            <StatCell>
              <Stat
                label="Accuracy"
                value={pct(insights.totals.accuracy)}
                context={insights.peerAccuracy != null ? `All users ${pct(insights.peerAccuracy)}` : "Peer average appears with more users"}
              />
            </StatCell>
            <StatCell>
              <Stat label="Percentile" value={insights.percentile != null ? `${insights.percentile}th` : "–"} context={insights.percentile != null ? `Among ${insights.peerCount} active users` : "Needs 20 answers"} />
            </StatCell>
            <StatCell>
              <Stat label="ARGO readiness" value={Math.round(insights.readiness)} context={answered <= TRIAL.calibration ? "Provisional estimate" : "Blueprint-weighted mastery, 0 to 100"} />
            </StatCell>
          </StatRow>
          <BarList
            title="Weakest systems"
            subtitle="First-attempt accuracy; the tick shows all users"
            rows={weakest.map((s) => ({ label: s.name, value: s.accuracy, n: s.n, peer: peerBySystem.get(s.id) ?? null }))}
            showPeers
          />
        </div>

        <div className="grid content-start gap-6">
          <Panel>
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="text-[15px] font-[700]">Recent tests</h2>
              <Link href="/tests" className="text-[13px] font-semibold text-brand-strong hover:underline">
                All tests
              </Link>
            </div>
            {tests.length === 0 ? (
              <p className="px-5 py-6 text-[14px] text-muted">Your blocks will appear here.</p>
            ) : (
              <ul className="divide-y divide-border">
                {tests.slice(0, 5).map((t) => {
                  const score = t.status === "completed" && t.question_count ? Math.round((100 * (t.correct_count ?? 0)) / t.question_count) : null;
                  return (
                    <li key={t.id}>
                      <Link href={t.status === "completed" ? `/tests/${t.id}` : `/test/${t.id}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-panel">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold">{t.name ?? (t.kind === "argo" ? "ARGO session" : "Custom block")}</p>
                          <p className="text-[12.5px] text-muted">
                            {new Date(t.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })} · {t.question_count} q · {t.mode}
                          </p>
                        </div>
                        {score != null ? (
                          <span className="tabular text-[15px] font-[700]">{score}%</span>
                        ) : (
                          <Badge tone="brand">{t.status === "suspended" ? "Suspended" : "In progress"}</Badge>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
          <ActivityCalendar days={insights.calendar} />
          {!isNew && insights.dueForReview.length > 0 && (
            <Panel className="p-5">
              <SectionTitle>Fading from memory</SectionTitle>
              <ul className="grid gap-2">
                {insights.dueForReview.slice(0, 4).map((w) => (
                  <li key={w.refId} className="flex items-center justify-between gap-3 text-[14px]">
                    <span className="truncate">{w.name}</span>
                    <span className="tabular text-[12.5px] text-muted">{Math.round(w.recall * 100)}% recall</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}

function TodayRow({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: React.ReactNode; action: React.ReactNode }) {
  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-[8px] bg-panel">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[14.5px] font-semibold">{title}</p>
        <p className="mt-0.5 line-clamp-2 text-[13px] text-muted">{body}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </li>
  );
}
