import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChefHat,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { LT_STATUS, LtPalette, LtScreenId, hexAlpha } from './ltTokens';

interface HomeReplicaScreenProps {
  theme: LtPalette;
  onNavigate: (screen: LtScreenId) => void;
  focusGoalsPulse: number;
}

interface MacroGaugeProps {
  label: string;
  value: number;
  target: number;
  theme: LtPalette;
}

const MacroGauge: React.FC<MacroGaugeProps> = ({ label, value, target, theme }) => {
  const gradId = useId();
  const safeTarget = Math.max(1, target);
  const progress = Math.min(1, Math.max(0, value / safeTarget));
  const pct = Math.round(progress * 100);
  const arcLen = Math.PI * 30;
  const dashOffset = arcLen * (1 - progress);

  return (
    <div
      className="flex-1 min-w-0 flex flex-col items-center px-1 py-2 lt-theme-transition"
      style={{
        backgroundColor: theme.surfaceCard,
        border: `1px solid ${theme.surfaceAsh}`,
        borderRadius: '12px',
      }}
    >
      <div className="relative w-full h-[50px] flex items-center justify-center">
        <svg viewBox="0 0 84 48" className="w-[74px] h-[44px] overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="74" y2="0">
              <stop offset="0%" stopColor={hexAlpha(theme.accent, 0.35)} />
              <stop offset="50%" stopColor={theme.accent} />
              <stop offset="100%" stopColor={hexAlpha(theme.accent, 0.35)} />
            </linearGradient>
          </defs>
          {/* Track arc */}
          <path
            d="M 12 41 A 30 30 0 0 1 72 41"
            fill="none"
            stroke={hexAlpha(theme.textPrimary, 0.14)}
            strokeWidth={7.5}
            strokeLinecap="round"
          />
          {progress > 0 && (
            <>
              {/* Outer soft glow arc */}
              <path
                d="M 12 41 A 30 30 0 0 1 72 41"
                fill="none"
                stroke={hexAlpha(theme.accent, 0.2)}
                strokeWidth={12}
                strokeLinecap="round"
                strokeDasharray={arcLen}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 320ms ease' }}
              />
              {/* Accent gradient arc */}
              <path
                d="M 12 41 A 30 30 0 0 1 72 41"
                fill="none"
                stroke={`url(#${gradId})`}
                strokeWidth={6.5}
                strokeLinecap="round"
                strokeDasharray={arcLen}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 320ms ease' }}
              />
            </>
          )}
        </svg>
        <span
          className="absolute top-[23px] text-[12px] font-bold leading-none tabular-nums"
          style={{ color: theme.textPrimary }}
        >
          {pct}%
        </span>
      </div>

      <span
        className="text-[9px] font-medium tracking-[0.06em] uppercase mt-0.5"
        style={{ color: hexAlpha(theme.textPrimary, 0.75) }}
      >
        {label}
      </span>
      <div className="flex items-baseline gap-0.5 mt-0.5">
        <span className="text-[11px] font-bold tabular-nums" style={{ color: theme.textPrimary }}>
          {value}g
        </span>
        <span className="text-[9.5px] tabular-nums" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
          / {target}g
        </span>
      </div>
    </div>
  );
};

export const HomeReplicaScreen: React.FC<HomeReplicaScreenProps> = ({
  theme,
  onNavigate,
  focusGoalsPulse,
}) => {
  const [waterCups, setWaterCups] = useState(8);
  const [mealLogged, setMealLogged] = useState(false);
  const [goalsHighlighted, setGoalsHighlighted] = useState(false);

  const nutritionRef = useRef<HTMLDivElement>(null);
  const goalsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusGoalsPulse <= 0) return;
    goalsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setGoalsHighlighted(true);
    const id = window.setTimeout(() => setGoalsHighlighted(false), 1200);
    return () => window.clearTimeout(id);
  }, [focusGoalsPulse]);

  const waterLiters = waterCups * 0.25;
  const waterGoal = 3.0;
  const waterProgress = Math.min(1, waterLiters / waterGoal);
  const remainingCups = Math.max(0, Math.ceil((waterGoal - waterLiters) / 0.25));

  const calories = mealLogged ? 2160 : 1840;
  const calorieGoal = 2400;
  const caloriePct = Math.min(100, Math.round((calories / calorieGoal) * 100));
  const protein = mealLogged ? 174 : 142;
  const carbs = mealLogged ? 218 : 190;
  const fat = mealLogged ? 64 : 58;

  const routineDays = [
    { id: '01', name: 'Push Day A', exercises: 5, inProgress: true },
    { id: '02', name: 'Pull & Rear Delts', exercises: 6, inProgress: false },
    { id: '03', name: 'Legs & Core', exercises: 5, inProgress: false },
  ];

  const flowPreview = [
    { title: 'Morning Hydration & Walk', range: '7:15 AM – 7:45 AM', type: 'General', completed: true },
    { title: 'Push Day A — Strength', range: '10:00 AM – 11:00 AM', type: 'Workout', completed: true },
    { title: 'High-Protein Lunch', range: '1:00 PM – 1:30 PM', type: 'Meal', completed: mealLogged },
  ];

  const handleAddWater = () => {
    setWaterCups((prev) => (prev >= 12 ? 7 : prev + 1));
  };

  return (
    <div className="px-3.5 py-3 flex flex-col gap-3">
      {/* HomeHeader (HomeHeader.kt) */}
      <div
        className="relative overflow-hidden lt-theme-transition"
        style={{
          backgroundColor: theme.surfaceBg,
          border: `1px solid ${theme.surfaceAsh}`,
          borderRadius: '12px',
        }}
      >
        {/* Decorative background circles from HomeHeader.kt */}
        <div
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none"
          style={{
            width: '138px',
            height: '138px',
            top: '-54px',
            right: '-52px',
            backgroundColor: hexAlpha(theme.accent, 0.2),
          }}
        />
        <div
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none"
          style={{
            width: '64px',
            height: '64px',
            bottom: '-10px',
            left: '-26px',
            backgroundColor: hexAlpha(theme.textPrimary, 0.1),
          }}
        />

        {/* Top-right AI Sparkles pill */}
        <button
          type="button"
          onClick={() => onNavigate('ai-review')}
          aria-label="Open AI reviews"
          className="absolute top-2.5 right-2.5 h-[32px] px-2.5 rounded-full flex items-center gap-1.5 cursor-pointer lt-theme-transition"
          style={{
            backgroundColor: hexAlpha(theme.accent, 0.14),
            border: `1px solid ${hexAlpha(theme.accent, 0.45)}`,
            color: theme.accent,
          }}
        >
          <Sparkles size={14} strokeWidth={2} />
          <ArrowUpRight size={13} strokeWidth={2} />
        </button>

        <div className="relative z-10 px-4 py-4">
          <p
            className="text-[10px] font-medium tracking-wide"
            style={{ color: hexAlpha(theme.textPrimary, 0.6) }}
          >
            Welcome back · Mon, Dec 7
          </p>
          <h3
            className="mt-1 text-[24px] font-extrabold leading-[1.15] tracking-tight"
            style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
          >
            Hassan
          </h3>
          <div
            className="w-24 h-[2px] rounded-full my-2"
            style={{ backgroundColor: hexAlpha(theme.textPrimary, 0.2) }}
          />
          <p className="text-[11.5px] leading-[1.45]" style={{ color: hexAlpha(theme.textPrimary, 0.72) }}>
            High-performance momentum starts with one clean move.
          </p>
        </div>
      </div>

      {/* HomeQuickActions (HomeQuickActions.kt) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span
            className="text-[14px] font-semibold"
            style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
          >
            Quick Actions
          </span>
          <span className="text-[10px]" style={{ color: hexAlpha(theme.textPrimary, 0.5) }}>
            Tap to log
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onNavigate('workout')}
            className="flex items-center justify-center gap-2 px-2 py-2.5 cursor-pointer lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <Dumbbell size={15} color={theme.accent} strokeWidth={2} />
            <span className="text-[11.5px] font-medium" style={{ color: theme.textPrimary }}>
              Workout
            </span>
          </button>

          <button
            type="button"
            onClick={() => nutritionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            className="flex items-center justify-center gap-2 px-2 py-2.5 cursor-pointer lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <ChefHat size={15} color={theme.accent} strokeWidth={2} />
            <span className="text-[11.5px] font-medium" style={{ color: theme.textPrimary }}>
              Nutrition
            </span>
          </button>

          <button
            type="button"
            onClick={handleAddWater}
            className="flex items-center justify-center gap-1.5 px-2 py-2.5 cursor-pointer lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <Droplets size={15} color={LT_STATUS.info} strokeWidth={2} />
            <span className="text-[11.5px] font-medium" style={{ color: theme.textPrimary }}>
              + 1 cup water
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMealLogged((prev) => !prev)}
            className="flex items-center justify-center gap-1.5 px-2 py-2.5 cursor-pointer lt-theme-transition"
            style={{
              backgroundColor: mealLogged ? hexAlpha(LT_STATUS.success, 0.12) : theme.surfaceCard,
              border: `1px solid ${mealLogged ? hexAlpha(LT_STATUS.success, 0.5) : theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            {mealLogged ? (
              <Check size={14} color={LT_STATUS.success} strokeWidth={2.5} />
            ) : (
              <Utensils size={14} color={LT_STATUS.success} strokeWidth={2} />
            )}
            <span className="text-[11.5px] font-medium" style={{ color: theme.textPrimary }}>
              {mealLogged ? 'Meal logged' : 'Ate a meal?'}
            </span>
          </button>
        </div>
      </div>

      {/* HomeNutritionCard + MacroGauge (HomeNutritionCards.kt + MacroGauge.kt) */}
      <div
        ref={nutritionRef}
        className="p-3 lt-theme-transition"
        style={{
          backgroundColor: theme.surfaceCard,
          border: `1px solid ${theme.surfaceAsh}`,
          borderRadius: '12px',
        }}
      >
        <div className="flex items-center">
          <div
            className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: hexAlpha(theme.accent, 0.14) }}
          >
            <Flame size={15} color={theme.accent} strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0 pl-2.5">
            <h4
              className="text-[13px] font-semibold leading-tight"
              style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
            >
              Nutrition Gauges
            </h4>
            <p className="text-[9.5px]" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
              Performance dashboard
            </p>
          </div>
          <span className="text-[11.5px] font-semibold tabular-nums" style={{ color: theme.accent }}>
            {calories.toLocaleString()} kcal
          </span>
        </div>

        {/* Calories progress row */}
        <div className="mt-2.5 mb-2.5">
          <div className="flex items-center justify-between text-[10px] mb-1">
            <span className="font-medium uppercase tracking-wider" style={{ color: hexAlpha(theme.textPrimary, 0.65) }}>
              Calories
            </span>
            <span className="tabular-nums" style={{ color: hexAlpha(theme.textPrimary, 0.72) }}>
              <strong style={{ color: theme.textPrimary }}>{calories.toLocaleString()}</strong> / {calorieGoal.toLocaleString()} kcal ·{' '}
              <span style={{ color: theme.accent }}>{caloriePct}%</span>
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: hexAlpha(theme.textPrimary, 0.1) }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${caloriePct}%`,
                backgroundColor: theme.accent,
              }}
            />
          </div>
        </div>

        <div className="flex gap-1.5">
          <MacroGauge label="Protein" value={protein} target={180} theme={theme} />
          <MacroGauge label="Carbs" value={carbs} target={240} theme={theme} />
          <MacroGauge label="Fat" value={fat} target={75} theme={theme} />
        </div>
      </div>

      {/* HomeWaterCard (HomeNutritionCards.kt) */}
      <div
        className="p-3 lt-theme-transition"
        style={{
          backgroundColor: theme.surfaceCard,
          border: `1px solid ${theme.surfaceAsh}`,
          borderRadius: '12px',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplets size={15} color={LT_STATUS.info} strokeWidth={2} />
            <span className="text-[12px] font-medium" style={{ color: theme.textPrimary }}>
              Water Intake
            </span>
          </div>
          <span className="text-[10.5px] font-medium tabular-nums" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
            {waterLiters.toFixed(2)} L / {waterGoal.toFixed(1)} L
          </span>
        </div>

        <div
          className="w-full h-2.5 rounded-full overflow-hidden mt-2.5"
          style={{ backgroundColor: hexAlpha(theme.textPrimary, 0.1) }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${waterProgress * 100}%`,
              backgroundColor: waterProgress >= 1 ? LT_STATUS.success : LT_STATUS.info,
            }}
          />
        </div>

        <div className="flex items-center justify-between mt-1.5">
          <span className="text-[10px]" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
            {waterCups} cups today ({remainingCups === 0 ? 'goal reached' : `${remainingCups} more to goal`})
          </span>
          <button
            type="button"
            onClick={handleAddWater}
            aria-label="Add one cup of water"
            className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full cursor-pointer"
            style={{
              backgroundColor: hexAlpha(LT_STATUS.info, 0.15),
              color: LT_STATUS.info,
            }}
          >
            <Plus size={10} strokeWidth={2.5} />1 cup
          </button>
        </div>
      </div>

      {/* HomeRoutineCard (HomeTrainingCards.kt) */}
      <div
        className="p-3 lt-theme-transition"
        style={{
          backgroundColor: theme.surfaceCard,
          border: `1px solid ${theme.surfaceAsh}`,
          borderRadius: '12px',
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h4
              className="text-[13px] font-semibold"
              style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
            >
              Your Routine
            </h4>
            <p className="text-[10px] mt-0.5" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
              3 days configured
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('workout')}
            aria-label="Open workout"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ border: `1px solid ${theme.surfaceAsh}` }}
          >
            <ArrowUpRight size={14} color={theme.accent} strokeWidth={2} />
          </button>
        </div>

        <div className="mt-2 flex flex-col">
          {routineDays.map((day, idx) => (
            <div
              key={day.id}
              className="flex items-center py-2"
              style={{
                borderTop: idx > 0 ? `1px solid ${theme.surfaceAsh}` : 'none',
              }}
            >
              <span
                className="w-6 text-[10.5px] font-semibold tabular-nums"
                style={{ color: hexAlpha(theme.textPrimary, 0.35) }}
              >
                {day.id}
              </span>
              <div className="flex-1 min-w-0 pr-2">
                <p className="text-[12px] font-semibold truncate" style={{ color: theme.textPrimary }}>
                  {day.name}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Dumbbell size={10} color={hexAlpha(theme.textPrimary, 0.6)} strokeWidth={2} />
                  <span className="text-[10px]" style={{ color: hexAlpha(theme.textPrimary, 0.72) }}>
                    {day.exercises} exercises
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('workout')}
                className="px-2.5 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer lt-theme-transition"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.onAccent,
                }}
              >
                {day.inProgress ? 'Continue' : 'Start'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* HomeFlowCard (HomeFlowCard.kt) */}
      <div
        className="p-3 lt-theme-transition"
        style={{
          backgroundColor: theme.surfaceCard,
          border: `1px solid ${theme.surfaceAsh}`,
          borderRadius: '12px',
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <h4
            className="text-[13px] font-semibold"
            style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
          >
            Today&apos;s Flow
          </h4>
          <button
            type="button"
            onClick={() => onNavigate('flow')}
            aria-label="Open flow"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ border: `1px solid ${theme.surfaceAsh}` }}
          >
            <ArrowUpRight size={14} color={theme.accent} strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {flowPreview.map((ev) => (
            <div key={ev.title} className="flex items-center gap-2">
              <Clock size={13} color={theme.accent} strokeWidth={2} className="shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-[11.5px] truncate" style={{ color: theme.textPrimary }}>
                  {ev.title}
                </p>
                <p className="text-[9.5px]" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
                  {ev.range}
                </p>
              </div>
              {ev.completed ? (
                <Check size={14} color={LT_STATUS.success} strokeWidth={2.5} className="shrink-0" />
              ) : (
                <span
                  className="text-[9.5px] font-medium px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: hexAlpha(theme.accent, 0.18),
                    color: theme.accent,
                  }}
                >
                  {ev.type}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* HomeGoalsCard (HomeGoalsCard.kt) */}
      <div
        ref={goalsRef}
        className={`p-3 lt-theme-transition ${goalsHighlighted ? 'lt-focus-pulse' : ''}`}
        style={{
          backgroundColor: theme.surfaceCard,
          border: `1px solid ${goalsHighlighted ? theme.accent : theme.surfaceAsh}`,
          borderRadius: '12px',
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <h4
            className="text-[13px] font-semibold"
            style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
          >
            Today&apos;s Focus
          </h4>
          <span className="text-[10px] font-medium" style={{ color: theme.accent }}>
            3 active
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {[
            { title: 'Hit daily protein target', progress: `${protein}/180 g` },
            { title: 'Consistent 8h sleep window', progress: '7.6/8 h' },
            { title: 'Daily step target', progress: '8,420/10,000' },
          ].map((goal) => (
            <div key={goal.title} className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] truncate" style={{ color: theme.textPrimary }}>
                {goal.title}
              </span>
              <span className="text-[10px] shrink-0 tabular-nums" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
                {goal.progress}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
