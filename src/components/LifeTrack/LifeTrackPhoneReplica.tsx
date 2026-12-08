import React, { useEffect, useRef, useState } from 'react';
import { Home, LayoutGrid, MessageCircle, Target, Wifi } from 'lucide-react';
import { FlowReplicaScreen } from './FlowReplicaScreen';
import { HomeReplicaScreen } from './HomeReplicaScreen';
import { ReviewsReplicaScreen } from './ReviewsReplicaScreen';
import { WorkoutReplicaScreen } from './WorkoutReplicaScreen';
import {
  LT_SCREENS,
  LT_THEMES,
  LT_THEME_ORDER,
  LtScreenId,
  LtThemeId,
  hexAlpha,
} from './ltTokens';
import './LifeTrackPhoneReplica.css';

interface LtTabConfig {
  id: string;
  label: string;
  targetScreen: LtScreenId;
  isGoals?: boolean;
}

const LT_BOTTOM_TABS: LtTabConfig[] = [
  { id: 'tab-home', label: 'Home', targetScreen: 'home' },
  { id: 'tab-flow', label: 'Flow', targetScreen: 'flow' },
  { id: 'tab-goals', label: 'Goals', targetScreen: 'home', isGoals: true },
  { id: 'tab-chat', label: 'Chat', targetScreen: 'ai-review' },
  { id: 'tab-hub', label: 'Hub', targetScreen: 'workout' },
];

/** Exact FlowTimelineCalendarMark SVG paths from FlowTimeline.kt */
function FlowTabIcon({ color }: { color: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <path d="M3 9h18" />
      <path d="M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z" />
      <path d="M8 13h.01" />
      <path d="M11 13h5" />
      <path d="M8 17h.01" />
      <path d="M11 17h5" />
    </svg>
  );
}

function AndroidBatteryIcon({ color }: { color: string }) {
  return (
    <svg width="17" height="10" viewBox="0 0 22 12" fill="none" aria-hidden="true">
      <rect x="0.75" y="1.25" width="18" height="9.5" rx="2.2" stroke={color} strokeWidth="1.3" strokeOpacity="0.65" />
      <rect x="2.2" y="2.7" width="13" height="6.6" rx="1.1" fill={color} />
      <path d="M20 4.2v3.6a1.1 1.1 0 0 0 0-3.6z" fill={color} fillOpacity="0.6" />
    </svg>
  );
}

export const LifeTrackPhoneReplica: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<LtScreenId>('home');
  const [themeId, setThemeId] = useState<LtThemeId>('midnight');
  const [workoutViewMode, setWorkoutViewMode] = useState<'active' | 'days'>('active');
  const [goalsTabActive, setGoalsTabActive] = useState(false);
  const [focusGoalsPulse, setFocusGoalsPulse] = useState(0);

  const screenScrollRef = useRef<HTMLDivElement>(null);
  const theme = LT_THEMES[themeId];
  const hideBottomTabBar = activeScreen === 'workout' && workoutViewMode === 'active';

  useEffect(() => {
    if (!goalsTabActive && screenScrollRef.current) {
      screenScrollRef.current.scrollTo({ top: 0 });
    }
  }, [activeScreen, goalsTabActive, workoutViewMode]);

  const handleSelectScreen = (screen: LtScreenId, fromGoals = false) => {
    setActiveScreen(screen);
    if (screen === 'workout') {
      setWorkoutViewMode('active');
    }
    setGoalsTabActive(fromGoals);
    if (fromGoals) {
      setFocusGoalsPulse((prev) => prev + 1);
    }
  };

  const activeBottomTabIndex = (() => {
    if (activeScreen === 'flow') return 1;
    if (activeScreen === 'ai-review') return 3;
    if (activeScreen === 'workout') return 4;
    return goalsTabActive ? 2 : 0;
  })();

  const activeMeta = LT_SCREENS.find((s) => s.id === activeScreen) ?? LT_SCREENS[0];

  return (
    <div className="w-full flex flex-col items-center">
      {/* 4 interactive screen tabs above the phone */}
      <div className="w-full max-w-[356px] flex flex-col gap-2.5 mb-4">
        <div
          className="grid grid-cols-4 gap-1.5 p-1.5 rounded-xl"
          style={{ backgroundColor: '#1C1C1E', border: '1px solid #2A2A2D' }}
          role="tablist"
          aria-label="LifeTrack Android app screens"
        >
          {LT_SCREENS.map((screen) => {
            const isActive = screen.id === activeScreen;
            return (
              <button
                key={screen.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectScreen(screen.id, false)}
                className="px-2 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                style={{
                  backgroundColor: isActive ? theme.accent : 'transparent',
                  color: isActive ? theme.onAccent : 'rgba(255,255,255,0.68)',
                  boxShadow: isActive ? `0 4px 14px ${hexAlpha(theme.accent, 0.28)}` : 'none',
                }}
              >
                {screen.label}
              </button>
            );
          })}
        </div>

        {/* Compact multi-theme dot switcher */}
        <div className="flex items-center justify-center gap-3 px-2">
          <span className="text-[11px] font-medium text-white/50 tracking-wide">Theme</span>
          <div className="flex items-center gap-2" role="radiogroup" aria-label="LifeTrack app theme">
            {LT_THEME_ORDER.map((id) => {
              const palette = LT_THEMES[id];
              const isSelected = themeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`${palette.label} theme`}
                  title={palette.label}
                  onClick={() => setThemeId(id)}
                  className="w-5 h-5 rounded-full flex items-center justify-center transition-transform cursor-pointer"
                  style={{
                    backgroundColor: palette.dot,
                    transform: isSelected ? 'scale(1.16)' : 'scale(1)',
                    boxShadow: isSelected
                      ? `0 0 0 2px #0F0F10, 0 0 0 3.5px ${palette.dot}`
                      : '0 0 0 1px rgba(255,255,255,0.18)',
                  }}
                />
              );
            })}
          </div>
          <span
            className="text-[11px] font-semibold px-2 py-0.5 rounded-full lt-theme-transition"
            style={{
              backgroundColor: hexAlpha(theme.accent, 0.14),
              color: theme.id === 'wine_red' ? theme.accentSecondary : theme.accent,
              border: `1px solid ${hexAlpha(theme.accent, 0.35)}`,
            }}
          >
            {theme.label}
          </span>
        </div>
      </div>

      {/* Portrait Mobile Phone Bezel (~322px wide, 9:19.5 aspect ratio) */}
      <div className="relative flex justify-center">
        {/* Volume / Power side hardware accents */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-[128px] w-[3px] h-10 rounded-l-sm"
          style={{ backgroundColor: '#2F2F35' }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -left-[3px] top-[178px] w-[3px] h-10 rounded-l-sm"
          style={{ backgroundColor: '#2F2F35' }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -right-[3px] top-[152px] w-[3px] h-14 rounded-r-sm"
          style={{ backgroundColor: '#2F2F35' }}
        />

        <div
          className="relative w-[316px] sm:w-[324px] aspect-[9/19.5] rounded-[42px] p-[9px] select-none"
          style={{
            background: 'linear-gradient(145deg, #252529 0%, #141416 55%, #1D1D20 100%)',
            border: '1px solid #35353B',
            boxShadow: `0 32px 70px -14px rgba(0,0,0,0.82), 0 0 42px ${hexAlpha(theme.accent, 0.12)}`,
          }}
        >
          {/* Inner Android Screen Viewport */}
          <div
            className="w-full h-full rounded-[33px] overflow-hidden flex flex-col relative lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceBg,
              color: theme.textPrimary,
              border: '1px solid rgba(255,255,255,0.07)',
              fontFamily: "'Inter', sans-serif",
            }}
          >
            {/* Android 9:41 Status Bar + Camera Punch-Hole */}
            <div
              className="h-[28px] px-5 flex items-center justify-between shrink-0 relative lt-theme-transition"
              style={{ backgroundColor: theme.surfaceBg }}
            >
              <span
                className="text-[10.5px] font-semibold tracking-tight tabular-nums"
                style={{ color: theme.textPrimary }}
              >
                9:41
              </span>

              {/* Front Camera Punch-Hole */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 -translate-x-1/2 top-[7px] w-[11px] h-[11px] rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: '#050506',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div className="w-[4px] h-[4px] rounded-full bg-[#192338]" />
              </div>

              <div className="flex items-center gap-1.5" style={{ color: theme.textPrimary }}>
                <span className="text-[9px] font-semibold opacity-80">5G</span>
                <Wifi size={11} strokeWidth={2.2} />
                <AndroidBatteryIcon color={theme.textPrimary} />
              </div>
            </div>

            {/* Scrollable Active Screen Content */}
            <div
              ref={screenScrollRef}
              className={`flex-1 min-h-0 ${
                hideBottomTabBar ? 'overflow-hidden flex flex-col' : 'overflow-y-auto lt-phone-scroll'
              }`}
            >
              {activeScreen === 'home' && (
                <HomeReplicaScreen
                  theme={theme}
                  onNavigate={(screen) => handleSelectScreen(screen, false)}
                  focusGoalsPulse={focusGoalsPulse}
                />
              )}
              {activeScreen === 'workout' && (
                <WorkoutReplicaScreen
                  theme={theme}
                  onNavigate={(screen) => handleSelectScreen(screen, false)}
                  viewMode={workoutViewMode}
                  onViewModeChange={setWorkoutViewMode}
                />
              )}
              {activeScreen === 'flow' && <FlowReplicaScreen theme={theme} />}
              {activeScreen === 'ai-review' && (
                <ReviewsReplicaScreen
                  theme={theme}
                  onNavigate={(screen) => handleSelectScreen(screen, false)}
                />
              )}
            </div>

            {/* Interactive Phone Bottom LtTabBar (hidden on active workout route matching LtNavHost.kt) */}
            <div
              className="shrink-0 lt-theme-transition"
              style={{
                backgroundColor: theme.surfaceBg,
                borderTop: hideBottomTabBar ? 'none' : `1px solid ${theme.surfaceAsh}`,
              }}
            >
              {!hideBottomTabBar && (
                <div className="relative h-[48px] w-full flex items-center">
                  {/* Sliding liquid accent pill behind active icon */}
                  <div
                    aria-hidden="true"
                    className="absolute top-[5px] w-[44px] h-[24px] rounded-full pointer-events-none"
                    style={{
                      left: `${10 + activeBottomTabIndex * 20}%`,
                      transform: 'translateX(-50%)',
                      backgroundColor: hexAlpha(theme.accent, 0.14),
                      transition: 'left 240ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease',
                    }}
                  />

                  {LT_BOTTOM_TABS.map((tab, index) => {
                    const selected = index === activeBottomTabIndex;
                    const tint = selected ? theme.accent : hexAlpha(theme.textPrimary, 0.4);
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleSelectScreen(tab.targetScreen, Boolean(tab.isGoals))}
                        aria-label={`Open ${tab.label} tab`}
                        aria-current={selected ? 'page' : undefined}
                        className="flex-1 h-full flex flex-col items-center justify-center gap-0.5 relative z-10 cursor-pointer"
                      >
                        <span
                          className="transition-transform duration-150 flex items-center justify-center"
                          style={{
                            transform: selected ? 'scale(1.06)' : 'scale(1)',
                            color: tint,
                          }}
                        >
                          {tab.id === 'tab-home' && <Home size={18} strokeWidth={1.9} />}
                          {tab.id === 'tab-flow' && <FlowTabIcon color={tint} />}
                          {tab.id === 'tab-goals' && <Target size={18} strokeWidth={1.9} />}
                          {tab.id === 'tab-chat' && <MessageCircle size={18} strokeWidth={1.9} />}
                          {tab.id === 'tab-hub' && <LayoutGrid size={18} strokeWidth={1.9} />}
                        </span>
                        <span
                          className="text-[9px] font-medium leading-none"
                          style={{ color: tint }}
                        >
                          {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Android Bottom Navigation Gesture Bar */}
              <div className="h-[13px] flex items-center justify-center">
                <div
                  className="w-[92px] h-[3.5px] rounded-full lt-theme-transition"
                  style={{ backgroundColor: hexAlpha(theme.textPrimary, 0.28) }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Caption footer under phone */}
      <div className="mt-4 max-w-[340px] px-2 text-center">
        <p className="text-sm font-semibold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
          {activeMeta.title}
        </p>
        <p className="text-xs mt-1 leading-relaxed" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
          {activeMeta.caption}
        </p>
      </div>
    </div>
  );
};
