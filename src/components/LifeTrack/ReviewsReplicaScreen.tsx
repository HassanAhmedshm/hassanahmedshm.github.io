import React, { useState } from 'react';
import { Check, ChevronLeft, Sparkles } from 'lucide-react';
import { LT_STATUS, LtPalette, LtScreenId, hexAlpha } from './ltTokens';

interface ReviewsReplicaScreenProps {
  theme: LtPalette;
  onNavigate: (screen: LtScreenId) => void;
}

interface ProposedEdit {
  id: string;
  title: string;
  reason: string;
  changeSummary: string;
}

const PROPOSED_EDITS: ProposedEdit[] = [
  {
    id: 'edit-protein',
    title: 'Adjust macro targets',
    reason: 'Protein hit 95%+ on 24 days; a small bump supports upper-body recovery.',
    changeSummary: 'Protein: 170g → 180g · Calories: 2,300 → 2,400 kcal',
  },
  {
    id: 'edit-rest',
    title: 'Shorten accessory rest',
    reason: 'Keeps Push Day A under 55 minutes without losing set quality.',
    changeSummary: 'Isolation rest: 120s → 90s on dumbbell accessories',
  },
];

export const ReviewsReplicaScreen: React.FC<ReviewsReplicaScreenProps> = ({ theme, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'weekly' | 'monthly'>('monthly');
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [reminderEnabled, setReminderEnabled] = useState(true);

  const toggleApplyEdit = (id: string) => {
    setAppliedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const applyAllEdits = () => {
    setAppliedIds(PROPOSED_EDITS.map((edit) => edit.id));
  };

  const hasPending = appliedIds.length < PROPOSED_EDITS.length;

  return (
    <div className="px-3.5 py-2.5 flex flex-col gap-2.5">
      {/* Header row (ReviewsScreen.kt) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-0.5 text-[11.5px] font-medium py-1 pr-1.5 cursor-pointer"
            style={{ color: theme.accent }}
          >
            <ChevronLeft size={14} strokeWidth={2.2} />
            Back
          </button>
          <h3
            className="text-[19px] font-bold leading-tight"
            style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
          >
            Reviews
          </h3>
        </div>
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-semibold"
          style={{
            backgroundColor: hexAlpha(theme.accent, 0.14),
            color: theme.accent,
          }}
        >
          <Sparkles size={10} strokeWidth={2} />
          Coach
        </span>
      </div>

      {/* Weekly / Monthly AI segmented toggle */}
      <div
        className="p-[3px] rounded-full flex items-center lt-theme-transition"
        style={{
          backgroundColor: theme.surfaceCard,
          border: `1px solid ${theme.surfaceAsh}`,
        }}
        role="tablist"
        aria-label="Review period"
      >
        {(
          [
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly AI' },
          ] as const
        ).map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer lt-theme-transition"
              style={{
                backgroundColor: isSelected ? theme.accent : 'transparent',
                color: isSelected ? theme.onAccent : hexAlpha(theme.textPrimary, 0.65),
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'monthly' ? (
        <div className="flex flex-col gap-2.5 pb-2">
          {/* Monthly Report Intro Card */}
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <h4
              className="text-[14px] font-bold leading-snug"
              style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
            >
              November Coaching Review
            </h4>
            <p className="text-[10px] mt-0.5" style={{ color: hexAlpha(theme.textPrimary, 0.5) }}>
              2026-11-01 – 2026-11-30
            </p>
            <p className="text-[11.5px] leading-[1.45] mt-2" style={{ color: theme.textPrimary }}>
              Consistent morning strength sessions and steady protein logging lifted bench volume, while mid-week late nights trimmed recovery sleep.
            </p>
          </div>

          {/* Wins, Watch, Patterns, Tips cards */}
          <div
            className="p-3 flex flex-col gap-2.5 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <div>
              <p className="text-[11.5px] font-semibold" style={{ color: theme.accent }}>
                Wins
              </p>
              <ul className="mt-1 flex flex-col gap-1 text-[11px]" style={{ color: theme.textPrimary }}>
                <li>· Hit daily protein target on 24 of 30 days</li>
                <li>· Completed 16 strength workouts with zero skipped Push days</li>
              </ul>
            </div>

            <div className="h-px" style={{ backgroundColor: theme.surfaceAsh }} />

            <div>
              <p className="text-[11.5px] font-semibold" style={{ color: LT_STATUS.danger }}>
                Watch
              </p>
              <ul className="mt-1 flex flex-col gap-1 text-[11px]" style={{ color: theme.textPrimary }}>
                <li>· Sleep dropped under 7h on Wednesday &amp; Thursday nights</li>
                <li>· Accessory rest crept past 3m on final sets</li>
              </ul>
            </div>

            <div className="h-px" style={{ backgroundColor: theme.surfaceAsh }} />

            <div>
              <p className="text-[11.5px] font-semibold" style={{ color: theme.accent }}>
                Patterns
              </p>
              <ul className="mt-1 flex flex-col gap-1 text-[11px]" style={{ color: theme.textPrimary }}>
                <li>· Sessions started before 10 AM had 18% higher set completion</li>
              </ul>
            </div>

            <div className="h-px" style={{ backgroundColor: theme.surfaceAsh }} />

            <div>
              <p className="text-[11.5px] font-semibold" style={{ color: theme.textPrimary }}>
                Tips
              </p>
              <ul className="mt-1 flex flex-col gap-1 text-[11px]" style={{ color: hexAlpha(theme.textPrimary, 0.8) }}>
                <li>· Move evening wind-down 20 min earlier on mid-week nights</li>
              </ul>
            </div>
          </div>

          {/* Proposed Edits Section */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-0.5">
              <span
                className="text-[12.5px] font-semibold"
                style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
              >
                Proposed edits
              </span>
              <span className="text-[10px]" style={{ color: hexAlpha(theme.textPrimary, 0.55) }}>
                {appliedIds.length}/{PROPOSED_EDITS.length} applied
              </span>
            </div>

            {PROPOSED_EDITS.map((edit) => {
              const isApplied = appliedIds.includes(edit.id);
              return (
                <div
                  key={edit.id}
                  className="p-2.5 lt-theme-transition"
                  style={{
                    backgroundColor: theme.surfaceCard,
                    border: `1px solid ${isApplied ? hexAlpha(theme.accent, 0.55) : theme.surfaceAsh}`,
                    borderRadius: '12px',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="text-[11.5px] font-semibold leading-snug"
                      style={{ color: isApplied ? theme.accent : theme.textPrimary }}
                    >
                      {edit.title}
                    </span>
                    {isApplied ? (
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold shrink-0"
                        style={{
                          backgroundColor: hexAlpha(LT_STATUS.success, 0.18),
                          color: LT_STATUS.success,
                        }}
                      >
                        <Check size={11} strokeWidth={2.8} />
                        Applied
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleApplyEdit(edit.id)}
                        className="px-3 py-1 rounded-full text-[10.5px] font-semibold shrink-0 cursor-pointer lt-theme-transition"
                        style={{
                          backgroundColor: theme.surfaceBg,
                          border: `1px solid ${theme.surfaceAsh}`,
                          color: theme.textPrimary,
                        }}
                      >
                        Apply
                      </button>
                    )}
                  </div>

                  <p className="text-[10.5px] mt-1 leading-snug" style={{ color: hexAlpha(theme.textPrimary, 0.65) }}>
                    {edit.reason}
                  </p>
                  <p className="text-[10px] mt-1.5 font-medium" style={{ color: hexAlpha(theme.textPrimary, 0.8) }}>
                    {edit.changeSummary}
                  </p>
                </div>
              );
            })}

            {hasPending && (
              <button
                type="button"
                onClick={applyAllEdits}
                className="w-full py-2 rounded-full text-[11.5px] font-semibold cursor-pointer lt-theme-transition"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.onAccent,
                }}
              >
                Apply all edits
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Weekly Report Sections (ReviewsScreen.kt + WeeklyReportSections.kt) */
        <div className="flex flex-col gap-2.5 pb-2">
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <h4
              className="text-[13.5px] font-bold"
              style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
            >
              Solid Consistency Week
            </h4>
            <p className="text-[10px] mt-0.5" style={{ color: hexAlpha(theme.textPrimary, 0.5) }}>
              Week of Dec 1
            </p>
            <p className="text-[11px] mt-1.5 leading-snug" style={{ color: theme.textPrimary }}>
              You logged 4 strength workouts, stayed on target with hydration, and kept protein steady.
            </p>
          </div>

          {/* What improved */}
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <p className="text-[11.5px] font-semibold" style={{ color: LT_STATUS.success }}>
              What improved
            </p>
            <div className="mt-2 flex flex-col gap-2">
              {[
                { area: 'Protein intake', summary: 'Averaged 174g across 6 days', delta: '+12%' },
                { area: 'Training volume', summary: 'Higher top-set control on Push', delta: '+8%' },
              ].map((item) => (
                <div key={item.area} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold" style={{ color: theme.textPrimary }}>
                      {item.area}
                    </p>
                    <p className="text-[9.5px]" style={{ color: hexAlpha(theme.textPrimary, 0.65) }}>
                      {item.summary}
                    </p>
                  </div>
                  <span
                    className="px-2 py-0.5 rounded-full text-[9.5px] font-semibold shrink-0"
                    style={{
                      backgroundColor: hexAlpha(theme.accent, 0.18),
                      color: theme.accent,
                    }}
                  >
                    {item.delta}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Needs attention */}
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <p className="text-[11.5px] font-semibold" style={{ color: LT_STATUS.danger }}>
              Needs attention
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold" style={{ color: theme.textPrimary }}>
                  Mid-week sleep
                </p>
                <p className="text-[9.5px]" style={{ color: hexAlpha(theme.textPrimary, 0.65) }}>
                  Bedtime shifted 35 min later on Wed
                </p>
              </div>
              <span
                className="px-2 py-0.5 rounded-full text-[9.5px] font-semibold shrink-0"
                style={{
                  backgroundColor: hexAlpha(LT_STATUS.danger, 0.18),
                  color: LT_STATUS.danger,
                }}
              >
                -28m
              </span>
            </div>
          </div>

          {/* Improvement streaks */}
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <p className="text-[11.5px] font-semibold" style={{ color: theme.textPrimary }}>
              Improvement streaks
            </p>
            <div className="mt-2 flex flex-col gap-1.5">
              {[
                { label: 'Workout consistency', weeks: 4 },
                { label: 'Daily hydration target', weeks: 2 },
              ].map((streak) => (
                <div key={streak.label} className="flex items-center justify-between">
                  <span className="text-[11px]" style={{ color: theme.textPrimary }}>
                    {streak.label}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[9.5px] font-medium"
                    style={{
                      backgroundColor: hexAlpha(theme.accent, 0.18),
                      color: theme.accent,
                    }}
                  >
                    {streak.weeks} weeks
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Suggestions for next week */}
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <p className="text-[11.5px] font-semibold" style={{ color: theme.textPrimary }}>
              Suggestions for next week
            </p>
            <ul className="mt-1.5 flex flex-col gap-1 text-[10.5px]" style={{ color: hexAlpha(theme.textPrimary, 0.78) }}>
              <li>• Keep 90s rest cap on accessory sets</li>
              <li>• Start wind-down reminder at 10:00 PM</li>
            </ul>
          </div>

          {/* Weekly reminder toggle */}
          <div
            className="p-3 flex items-center justify-between gap-2 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold" style={{ color: theme.textPrimary }}>
                Weekly reminder
              </p>
              <p className="text-[10px]" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
                {reminderEnabled ? 'On — Sundays at 09:00' : 'Off'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReminderEnabled((prev) => !prev)}
              className="px-3 py-1 rounded-full text-[10.5px] font-semibold shrink-0 cursor-pointer lt-theme-transition"
              style={{
                backgroundColor: theme.surfaceBg,
                border: `1px solid ${theme.surfaceAsh}`,
                color: reminderEnabled ? theme.accent : theme.textPrimary,
              }}
            >
              {reminderEnabled ? 'Turn off' : 'Remind me'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
