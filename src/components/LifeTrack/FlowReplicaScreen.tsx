import React, { useState } from 'react';
import {
  Brain,
  Briefcase,
  Check,
  Dumbbell,
  LayoutTemplate,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  Utensils,
} from 'lucide-react';
import { LT_STATUS, LtPalette, hexAlpha } from './ltTokens';

interface FlowReplicaScreenProps {
  theme: LtPalette;
}

type FlowCategory = 'sleep' | 'food' | 'work' | 'gym' | 'mind';

interface FlowTimelineItem {
  id: string;
  hourLabel: string;
  phase: 'sunrise' | 'sun' | 'sunset' | 'moon';
  isCurrentHour?: boolean;
  isLive?: boolean;
  title: string;
  range: string;
  duration: string;
  flexible?: boolean;
  category: FlowCategory;
  completed: boolean;
}

interface WeekDayEntry {
  key: string;
  shortDay: string;
  dateNum: number;
  fullLabel: string;
  isToday?: boolean;
  items: FlowTimelineItem[];
}

const CATEGORY_COLORS: Record<FlowCategory, string> = {
  sleep: '#60A5FA',
  food: '#FF7A00',
  work: '#94A3B8',
  gym: '#A78BFA',
  mind: '#F472B6',
};

const INITIAL_WEEK_DAYS: WeekDayEntry[] = [
  {
    key: '2026-12-07',
    shortDay: 'MON',
    dateNum: 7,
    fullLabel: 'Monday, Dec 7 · Today',
    isToday: true,
    items: [
      {
        id: 'mon-1',
        hourLabel: '6 AM',
        phase: 'sunrise',
        title: 'Morning Hydration & Sunlight',
        range: '6:30 AM - 7:00 AM',
        duration: '30m',
        category: 'mind',
        completed: true,
      },
      {
        id: 'mon-2',
        hourLabel: '10 AM',
        phase: 'sun',
        isCurrentHour: true,
        isLive: true,
        title: 'Push Day A — Upper Chest',
        range: '10:00 AM - 11:00 AM',
        duration: '1h',
        category: 'gym',
        completed: false,
      },
      {
        id: 'mon-3',
        hourLabel: '1 PM',
        phase: 'sun',
        title: 'High-Protein Lunch Bowl',
        range: '1:00 PM - 1:30 PM',
        duration: '30m',
        flexible: true,
        category: 'food',
        completed: true,
      },
      {
        id: 'mon-4',
        hourLabel: '3 PM',
        phase: 'sun',
        title: 'Deep Focus Engineering',
        range: '3:00 PM - 5:00 PM',
        duration: '2h',
        category: 'work',
        completed: false,
      },
      {
        id: 'mon-5',
        hourLabel: '7 PM',
        phase: 'sunset',
        title: 'Evening Walk & Mobility',
        range: '7:00 PM - 7:30 PM',
        duration: '30m',
        flexible: true,
        category: 'mind',
        completed: false,
      },
      {
        id: 'mon-6',
        hourLabel: '10 PM',
        phase: 'moon',
        title: 'Wind-Down & 8h Sleep',
        range: '10:30 PM - 6:30 AM',
        duration: '8h',
        category: 'sleep',
        completed: false,
      },
    ],
  },
  {
    key: '2026-12-08',
    shortDay: 'TUE',
    dateNum: 8,
    fullLabel: 'Tuesday, Dec 8',
    items: [
      {
        id: 'tue-1',
        hourLabel: '7 AM',
        phase: 'sun',
        title: 'Morning Stretch & Coffee',
        range: '7:00 AM - 7:25 AM',
        duration: '25m',
        category: 'mind',
        completed: true,
      },
      {
        id: 'tue-2',
        hourLabel: '12 PM',
        phase: 'sun',
        title: 'Zone 2 Cardio Run',
        range: '12:00 PM - 12:40 PM',
        duration: '40m',
        flexible: true,
        category: 'gym',
        completed: false,
      },
      {
        id: 'tue-3',
        hourLabel: '2 PM',
        phase: 'sun',
        title: 'Client Architecture Sprint',
        range: '2:00 PM - 4:30 PM',
        duration: '2h 30m',
        category: 'work',
        completed: false,
      },
      {
        id: 'tue-4',
        hourLabel: '10 PM',
        phase: 'moon',
        title: 'Screen-Free Sleep Prep',
        range: '10:15 PM - 6:15 AM',
        duration: '8h',
        category: 'sleep',
        completed: false,
      },
    ],
  },
  {
    key: '2026-12-09',
    shortDay: 'WED',
    dateNum: 9,
    fullLabel: 'Wednesday, Dec 9',
    items: [
      {
        id: 'wed-1',
        hourLabel: '8 AM',
        phase: 'sun',
        title: 'Pull & Rear Delts',
        range: '8:00 AM - 9:00 AM',
        duration: '1h',
        category: 'gym',
        completed: false,
      },
      {
        id: 'wed-2',
        hourLabel: '1 PM',
        phase: 'sun',
        title: 'Post-Workout Salmon Meal',
        range: '1:00 PM - 1:30 PM',
        duration: '30m',
        category: 'food',
        completed: false,
      },
      {
        id: 'wed-3',
        hourLabel: '6 PM',
        phase: 'sunset',
        title: '10k Steps Check-in',
        range: '6:00 PM - 6:30 PM',
        duration: '30m',
        flexible: true,
        category: 'mind',
        completed: false,
      },
    ],
  },
  {
    key: '2026-12-10',
    shortDay: 'THU',
    dateNum: 10,
    fullLabel: 'Thursday, Dec 10',
    items: [
      {
        id: 'thu-1',
        hourLabel: '7 AM',
        phase: 'sun',
        title: 'Hydration + Creatine',
        range: '7:00 AM - 7:15 AM',
        duration: '15m',
        category: 'food',
        completed: false,
      },
      {
        id: 'thu-2',
        hourLabel: '5 PM',
        phase: 'sunset',
        title: 'Active Recovery Walk',
        range: '5:30 PM - 6:15 PM',
        duration: '45m',
        flexible: true,
        category: 'mind',
        completed: false,
      },
      {
        id: 'thu-3',
        hourLabel: '10 PM',
        phase: 'moon',
        title: 'Early Bedtime Target',
        range: '10:00 PM - 6:00 AM',
        duration: '8h',
        category: 'sleep',
        completed: false,
      },
    ],
  },
  {
    key: '2026-12-11',
    shortDay: 'FRI',
    dateNum: 11,
    fullLabel: 'Friday, Dec 11',
    items: [
      {
        id: 'fri-1',
        hourLabel: '9 AM',
        phase: 'sun',
        title: 'Legs & Core Session',
        range: '9:00 AM - 10:00 AM',
        duration: '1h',
        category: 'gym',
        completed: false,
      },
      {
        id: 'fri-2',
        hourLabel: '1 PM',
        phase: 'sun',
        title: 'Recovery Carb Refuel',
        range: '1:00 PM - 1:35 PM',
        duration: '35m',
        category: 'food',
        completed: false,
      },
      {
        id: 'fri-3',
        hourLabel: '7 PM',
        phase: 'sunset',
        title: 'Weekly Wind-Down',
        range: '7:00 PM - 7:45 PM',
        duration: '45m',
        flexible: true,
        category: 'mind',
        completed: false,
      },
    ],
  },
  {
    key: '2026-12-12',
    shortDay: 'SAT',
    dateNum: 12,
    fullLabel: 'Saturday, Dec 12',
    items: [
      {
        id: 'sat-1',
        hourLabel: '9 AM',
        phase: 'sun',
        title: 'Outdoor Walk & Coffee',
        range: '9:00 AM - 9:45 AM',
        duration: '45m',
        flexible: true,
        category: 'mind',
        completed: false,
      },
      {
        id: 'sat-2',
        hourLabel: '12 PM',
        phase: 'sun',
        title: 'Meal Prep Batch',
        range: '12:00 PM - 1:00 PM',
        duration: '1h',
        category: 'food',
        completed: false,
      },
    ],
  },
  {
    key: '2026-12-13',
    shortDay: 'SUN',
    dateNum: 13,
    fullLabel: 'Sunday, Dec 13',
    items: [
      {
        id: 'sun-1',
        hourLabel: '9 AM',
        phase: 'sun',
        title: 'Weekly Coach Review',
        range: '9:00 AM - 9:20 AM',
        duration: '20m',
        category: 'mind',
        completed: false,
      },
      {
        id: 'sun-2',
        hourLabel: '10 PM',
        phase: 'moon',
        title: 'Reset Sleep Schedule',
        range: '10:15 PM - 6:15 AM',
        duration: '8h',
        category: 'sleep',
        completed: false,
      },
    ],
  },
];

function CategoryIcon({ category, color }: { category: FlowCategory; color: string }) {
  switch (category) {
    case 'sleep':
      return <Moon size={13} color={color} strokeWidth={2} />;
    case 'food':
      return <Utensils size={13} color={color} strokeWidth={2} />;
    case 'work':
      return <Briefcase size={13} color={color} strokeWidth={2} />;
    case 'gym':
      return <Dumbbell size={13} color={color} strokeWidth={2} />;
    case 'mind':
      return <Brain size={13} color={color} strokeWidth={2} />;
  }
}

function PhaseIcon({ phase }: { phase: FlowTimelineItem['phase'] }) {
  switch (phase) {
    case 'sunrise':
      return <Sunrise size={10} color="#F59E0B" strokeWidth={2.2} />;
    case 'sun':
      return <Sun size={10} color="#FACC15" strokeWidth={2.2} />;
    case 'sunset':
      return <Sunset size={10} color="#F59E0B" strokeWidth={2.2} />;
    case 'moon':
      return <Moon size={10} color="#64748B" strokeWidth={2.2} />;
  }
}

export const FlowReplicaScreen: React.FC<FlowReplicaScreenProps> = ({ theme }) => {
  const [weekDays, setWeekDays] = useState<WeekDayEntry[]>(INITIAL_WEEK_DAYS);
  const [selectedDayKey, setSelectedDayKey] = useState('2026-12-07');
  const [calendarOpen, setCalendarOpen] = useState(false);

  const selectedDay = weekDays.find((d) => d.key === selectedDayKey) ?? weekDays[0];
  const completedCount = selectedDay.items.filter((i) => i.completed).length;
  const totalCount = selectedDay.items.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const toggleItemCompleted = (itemId: string) => {
    setWeekDays((prev) =>
      prev.map((day) =>
        day.key !== selectedDay.key
          ? day
          : {
              ...day,
              items: day.items.map((item) =>
                item.id === itemId ? { ...item, completed: !item.completed } : item,
              ),
            },
      ),
    );
  };

  return (
    <div className="px-3.5 py-2.5 flex flex-col gap-2.5 relative">
      {/* Header (FlowScreen.kt) */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3
            className="text-[21px] font-bold leading-tight"
            style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
          >
            Flow
          </h3>
          <p className="text-[10.5px] truncate" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
            {selectedDay.fullLabel}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSelectedDayKey('2026-12-07')}
            aria-label="Jump to today default flow"
            className="w-9 h-9 rounded-[12px] flex items-center justify-center cursor-pointer lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              color: theme.accent,
            }}
          >
            <LayoutTemplate size={15} strokeWidth={2} />
          </button>

          {/* FlowDateBadge */}
          <button
            type="button"
            onClick={() => setCalendarOpen((prev) => !prev)}
            aria-label="Toggle calendar view"
            className="w-[42px] h-9 rounded-[12px] flex flex-col items-center justify-center cursor-pointer lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${calendarOpen ? theme.accent : theme.surfaceAsh}`,
            }}
          >
            <span
              className="text-[12px] font-bold leading-none tabular-nums"
              style={{ color: selectedDay.isToday ? theme.accent : theme.textPrimary }}
            >
              {selectedDay.dateNum}
            </span>
            <span
              className="text-[8px] font-semibold leading-none mt-0.5 uppercase"
              style={{ color: hexAlpha(theme.textPrimary, 0.5) }}
            >
              {selectedDay.shortDay}
            </span>
          </button>
        </div>
      </div>

      {/* Optional compact FlowCalendarPopover when badge tapped */}
      {calendarOpen && (
        <div
          className="p-2.5 rounded-[12px] lt-theme-transition"
          style={{
            backgroundColor: theme.surfaceCard,
            border: `1px solid ${theme.surfaceAsh}`,
          }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold" style={{ color: theme.textPrimary }}>
              December 2026
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedDayKey('2026-12-07');
                setCalendarOpen(false);
              }}
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full cursor-pointer"
              style={{ backgroundColor: hexAlpha(theme.accent, 0.16), color: theme.accent }}
            >
              Today
            </button>
          </div>
          <p className="text-[10px]" style={{ color: hexAlpha(theme.textPrimary, 0.55) }}>
            AI plans your flow — tap any day on the week strip below.
          </p>
        </div>
      )}

      {/* Horizontal Week Strip (FlowCalendar style) */}
      <div
        className="px-1.5 py-2 rounded-[12px] flex items-center justify-between lt-theme-transition"
        style={{
          backgroundColor: theme.surfaceCard,
          border: `1px solid ${theme.surfaceAsh}`,
        }}
      >
        {weekDays.map((day) => {
          const isSelected = day.key === selectedDay.key;
          return (
            <button
              key={day.key}
              type="button"
              onClick={() => setSelectedDayKey(day.key)}
              className="flex flex-col items-center gap-0.5 cursor-pointer"
            >
              <span
                className="text-[8.5px] font-medium uppercase"
                style={{ color: hexAlpha(theme.textPrimary, isSelected ? 0.9 : 0.45) }}
              >
                {day.shortDay.slice(0, 1)}
              </span>
              <span
                className="w-7 h-7 rounded-full flex flex-col items-center justify-center text-[11px] font-semibold tabular-nums transition-colors"
                style={{
                  backgroundColor: isSelected ? theme.accent : 'transparent',
                  color: isSelected
                    ? theme.onAccent
                    : day.isToday
                      ? theme.accent
                      : hexAlpha(theme.textPrimary, 0.8),
                  border: day.isToday && !isSelected ? `1px solid ${theme.accent}` : '1px solid transparent',
                }}
              >
                {day.dateNum}
              </span>
              <span
                className="w-1 h-1 rounded-full"
                style={{
                  backgroundColor: isSelected ? theme.accent : hexAlpha(theme.accent, 0.55),
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Live Daily Progress Bar */}
      <div
        className="px-3 py-2 rounded-[12px] lt-theme-transition"
        style={{
          backgroundColor: theme.surfaceCard,
          border: `1px solid ${theme.surfaceAsh}`,
        }}
      >
        <div className="flex items-center justify-between text-[10.5px] mb-1.5">
          <span className="font-medium" style={{ color: theme.textPrimary }}>
            Daily habit progress
          </span>
          <span
            className="font-semibold tabular-nums"
            style={{ color: progressPct === 100 ? LT_STATUS.success : theme.accent }}
          >
            {completedCount} of {totalCount} · {progressPct}%
          </span>
        </div>
        <div
          className="w-full h-1.5 rounded-full overflow-hidden"
          style={{ backgroundColor: hexAlpha(theme.textPrimary, 0.1) }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: progressPct === 100 ? LT_STATUS.success : theme.accent,
            }}
          />
        </div>
      </div>

      {/* FlowUpNextStrip */}
      <div className="flex items-center gap-1.5 overflow-x-auto lt-phone-hscroll pb-0.5">
        {[
          { label: 'Live', category: 'gym' as FlowCategory, live: true },
          { label: '1:00 PM', category: 'food' as FlowCategory, live: false },
          { label: '3:00 PM', category: 'work' as FlowCategory, live: false },
          { label: '10:30 PM', category: 'sleep' as FlowCategory, live: false },
        ].map((chip) => {
          const catColor = CATEGORY_COLORS[chip.category];
          return (
            <div
              key={chip.label}
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full shrink-0 lt-theme-transition"
              style={{
                backgroundColor: chip.live ? hexAlpha(LT_STATUS.success, 0.08) : theme.surfaceCard,
                border: `1px solid ${chip.live ? LT_STATUS.success : theme.surfaceAsh}`,
              }}
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{ backgroundColor: hexAlpha(catColor, 0.16) }}
              >
                <CategoryIcon category={chip.category} color={catColor} />
              </span>
              <span
                className="text-[10px] font-medium whitespace-nowrap"
                style={{ color: chip.live ? LT_STATUS.success : hexAlpha(theme.textPrimary, 0.75) }}
              >
                {chip.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Vertical FlowTimeline */}
      <div className="flex flex-col pb-2">
        {selectedDay.items.map((item) => {
          const catColor = CATEGORY_COLORS[item.category];
          const isLiveCard = Boolean(item.isLive && !item.completed);
          return (
            <div key={item.id} className="flex items-stretch min-h-[60px]">
              {/* Left time + phase rail */}
              <div className="w-[52px] shrink-0 flex items-center justify-center gap-1 pr-1.5">
                <PhaseIcon phase={item.phase} />
                <span
                  className="text-[9.5px] font-medium tabular-nums"
                  style={{
                    color: item.isCurrentHour ? LT_STATUS.success : hexAlpha(theme.textPrimary, 0.5),
                  }}
                >
                  {item.hourLabel}
                </span>
              </div>

              {/* Vertical divider */}
              <div
                className="w-px shrink-0"
                style={{ backgroundColor: hexAlpha(theme.surfaceAsh, 0.75) }}
              />

              {/* TimelineEventCard with clickable completion checkbox */}
              <div className="flex-1 min-w-0 pl-2.5 py-1 flex items-center">
                <button
                  type="button"
                  onClick={() => toggleItemCompleted(item.id)}
                  aria-pressed={item.completed}
                  className="w-full text-left px-2.5 py-2 rounded-[12px] flex items-center gap-2 cursor-pointer lt-theme-transition"
                  style={{
                    backgroundColor: isLiveCard ? hexAlpha(LT_STATUS.success, 0.08) : theme.surfaceCard,
                    border: `1px solid ${
                      item.completed
                        ? hexAlpha(LT_STATUS.success, 0.45)
                        : isLiveCard
                          ? LT_STATUS.success
                          : theme.surfaceAsh
                    }`,
                  }}
                >
                  <div
                    className="w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: hexAlpha(catColor, 0.16) }}
                  >
                    <CategoryIcon category={item.category} color={catColor} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-[11.5px] font-medium truncate ${item.completed ? 'line-through' : ''}`}
                      style={{
                        color: item.completed ? hexAlpha(theme.textPrimary, 0.42) : theme.textPrimary,
                      }}
                    >
                      {item.title}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5 text-[9.5px] truncate">
                      <span
                        className="tabular-nums"
                        style={{ color: isLiveCard ? LT_STATUS.success : hexAlpha(theme.textPrimary, 0.52) }}
                      >
                        {item.range}
                      </span>
                      <span style={{ color: hexAlpha(theme.textPrimary, 0.32) }}>{item.duration}</span>
                      {item.flexible && (
                        <span style={{ color: hexAlpha(theme.textPrimary, 0.35) }}>· flexible</span>
                      )}
                    </div>
                  </div>

                  {/* Interactive Habit Checkbox */}
                  <span
                    className="w-5 h-5 rounded-[6px] flex items-center justify-center shrink-0 transition-colors"
                    style={{
                      backgroundColor: item.completed ? LT_STATUS.success : theme.surfaceBg,
                      border: `1.5px solid ${item.completed ? LT_STATUS.success : theme.surfaceAsh}`,
                    }}
                  >
                    {item.completed && <Check size={12} color="#08180D" strokeWidth={3} />}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
