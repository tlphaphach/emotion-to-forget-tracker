"use client";

import { useMemo, useState } from "react";
import styles from "@/components/admin/AdminDashboard.module.css";
import { EmotionSticker } from "@/components/stickers/EmotionSticker";
import { EMOTION_LIST, EMOTION_MAP } from "@/lib/emotions";
import { useLocale } from "@/lib/i18n/context";
import { formatTemplate } from "@/lib/i18n/dictionaries";
import {
  buildEmotionBreakdown,
  buildForgetRateSummary,
  buildTopCulprits,
  buildTrendBuckets,
  filterEventsByPeriod,
  getPeriodRange,
  shiftAnchorDate,
} from "@/lib/stats";
import type { EmotionType, StatsPeriod, UpsetEvent } from "@/lib/types";

interface StatisticsViewProps {
  events: UpsetEvent[];
  onSelectEvent: (event: UpsetEvent) => void;
}

const PERIODS: readonly StatsPeriod[] = ["week", "month", "year", "decade"];

export function StatisticsView({ events, onSelectEvent }: StatisticsViewProps) {
  const { locale, dict } = useLocale();
  const [period, setPeriod] = useState<StatsPeriod>("month");
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [emotionFilter, setEmotionFilter] = useState<EmotionType | "all">("all");
  const [hoveredBucketKey, setHoveredBucketKey] = useState<string | null>(null);

  const range = useMemo(
    () => getPeriodRange(period, anchorDate, locale),
    [period, anchorDate, locale]
  );

  const periodEvents = useMemo(
    () => filterEventsByPeriod(events, period, anchorDate),
    [events, period, anchorDate]
  );

  const filteredEvents = useMemo(
    () =>
      emotionFilter === "all"
        ? periodEvents
        : periodEvents.filter((ev) => ev.emotion === emotionFilter),
    [periodEvents, emotionFilter]
  );

  const buckets = useMemo(
    () => buildTrendBuckets(filteredEvents, period, anchorDate, locale),
    [filteredEvents, period, anchorDate, locale]
  );

  const breakdown = useMemo(
    () => buildEmotionBreakdown(periodEvents),
    [periodEvents]
  );

  const forgetSummary = useMemo(
    () => buildForgetRateSummary(filteredEvents),
    [filteredEvents]
  );

  const culprits = useMemo(
    () => buildTopCulprits(filteredEvents),
    [filteredEvents]
  );

  const maxBucketTotal = Math.max(1, ...buckets.map((b) => b.total));
  const topEmotion = breakdown[0]?.count ? breakdown[0].emotion : null;
  const topCulprit = culprits[0] ?? null;

  const activeBucket = hoveredBucketKey
    ? buckets.find((b) => b.key === hoveredBucketKey) ?? null
    : null;

  // Chart dimensions
  const barSlot = period === "month" ? 24 : period === "week" ? 68 : 48;
  const barWidth = period === "month" ? 16 : period === "week" ? 40 : 30;
  const svgWidth = Math.max(360, buckets.length * barSlot + 48);
  const svgHeight = 205;
  const plotBottom = 168;
  const plotHeight = 138;

  return (
    <section className={`comic-panel ${styles.panel}`}>
      <div className={styles.statsControls}>
        <div
          className={styles.periodToggle}
          role="group"
          aria-label="Stats period"
        >
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              id={`stats-period-${p}`}
              onClick={() => {
                setPeriod(p);
                setHoveredBucketKey(null);
              }}
              className={`${styles.periodBtn} ${period === p ? styles.periodActive : ""}`}
            >
              {dict.admin.stats.periods[p]}
            </button>
          ))}
        </div>

        <div className={styles.navControls}>
          <button
            type="button"
            id="stats-prev-range"
            onClick={() => {
              setAnchorDate((d) => shiftAnchorDate(d, period, -1));
              setHoveredBucketKey(null);
            }}
            className="comic-btn comic-btn-sm"
          >
            ←
          </button>
          <span className={styles.rangeLabel}>{range.label}</span>
          <button
            type="button"
            id="stats-next-range"
            onClick={() => {
              setAnchorDate((d) => shiftAnchorDate(d, period, 1));
              setHoveredBucketKey(null);
            }}
            className="comic-btn comic-btn-sm"
          >
            →
          </button>
          <button
            type="button"
            id="stats-today"
            onClick={() => setAnchorDate(new Date())}
            className="comic-btn comic-btn-cyan comic-btn-sm"
          >
            {dict.common.today}
          </button>
        </div>

        <select
          aria-label={dict.admin.review.emotionLabel}
          id="stats-emotion-filter"
          value={emotionFilter}
          onChange={(e) =>
            setEmotionFilter(e.target.value as EmotionType | "all")
          }
          className={`comic-select ${styles.userFilterSelect}`}
        >
          <option value="all">{dict.admin.stats.allEmotions}</option>
          {EMOTION_LIST.map((em) => (
            <option key={em.id} value={em.id}>
              {dict.emotions[em.id].label}
            </option>
          ))}
        </select>
      </div>

      {/* 4 Pop-Art KPI Cards */}
      <div className={styles.kpiGrid}>
        <div className={`halftone-yellow ${styles.kpiCard}`}>
          <p className={styles.kpiLabel}>{dict.admin.stats.kpiTotal}</p>
          <p className={styles.kpiValue}>{filteredEvents.length}</p>
        </div>
        <div className={`halftone-mint ${styles.kpiCard}`}>
          <p className={styles.kpiLabel}>{dict.admin.stats.kpiForgetRate}</p>
          <p className={styles.kpiValue}>
            {forgetSummary.forgetRateOfReviewed !== null
              ? `${forgetSummary.forgetRateOfReviewed}%`
              : dict.admin.stats.kpiNone}
          </p>
          <p className={styles.kpiSub}>
            {formatTemplate(dict.admin.stats.kpiReviewedOf, {
              forgotten: forgetSummary.forgotten,
              reviewed: forgetSummary.reviewedTotal,
            })}
          </p>
        </div>
        <div className={`halftone-cyan ${styles.kpiCard}`}>
          <p className={styles.kpiLabel}>{dict.admin.stats.kpiTopEmotion}</p>
          <p className={styles.kpiValue}>
            {topEmotion
              ? dict.emotions[topEmotion].label
              : dict.admin.stats.kpiNone}
          </p>
        </div>
        <div className={`halftone-pink ${styles.kpiCard}`}>
          <p className={styles.kpiLabel}>{dict.admin.stats.kpiTopCulprit}</p>
          <p className={styles.kpiValue}>
            {topCulprit ? topCulprit.displayName : dict.admin.stats.kpiNone}
          </p>
          {topCulprit ? (
            <p className={styles.kpiSub}>
              {topCulprit.count} ({topCulprit.percentage}%)
            </p>
          ) : null}
        </div>
      </div>

      {/* Stacked SVG Event Trends Chart */}
      <div className={styles.chartCard}>
        <h2 className={styles.cardTitle}>{dict.admin.stats.trendsTitle}</h2>
        <p className={styles.cardSubtitle}>{dict.admin.stats.trendsSubtitle}</p>

        {activeBucket ? (
          <div className={styles.tooltipBar}>
            <span>
              {activeBucket.label}: <strong>{activeBucket.total}</strong>
            </span>
            {EMOTION_LIST.filter((e) => activeBucket.byEmotion[e.id] > 0).map(
              (e) => (
                <span key={e.id}>
                  · {dict.emotions[e.id].label}: {activeBucket.byEmotion[e.id]}
                </span>
              )
            )}
          </div>
        ) : null}

        {filteredEvents.length === 0 ? (
          <div className={styles.emptyState}>{dict.admin.stats.noChartData}</div>
        ) : (
          <div className={styles.chartScroll}>
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              width="100%"
              style={{ minWidth: `${Math.min(svgWidth, 620)}px`, maxHeight: "235px" }}
              role="img"
              aria-label={dict.admin.stats.trendsTitle}
            >
              {/* Baseline */}
              <line
                x1="28"
                y1={plotBottom}
                x2={svgWidth - 12}
                y2={plotBottom}
                stroke="#111"
                strokeWidth="3"
              />
              {/* Mid gridline */}
              <line
                x1="28"
                y1={plotBottom - plotHeight / 2}
                x2={svgWidth - 12}
                y2={plotBottom - plotHeight / 2}
                stroke="#111"
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.3"
              />
              <text
                x="6"
                y={plotBottom - plotHeight + 6}
                fontSize="11"
                fontWeight="800"
                fill="#111"
              >
                {maxBucketTotal}
              </text>
              <text x="10" y={plotBottom} fontSize="11" fontWeight="800" fill="#111">
                0
              </text>

              {buckets.map((bucket, idx) => {
                const xCenter = 36 + idx * barSlot + barSlot / 2;
                const x = xCenter - barWidth / 2;
                let yCursor = plotBottom;
                const isSelected = hoveredBucketKey === bucket.key;
                const showTick =
                  period !== "month" || idx === 0 || (idx + 1) % 5 === 0 || bucket.total > 0;

                return (
                  <g
                    key={bucket.key}
                    style={{ cursor: bucket.total > 0 ? "pointer" : "default" }}
                    onMouseEnter={() => setHoveredBucketKey(bucket.key)}
                    onMouseLeave={() => setHoveredBucketKey(null)}
                    onClick={() =>
                      setHoveredBucketKey((prev) =>
                        prev === bucket.key ? null : bucket.key
                      )
                    }
                  >
                    {bucket.total === 0 ? (
                      <rect
                        x={x}
                        y={plotBottom - 3}
                        width={barWidth}
                        height={3}
                        fill="#111"
                        opacity="0.16"
                      />
                    ) : (
                      EMOTION_LIST.map((em) => {
                        const val = bucket.byEmotion[em.id];
                        if (val === 0) return null;
                        const segHeight = Math.max(
                          6,
                          (val / maxBucketTotal) * plotHeight
                        );
                        yCursor -= segHeight;
                        return (
                          <rect
                            key={em.id}
                            x={x}
                            y={yCursor}
                            width={barWidth}
                            height={segHeight}
                            fill={em.fill}
                            stroke="#111"
                            strokeWidth={isSelected ? "2.8" : "2"}
                          />
                        );
                      })
                    )}
                    {bucket.total > 0 ? (
                      <text
                        x={xCenter}
                        y={Math.max(14, yCursor - 5)}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="900"
                        fill="#111"
                      >
                        {bucket.total}
                      </text>
                    ) : null}
                    {showTick ? (
                      <text
                        x={xCenter}
                        y={plotBottom + 18}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill="#111"
                      >
                        {bucket.label}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        <div className={styles.legendRow}>
          {EMOTION_LIST.map((em) => (
            <span key={em.id} className={styles.legendItem}>
              <span
                className={styles.emotionDot}
                style={{ backgroundColor: em.fill, width: 12, height: 12 }}
              />
              {dict.emotions[em.id].label}
            </span>
          ))}
        </div>
      </div>

      {/* Emotion Breakdown + Forget Rate */}
      <div className={styles.statsSplit}>
        <div className={styles.chartCard} style={{ marginBottom: 0 }}>
          <h2 className={styles.cardTitle}>
            {dict.admin.stats.emotionBreakdownTitle}
          </h2>
          <div className={styles.breakdownList} style={{ marginTop: "0.75rem" }}>
            {breakdown.map((row) => {
              const meta = EMOTION_MAP[row.emotion];
              return (
                <div key={row.emotion} className={styles.breakdownRow}>
                  <div className={styles.breakdownHead}>
                    <span>{dict.emotions[row.emotion].label}</span>
                    <span>
                      {row.count} ({row.percentage}%)
                    </span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{
                        width: `${row.percentage}%`,
                        backgroundColor: meta.fill,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.chartCard} style={{ marginBottom: 0 }}>
          <h2 className={styles.cardTitle}>
            {dict.admin.stats.forgetRateTitle}
          </h2>
          <div style={{ marginTop: "0.9rem" }}>
            {forgetSummary.total === 0 ? (
              <div className={styles.emptyState}>
                {dict.admin.stats.forgetRateEmpty}
              </div>
            ) : (
              <>
                <div className={styles.forgetBarWrap}>
                  {forgetSummary.forgottenPercentOfTotal > 0 ? (
                    <div
                      className={styles.barFill}
                      style={{
                        width: `${forgetSummary.forgottenPercentOfTotal}%`,
                        backgroundColor: "#22E58B",
                      }}
                    />
                  ) : null}
                  {forgetSummary.stillRemembersPercentOfTotal > 0 ? (
                    <div
                      className={styles.barFill}
                      style={{
                        width: `${forgetSummary.stillRemembersPercentOfTotal}%`,
                        backgroundColor: "#FF2E4C",
                      }}
                    />
                  ) : null}
                  {forgetSummary.unreviewedPercentOfTotal > 0 ? (
                    <div
                      className={styles.barFill}
                      style={{
                        width: `${forgetSummary.unreviewedPercentOfTotal}%`,
                        backgroundColor: "#FFE600",
                      }}
                    />
                  ) : null}
                </div>
                <div className={styles.forgetLegend}>
                  <div
                    className={styles.forgetStatBox}
                    style={{ backgroundColor: "#D1FAE6" }}
                  >
                    <p className={styles.forgetStatNum}>
                      {forgetSummary.forgotten}
                    </p>
                    <p className={styles.forgetStatLbl}>
                      {dict.admin.review.statuses.forgotten}
                    </p>
                  </div>
                  <div
                    className={styles.forgetStatBox}
                    style={{ backgroundColor: "#FFD6DC" }}
                  >
                    <p className={styles.forgetStatNum}>
                      {forgetSummary.stillRemembers}
                    </p>
                    <p className={styles.forgetStatLbl}>
                      {dict.admin.review.statuses.still_remembers}
                    </p>
                  </div>
                  <div
                    className={styles.forgetStatBox}
                    style={{ backgroundColor: "#FFF5B8" }}
                  >
                    <p className={styles.forgetStatNum}>
                      {forgetSummary.unreviewed}
                    </p>
                    <p className={styles.forgetStatLbl}>
                      {dict.admin.review.statuses.unreviewed}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Top Culprits Leaderboard */}
      <div className={styles.chartCard}>
        <h2 className={styles.cardTitle}>
          {dict.admin.stats.topCulpritsTitle}
        </h2>
        <div style={{ marginTop: "0.75rem" }}>
          {culprits.length === 0 ? (
            <div className={styles.emptyState}>
              {dict.admin.stats.topCulpritsEmpty}
            </div>
          ) : (
            <div className={styles.breakdownList}>
              {culprits.slice(0, 6).map((c, idx) => (
                <div key={c.normalizedKey} className={styles.culpritRow}>
                  <div className={styles.culpritLeft}>
                    <span className={styles.culpritRank}>{idx + 1}</span>
                    <EmotionSticker emotion={c.topEmotion} size={34} />
                    <span className={styles.culpritName}>{c.displayName}</span>
                  </div>
                  <span className="comic-badge" style={{ backgroundColor: EMOTION_MAP[c.topEmotion].badgeBg }}>
                    {c.count} ({c.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clickable Filtered Event List */}
      <div className={styles.chartCard} style={{ marginBottom: 0 }}>
        <h2 className={styles.cardTitle}>{dict.admin.stats.eventListTitle}</h2>
        <p className={styles.cardSubtitle}>{dict.admin.stats.eventListHint}</p>

        {filteredEvents.length === 0 ? (
          <div className={styles.emptyState}>
            {dict.admin.stats.eventListEmpty}
          </div>
        ) : (
          <div className={styles.dayEventStack}>
            {filteredEvents.map((ev) => {
              const dtText = new Intl.DateTimeFormat(
                locale === "vi" ? "vi-VN" : "en-US",
                { dateStyle: "medium", timeStyle: "short" }
              ).format(new Date(ev.occurredAt));

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  className={styles.eventRowBtn}
                >
                  <EmotionSticker emotion={ev.emotion} size={44} />
                  <div className={styles.eventRowBody}>
                    <div className={styles.eventRowTop}>
                      <span className={styles.eventWho}>{ev.whoUpset}</span>
                      <span
                        className={`${styles.statusPill} ${styles[`status_${ev.reviewStatus}`]}`}
                      >
                        {dict.admin.review.statuses[ev.reviewStatus]}
                      </span>
                    </div>
                    <p className={styles.eventMeta}>
                      {dtText} · {dict.emotions[ev.emotion].label}
                    </p>
                    {ev.description ? (
                      <p className={styles.eventDescPreview}>{ev.description}</p>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
