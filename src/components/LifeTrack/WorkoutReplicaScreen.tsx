import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  ChevronRight,
  MessageCircle,
  MoreVertical,
  RotateCcw,
  Star,
  Timer,
  X,
} from 'lucide-react';
import { LT_STATUS, LtPalette, LtScreenId, hexAlpha } from './ltTokens';

interface WorkoutReplicaScreenProps {
  theme: LtPalette;
  onNavigate: (screen: LtScreenId) => void;
  viewMode: 'active' | 'days';
  onViewModeChange: (mode: 'active' | 'days') => void;
}

interface LoggedSetEntry {
  setNumber: number;
  weight: string;
  reps: string;
  isPr?: boolean;
}

interface SessionExerciseConfig {
  id: string;
  name: string;
  muscle: string;
  secondaryMuscles: string;
  equipment: string;
  level: string;
  targetSets: number;
  targetReps: number;
  isBodyweight?: boolean;
  lastTimeLabel: string;
  bestLabel: string;
  bestScore: string;
  sessionsCount: string;
  totalSetsCount: string;
  initialLoggedSets: LoggedSetEntry[];
  initialReps: string;
  initialWeight: string;
  pastSessions: { date: string; summary: string }[];
  howTo: string[];
}

interface WorkoutDayCard {
  name: string;
  lastPlayed: string;
  exerciseIndex: number;
}

const REP_CHIPS = [6, 8, 10, 12] as const;
const REST_TOTAL_SECONDS = 90;

/** Exact path strings from WorkoutBrandLogo.kt */
const WORKOUT_BRAND_PATHS = [
  'M 110.0 107.0 L 109.0 108.0 L 108.0 108.0 L 90.0 126.0 L 90.0 127.0 L 87.0 129.0 L 87.0 130.0 L 46.0 171.0 L 46.0 172.0 L 26.0 192.0 L 26.0 193.0 L 25.0 194.0 L 25.0 195.0 L 22.0 200.0 L 22.0 203.0 L 21.0 204.0 L 21.0 208.0 L 20.0 209.0 L 20.0 214.0 L 21.0 215.0 L 21.0 221.0 L 22.0 222.0 L 22.0 224.0 L 23.0 225.0 L 23.0 226.0 L 24.0 227.0 L 25.0 230.0 L 27.0 232.0 L 27.0 233.0 L 33.0 239.0 L 34.0 239.0 L 39.0 243.0 L 41.0 243.0 L 42.0 244.0 L 44.0 244.0 L 45.0 245.0 L 49.0 245.0 L 50.0 246.0 L 77.0 246.0 L 78.0 245.0 L 83.0 245.0 L 84.0 246.0 L 130.0 246.0 L 131.0 245.0 L 137.0 245.0 L 138.0 246.0 L 149.0 246.0 L 150.0 245.0 L 151.0 246.0 L 151.0 249.0 L 148.0 254.0 L 148.0 256.0 L 145.0 261.0 L 145.0 263.0 L 142.0 268.0 L 142.0 270.0 L 139.0 275.0 L 139.0 277.0 L 136.0 282.0 L 136.0 284.0 L 134.0 287.0 L 134.0 289.0 L 133.0 290.0 L 133.0 291.0 L 130.0 296.0 L 130.0 298.0 L 127.0 303.0 L 127.0 305.0 L 124.0 310.0 L 124.0 312.0 L 121.0 317.0 L 121.0 319.0 L 118.0 324.0 L 118.0 326.0 L 115.0 331.0 L 115.0 333.0 L 112.0 338.0 L 112.0 341.0 L 111.0 342.0 L 111.0 353.0 L 112.0 354.0 L 112.0 356.0 L 113.0 357.0 L 113.0 359.0 L 114.0 360.0 L 114.0 361.0 L 115.0 362.0 L 116.0 365.0 L 120.0 369.0 L 120.0 370.0 L 121.0 371.0 L 122.0 371.0 L 125.0 374.0 L 126.0 374.0 L 128.0 376.0 L 129.0 376.0 L 130.0 377.0 L 132.0 377.0 L 133.0 378.0 L 135.0 378.0 L 136.0 379.0 L 140.0 379.0 L 141.0 380.0 L 149.0 380.0 L 150.0 379.0 L 154.0 379.0 L 155.0 378.0 L 157.0 378.0 L 158.0 377.0 L 160.0 377.0 L 161.0 376.0 L 164.0 375.0 L 167.0 372.0 L 168.0 372.0 L 205.0 335.0 L 205.0 334.0 L 234.0 305.0 L 234.0 302.0 L 216.0 284.0 L 213.0 284.0 L 191.0 306.0 L 191.0 307.0 L 151.0 347.0 L 145.0 347.0 L 143.0 345.0 L 143.0 339.0 L 144.0 338.0 L 144.0 337.0 L 147.0 332.0 L 147.0 330.0 L 149.0 327.0 L 149.0 325.0 L 150.0 324.0 L 150.0 323.0 L 153.0 318.0 L 153.0 316.0 L 156.0 311.0 L 156.0 309.0 L 159.0 304.0 L 159.0 302.0 L 160.0 301.0 L 160.0 300.0 L 163.0 295.0 L 163.0 293.0 L 165.0 290.0 L 165.0 288.0 L 166.0 287.0 L 166.0 286.0 L 169.0 281.0 L 169.0 279.0 L 170.0 278.0 L 170.0 277.0 L 173.0 272.0 L 173.0 270.0 L 176.0 265.0 L 176.0 263.0 L 177.0 262.0 L 177.0 261.0 L 180.0 256.0 L 180.0 254.0 L 183.0 249.0 L 183.0 247.0 L 184.0 246.0 L 184.0 245.0 L 187.0 240.0 L 187.0 238.0 L 188.0 237.0 L 188.0 229.0 L 187.0 228.0 L 187.0 226.0 L 186.0 225.0 L 186.0 224.0 L 184.0 222.0 L 184.0 221.0 L 183.0 220.0 L 182.0 220.0 L 180.0 218.0 L 179.0 218.0 L 176.0 216.0 L 55.0 216.0 L 54.0 215.0 L 53.0 215.0 L 51.0 213.0 L 51.0 209.0 L 52.0 208.0 L 52.0 207.0 L 81.0 178.0 L 81.0 177.0 L 111.0 147.0 L 111.0 146.0 L 129.0 128.0 L 129.0 125.0 L 112.0 108.0 L 111.0 108.0 Z',
  'M 203.0 20.0 L 202.0 21.0 L 199.0 21.0 L 198.0 22.0 L 196.0 22.0 L 195.0 23.0 L 194.0 23.0 L 193.0 24.0 L 190.0 25.0 L 188.0 27.0 L 187.0 27.0 L 157.0 57.0 L 157.0 58.0 L 126.0 89.0 L 126.0 90.0 L 125.0 91.0 L 125.0 93.0 L 143.0 111.0 L 145.0 111.0 L 146.0 110.0 L 147.0 110.0 L 147.0 109.0 L 181.0 75.0 L 181.0 74.0 L 182.0 73.0 L 183.0 73.0 L 188.0 68.0 L 188.0 67.0 L 203.0 52.0 L 204.0 52.0 L 205.0 51.0 L 210.0 51.0 L 213.0 54.0 L 213.0 57.0 L 212.0 58.0 L 212.0 59.0 L 210.0 62.0 L 210.0 64.0 L 209.0 65.0 L 209.0 66.0 L 208.0 67.0 L 208.0 68.0 L 206.0 71.0 L 206.0 73.0 L 205.0 74.0 L 205.0 75.0 L 203.0 78.0 L 203.0 80.0 L 202.0 81.0 L 202.0 82.0 L 200.0 85.0 L 200.0 87.0 L 199.0 88.0 L 199.0 89.0 L 198.0 90.0 L 198.0 91.0 L 196.0 94.0 L 196.0 96.0 L 195.0 97.0 L 195.0 98.0 L 194.0 99.0 L 194.0 100.0 L 192.0 103.0 L 192.0 105.0 L 191.0 106.0 L 191.0 107.0 L 189.0 110.0 L 189.0 112.0 L 188.0 113.0 L 188.0 114.0 L 187.0 115.0 L 187.0 116.0 L 185.0 119.0 L 185.0 121.0 L 184.0 122.0 L 184.0 123.0 L 182.0 126.0 L 182.0 128.0 L 181.0 129.0 L 181.0 130.0 L 180.0 131.0 L 180.0 132.0 L 178.0 135.0 L 178.0 137.0 L 177.0 138.0 L 177.0 139.0 L 176.0 140.0 L 176.0 141.0 L 174.0 144.0 L 174.0 146.0 L 172.0 149.0 L 172.0 151.0 L 171.0 152.0 L 171.0 153.0 L 170.0 154.0 L 170.0 155.0 L 168.0 158.0 L 168.0 160.0 L 167.0 161.0 L 167.0 170.0 L 168.0 171.0 L 168.0 173.0 L 169.0 174.0 L 169.0 175.0 L 171.0 177.0 L 171.0 178.0 L 174.0 181.0 L 175.0 181.0 L 178.0 183.0 L 180.0 183.0 L 181.0 184.0 L 302.0 184.0 L 305.0 187.0 L 305.0 190.0 L 304.0 191.0 L 304.0 192.0 L 254.0 242.0 L 254.0 243.0 L 230.0 267.0 L 230.0 269.0 L 236.0 275.0 L 236.0 276.0 L 248.0 288.0 L 251.0 288.0 L 252.0 287.0 L 252.0 286.0 L 304.0 234.0 L 304.0 233.0 L 328.0 209.0 L 328.0 208.0 L 330.0 206.0 L 330.0 205.0 L 331.0 204.0 L 331.0 203.0 L 333.0 200.0 L 333.0 198.0 L 334.0 197.0 L 334.0 194.0 L 335.0 193.0 L 335.0 180.0 L 334.0 179.0 L 334.0 176.0 L 333.0 175.0 L 333.0 173.0 L 332.0 172.0 L 331.0 169.0 L 329.0 167.0 L 329.0 166.0 L 322.0 159.0 L 321.0 159.0 L 320.0 158.0 L 319.0 158.0 L 318.0 157.0 L 317.0 157.0 L 314.0 155.0 L 312.0 155.0 L 311.0 154.0 L 204.0 154.0 L 203.0 153.0 L 203.0 151.0 L 205.0 148.0 L 205.0 146.0 L 206.0 145.0 L 206.0 144.0 L 207.0 143.0 L 207.0 142.0 L 209.0 139.0 L 209.0 137.0 L 210.0 136.0 L 210.0 135.0 L 211.0 134.0 L 211.0 133.0 L 213.0 130.0 L 213.0 128.0 L 215.0 125.0 L 215.0 123.0 L 216.0 122.0 L 216.0 121.0 L 217.0 120.0 L 217.0 119.0 L 219.0 116.0 L 219.0 114.0 L 220.0 113.0 L 220.0 112.0 L 222.0 109.0 L 222.0 107.0 L 223.0 106.0 L 223.0 105.0 L 224.0 104.0 L 224.0 103.0 L 225.0 102.0 L 225.0 101.0 L 227.0 98.0 L 227.0 96.0 L 229.0 93.0 L 229.0 91.0 L 230.0 90.0 L 230.0 89.0 L 231.0 88.0 L 231.0 87.0 L 232.0 86.0 L 232.0 85.0 L 234.0 82.0 L 234.0 80.0 L 235.0 79.0 L 235.0 78.0 L 237.0 75.0 L 237.0 73.0 L 238.0 72.0 L 238.0 71.0 L 240.0 68.0 L 240.0 66.0 L 241.0 65.0 L 241.0 64.0 L 243.0 61.0 L 243.0 58.0 L 244.0 57.0 L 244.0 46.0 L 243.0 45.0 L 243.0 42.0 L 242.0 41.0 L 242.0 39.0 L 241.0 38.0 L 241.0 37.0 L 239.0 35.0 L 239.0 34.0 L 237.0 32.0 L 237.0 31.0 L 232.0 26.0 L 231.0 26.0 L 229.0 24.0 L 228.0 24.0 L 227.0 23.0 L 225.0 23.0 L 224.0 22.0 L 222.0 22.0 L 221.0 21.0 L 218.0 21.0 L 217.0 20.0 Z',
];

const SESSION_EXERCISES: SessionExerciseConfig[] = [
  {
    id: 'incline-db-press',
    name: 'Incline DB Press',
    muscle: 'Chest',
    secondaryMuscles: 'Front Delts, Triceps',
    equipment: 'Dumbbell',
    level: 'Intermediate',
    targetSets: 4,
    targetReps: 10,
    lastTimeLabel: '32.5kg × 10',
    bestLabel: '35kg × 8',
    bestScore: '412',
    sessionsCount: '14',
    totalSetsCount: '52',
    initialLoggedSets: [
      { setNumber: 1, weight: '32.5', reps: '10' },
      { setNumber: 2, weight: '32.5', reps: '10' },
    ],
    initialReps: '10',
    initialWeight: '32.5',
    pastSessions: [
      { date: '2026-11-15', summary: '32.5kg×10  ·  32.5kg×10  ·  30kg×12' },
      { date: '2026-11-08', summary: '30kg×10  ·  30kg×10  ·  30kg×10' },
    ],
    howTo: [
      'Set bench angle to 30° and retract shoulder blades.',
      'Lower dumbbells with elbows tucked ~45° to upper chest.',
      'Drive up under control without bouncing at the bottom.',
    ],
  },
  {
    id: 'dips',
    name: 'Dips',
    muscle: 'Chest',
    secondaryMuscles: 'Triceps, Front Delts',
    equipment: 'Bodyweight',
    level: 'Intermediate',
    targetSets: 3,
    targetReps: 12,
    isBodyweight: true,
    lastTimeLabel: 'BW+10kg × 12',
    bestLabel: 'BW+15kg × 10',
    bestScore: '368',
    sessionsCount: '11',
    totalSetsCount: '33',
    initialLoggedSets: [{ setNumber: 1, weight: '10', reps: '12' }],
    initialReps: '12',
    initialWeight: '10',
    pastSessions: [
      { date: '2026-11-15', summary: 'BW+10kg×12  ·  BW+10kg×12  ·  BW+10kg×10' },
      { date: '2026-11-08', summary: 'BW+10kg×10  ·  BW+10kg×10  ·  BW×12' },
    ],
    howTo: [
      'Support bodyweight cleanly with a slight forward torso lean.',
      'Descend until upper arms reach parallel with elbows tucked.',
      'Press smoothly back to full lockout while keeping shoulders down.',
    ],
  },
  {
    id: 'cable-flys',
    name: 'Cable Flys',
    muscle: 'Chest',
    secondaryMuscles: 'Front Delts',
    equipment: 'Cable',
    level: 'Beginner',
    targetSets: 3,
    targetReps: 12,
    lastTimeLabel: '15kg × 12',
    bestLabel: '17.5kg × 10',
    bestScore: '295',
    sessionsCount: '16',
    totalSetsCount: '48',
    initialLoggedSets: [],
    initialReps: '12',
    initialWeight: '15',
    pastSessions: [
      { date: '2026-11-15', summary: '15kg×12  ·  15kg×12  ·  15kg×10' },
      { date: '2026-11-08', summary: '12.5kg×12  ·  15kg×12  ·  15kg×12' },
    ],
    howTo: [
      'Step into a staggered stance with a soft bend in both elbows.',
      'Bring handles together in a wide arc across mid-chest.',
      'Control the stretch back with shoulder blades pinned.',
    ],
  },
  {
    id: 'dumbbell-shoulder-press',
    name: 'Seated DB Press',
    muscle: 'Shoulders',
    secondaryMuscles: 'Triceps, Upper Chest',
    equipment: 'Dumbbell',
    level: 'Intermediate',
    targetSets: 4,
    targetReps: 8,
    lastTimeLabel: '24kg × 8',
    bestLabel: '26kg × 8',
    bestScore: '380',
    sessionsCount: '12',
    totalSetsCount: '44',
    initialLoggedSets: [],
    initialReps: '8',
    initialWeight: '24',
    pastSessions: [
      { date: '2026-11-15', summary: '24kg×8  ·  24kg×8  ·  22kg×10' },
      { date: '2026-11-08', summary: '22kg×10  ·  22kg×9  ·  22kg×8' },
    ],
    howTo: [
      'Brace core with lower back lightly contacting the upright pad.',
      'Start dumbbells at ear height with forearms vertical.',
      'Press overhead without flaring ribs.',
    ],
  },
  {
    id: 'single-arm-pushdown',
    name: 'Rope Pushdown',
    muscle: 'Triceps',
    secondaryMuscles: 'Forearms',
    equipment: 'Cable',
    level: 'Beginner',
    targetSets: 3,
    targetReps: 12,
    lastTimeLabel: '25kg × 12',
    bestLabel: '30kg × 10',
    bestScore: '310',
    sessionsCount: '15',
    totalSetsCount: '45',
    initialLoggedSets: [],
    initialReps: '12',
    initialWeight: '25',
    pastSessions: [
      { date: '2026-11-15', summary: '25kg×12  ·  25kg×12  ·  25kg×11' },
      { date: '2026-11-08', summary: '22.5kg×12  ·  25kg×12  ·  25kg×10' },
    ],
    howTo: [
      'Pin upper arms close to your sides throughout every rep.',
      'Extend forearms down and split the rope at bottom contraction.',
      'Return slowly under tension without shoulder swing.',
    ],
  },
];

const WORKOUT_DAYS: WorkoutDayCard[] = [
  { name: 'Push day', lastPlayed: 'Oct 1', exerciseIndex: 0 },
  { name: 'Push PR', lastPlayed: 'Nov 15', exerciseIndex: 0 },
  { name: 'Pull day', lastPlayed: 'Nov 16', exerciseIndex: 1 },
  { name: 'Leg day', lastPlayed: '3d ago', exerciseIndex: 2 },
  { name: 'Weak day', lastPlayed: 'Never played', exerciseIndex: 3 },
];

function formatClockSeconds(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatStripChip(set: LoggedSetEntry, isBodyweight?: boolean): string {
  const repsText = set.reps.trim() || '?';
  const weightText = set.weight.trim();
  const prSuffix = set.isPr ? ' · PR' : '';
  if (isBodyweight && weightText) {
    return `S${set.setNumber} · BW+${weightText}kg×${repsText}${prSuffix}`;
  }
  if (isBodyweight) {
    return `S${set.setNumber} · BW×${repsText}${prSuffix}`;
  }
  if (weightText) {
    return `S${set.setNumber} · ${weightText}kg×${repsText}${prSuffix}`;
  }
  return `S${set.setNumber} · ${repsText}r${prSuffix}`;
}

export const WorkoutReplicaScreen: React.FC<WorkoutReplicaScreenProps> = ({
  theme,
  onNavigate,
  viewMode,
  onViewModeChange,
}) => {
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [modeTab, setModeTab] = useState<'workout' | 'info'>('workout');
  const [loggedSets, setLoggedSets] = useState<LoggedSetEntry[]>(
    SESSION_EXERCISES[0].initialLoggedSets,
  );
  const [currentSetNumber, setCurrentSetNumber] = useState<number>(
    SESSION_EXERCISES[0].initialLoggedSets.length + 1,
  );
  const [repsInput, setRepsInput] = useState<string>(SESSION_EXERCISES[0].initialReps);
  const [weightInput, setWeightInput] = useState<string>(SESSION_EXERCISES[0].initialWeight);
  const [elapsedSeconds, setElapsedSeconds] = useState(24 * 60 + 18);
  const [restRemaining, setRestRemaining] = useState(72);
  const [failureAchieved, setFailureAchieved] = useState(false);
  const [prModeActive, setPrModeActive] = useState(false);

  const activeExercise = SESSION_EXERCISES[exerciseIndex] ?? SESSION_EXERCISES[0];

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setRestRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const loadExerciseState = (nextIdx: number) => {
    const safeIdx = ((nextIdx % SESSION_EXERCISES.length) + SESSION_EXERCISES.length) % SESSION_EXERCISES.length;
    const next = SESSION_EXERCISES[safeIdx];
    setExerciseIndex(safeIdx);
    setLoggedSets(next.initialLoggedSets);
    setCurrentSetNumber(next.initialLoggedSets.length + 1);
    setRepsInput(next.initialReps);
    setWeightInput(next.initialWeight);
    setFailureAchieved(false);
    setPrModeActive(false);
  };

  const handleAdvanceOrFinish = () => {
    if (currentSetNumber < activeExercise.targetSets) {
      const nextEntry: LoggedSetEntry = {
        setNumber: currentSetNumber,
        reps: repsInput.trim() || String(activeExercise.targetReps),
        weight: weightInput.trim(),
        isPr: prModeActive,
      };
      setLoggedSets((prev) => [
        ...prev.filter((row) => row.setNumber !== currentSetNumber),
        nextEntry,
      ].sort((a, b) => a.setNumber - b.setNumber));
      setCurrentSetNumber((prev) => prev + 1);
      setRestRemaining(REST_TOTAL_SECONDS);
      setFailureAchieved(false);
      setPrModeActive(false);
      return;
    }

    // Finish Exercise -> advance cleanly to next exercise in Push Day
    loadExerciseState(exerciseIndex + 1);
    setRestRemaining(REST_TOTAL_SECONDS);
  };

  const handleFinishEarly = () => {
    loadExerciseState(exerciseIndex + 1);
    setRestRemaining(REST_TOTAL_SECONDS);
  };

  const handleUndoLastSet = () => {
    if (loggedSets.length === 0) return;
    const last = loggedSets[loggedSets.length - 1];
    setLoggedSets((prev) => prev.slice(0, -1));
    setCurrentSetNumber(last.setNumber);
    setRepsInput(last.reps);
    setWeightInput(last.weight);
  };

  const handleCopySameWeight = () => {
    const previous = loggedSets[loggedSets.length - 1];
    if (!previous?.weight.trim()) return;
    setWeightInput(previous.weight);
  };

  const handleNumericChange = (raw: string, allowDecimal: boolean, setter: (v: string) => void) => {
    const pattern = allowDecimal ? /^[0-9]*\.?[0-9]*$/ : /^[0-9]*$/;
    if (raw === '' || pattern.test(raw)) {
      setter(raw);
    }
  };

  // --- B. WORKOUT DAYS GRID VIEW (WorkoutDaysScreen.kt / 11-workout.png) ---
  if (viewMode === 'days') {
    return (
      <div className="px-3 py-2 flex flex-col gap-3">
        {/* Top bar matching WorkoutDaysScreen.kt */}
        <div className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="Back to Home"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: theme.textPrimary }}
          >
            <ArrowLeft size={18} strokeWidth={2.2} />
          </button>

          <div className="flex items-center gap-2">
            <svg width="20" height="22" viewBox="0 0 356 401" fill="none" aria-hidden="true">
              {WORKOUT_BRAND_PATHS.map((d, i) => (
                <path key={i} d={d} fill={theme.accent} />
              ))}
            </svg>
            <span
              className="text-[15px] font-bold tracking-tight"
              style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
            >
              LifeTrack
            </span>
          </div>

          <button
            type="button"
            onClick={() => onViewModeChange('active')}
            aria-label="Resume Push day"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: hexAlpha(theme.textPrimary, 0.72) }}
          >
            <MoreVertical size={16} strokeWidth={2} />
          </button>
        </div>

        {/* 2-Column Workout Days Grid */}
        <div className="grid grid-cols-2 gap-2.5 pb-2">
          {WORKOUT_DAYS.map((day) => (
            <button
              key={day.name}
              type="button"
              onClick={() => {
                loadExerciseState(day.exerciseIndex);
                onViewModeChange('active');
              }}
              className="text-left p-3 flex flex-col justify-between min-h-[82px] cursor-pointer lt-theme-transition"
              style={{
                backgroundColor: theme.surfaceCard,
                border: `1px solid ${theme.surfaceAsh}`,
                borderRadius: '12px',
              }}
            >
              <div className="flex items-start justify-between gap-1.5">
                <span
                  className="text-[13.5px] font-bold leading-snug"
                  style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
                >
                  {day.name}
                </span>
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-[7px] flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: theme.surfaceBg,
                    color: hexAlpha(theme.textPrimary, 0.55),
                  }}
                >
                  <MoreVertical size={12} strokeWidth={2} />
                </span>
              </div>
              <span
                className="text-[10px] mt-2 leading-tight"
                style={{ color: hexAlpha(theme.textPrimary, 0.58) }}
              >
                Last played: {day.lastPlayed}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // --- A. ACTIVE WORKOUT VIEW (WorkoutActiveScreen.kt) ---
  const restElapsedFraction =
    restRemaining > 0 ? Math.min(1, Math.max(0, 1 - restRemaining / REST_TOTAL_SECONDS)) : 1;
  const previousLoggedSet = loggedSets[loggedSets.length - 1];
  const canCopyWeight = Boolean(previousLoggedSet?.weight.trim());
  const isFinalSet = currentSetNumber >= activeExercise.targetSets;
  const weightBoxLabel = activeExercise.isBodyweight ? '+ KG' : 'KG';

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* 1. ActiveWorkoutHeader */}
      <div className="px-2 pt-1.5 pb-1 flex items-center justify-between gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onViewModeChange('days')}
          aria-label="Exit workout to days"
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
        >
          <X size={17} color={LT_STATUS.danger} strokeWidth={2.2} />
        </button>

        <div className="flex-1 min-w-0 flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-1.5 max-w-full">
            <span
              className="text-[13px] font-semibold leading-tight truncate"
              style={{ color: theme.textPrimary }}
            >
              {activeExercise.name}
            </span>
            <button
              type="button"
              onClick={() => setModeTab((prev) => (prev === 'workout' ? 'info' : 'workout'))}
              className="px-2 py-0.5 rounded-full text-[9.5px] font-bold shrink-0 cursor-pointer lt-theme-transition"
              style={{
                backgroundColor: hexAlpha(theme.accent, 0.1),
                border: `1px solid ${hexAlpha(theme.accent, 0.6)}`,
                color: theme.textPrimary,
              }}
            >
              {activeExercise.muscle}
            </button>
          </div>
          <span
            className="text-[10px] mt-0.5 tabular-nums"
            style={{ color: hexAlpha(theme.textPrimary, 0.6) }}
          >
            {exerciseIndex + 1} of {SESSION_EXERCISES.length} • {formatClockSeconds(elapsedSeconds)}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('ai-review')}
            aria-label="Ask workout coach"
            className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer lt-theme-transition"
            style={{
              backgroundColor: hexAlpha(theme.accent, 0.1),
              border: `1px solid ${hexAlpha(theme.accent, 0.6)}`,
              color: theme.accent,
            }}
          >
            <MessageCircle size={13} strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => setModeTab((prev) => (prev === 'workout' ? 'info' : 'workout'))}
            aria-label="Toggle session info"
            className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: theme.accent }}
          >
            <BarChart3 size={15} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* 2. ActiveRestBanner (clickable stripe to skip or restart 90s rest) */}
      <button
        type="button"
        onClick={() => setRestRemaining((prev) => (prev > 0 ? 0 : REST_TOTAL_SECONDS))}
        aria-label={restRemaining > 0 ? 'Skip active rest timer' : 'Restart 90 second rest timer'}
        className="mx-3 mt-0.5 rounded-[12px] overflow-hidden text-left shrink-0 cursor-pointer lt-theme-transition"
        style={{
          backgroundColor: hexAlpha(theme.accent, 0.12),
          border: `1px solid ${hexAlpha(theme.accent, 0.28)}`,
        }}
      >
        <div className="px-2.5 pt-1.5 pb-1 flex items-center gap-1.5">
          <Timer size={12} color={theme.accent} strokeWidth={2.2} className="shrink-0" />
          <span className="text-[11px] font-semibold tabular-nums" style={{ color: theme.accent }}>
            {restRemaining > 0 ? `Rest: ${formatClockSeconds(restRemaining)}` : 'Rest over'}
          </span>
          <span
            className="flex-1 text-right text-[9.5px] truncate tabular-nums"
            style={{ color: hexAlpha(theme.textPrimary, 0.65) }}
          >
            This exercise: 90s · global: 120s
          </span>
        </div>
        <div className="px-2.5 pb-1.5">
          <div
            className="w-full h-[3px] rounded-full overflow-hidden"
            style={{ backgroundColor: hexAlpha(theme.textPrimary, 0.1) }}
          >
            <div
              className="h-full rounded-full transition-all duration-500 ease-linear"
              style={{
                width: `${restElapsedFraction * 100}%`,
                backgroundColor: theme.accent,
              }}
            />
          </div>
        </div>
      </button>

      {/* 3. ActiveWorkoutModeTabs */}
      <div
        className="mx-3 mt-1.5 p-[3px] rounded-full flex items-center shrink-0 lt-theme-transition"
        role="tablist"
        aria-label="Workout screen view mode"
        style={{
          backgroundColor: theme.surfaceCard,
          border: `1px solid ${theme.surfaceAsh}`,
        }}
      >
        {(['workout', 'info'] as const).map((tab) => {
          const isSelected = modeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setModeTab(tab)}
              className="flex-1 py-1 rounded-full text-[11px] font-semibold capitalize cursor-pointer lt-theme-transition"
              style={{
                backgroundColor: isSelected ? theme.accent : 'transparent',
                color: isSelected ? theme.onAccent : hexAlpha(theme.textPrimary, 0.75),
              }}
            >
              {tab === 'workout' ? 'Workout' : 'Info'}
            </button>
          );
        })}
      </div>

      {/* 4. Pager Page 0 (SetLoggerContent + WorkoutSetFooter) OR Page 1 (Info) */}
      {modeTab === 'workout' ? (
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Centered SetLoggerContent (BoxWithConstraints verticalArrangement=Center) */}
          <div className="flex-1 min-h-0 flex flex-col justify-center items-center px-3 py-1">
            {/* Set Headline */}
            <div className="flex items-center justify-center gap-1.5">
              <h4
                className="text-[21px] font-bold leading-tight text-center"
                style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
              >
                Set {currentSetNumber} of {activeExercise.targetSets}
              </h4>
              {prModeActive && (
                <span
                  className="px-1.5 py-0.5 rounded-full text-[8.5px] font-bold"
                  style={{ backgroundColor: LT_STATUS.warning, color: LT_STATUS.onWarning }}
                >
                  PR
                </span>
              )}
            </div>

            {/* Last Time / Best Summary */}
            <p
              className="text-[10.5px] mt-0.5 mb-2.5 text-center truncate max-w-full"
              style={{ color: hexAlpha(theme.textPrimary, 0.6) }}
            >
              Last time: {activeExercise.lastTimeLabel} • Best: {activeExercise.bestLabel}
            </p>

            {/* Two side-by-side LoggerNumberBoxes: REPS (left) and KG (right) */}
            <div className="w-full grid grid-cols-2 gap-2">
              <label
                className="rounded-[10px] px-2.5 py-1.5 flex flex-col items-center cursor-text lt-theme-transition"
                style={{
                  backgroundColor: theme.surfaceCard,
                  border: `1px solid ${theme.surfaceAsh}`,
                }}
              >
                <span
                  className="text-[10px] font-semibold tracking-[0.1em] uppercase"
                  style={{ color: hexAlpha(theme.textPrimary, 0.55) }}
                >
                  REPS
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Reps"
                  placeholder="0"
                  value={repsInput}
                  onChange={(e) => handleNumericChange(e.target.value, false, setRepsInput)}
                  className="w-full bg-transparent text-center text-[24px] font-bold leading-tight tabular-nums outline-none mt-0.5"
                  style={{
                    color: theme.textPrimary,
                    caretColor: theme.accent,
                  }}
                />
              </label>

              <label
                className="rounded-[10px] px-2.5 py-1.5 flex flex-col items-center cursor-text lt-theme-transition"
                style={{
                  backgroundColor: theme.surfaceCard,
                  border: `1px solid ${theme.surfaceAsh}`,
                }}
              >
                <span
                  className="text-[10px] font-semibold tracking-[0.1em] uppercase"
                  style={{ color: hexAlpha(theme.textPrimary, 0.55) }}
                >
                  {weightBoxLabel}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  aria-label={activeExercise.isBodyweight ? 'Added weight in kg' : 'Weight in kg'}
                  placeholder="0"
                  value={weightInput}
                  onChange={(e) => handleNumericChange(e.target.value, true, setWeightInput)}
                  className="w-full bg-transparent text-center text-[24px] font-bold leading-tight tabular-nums outline-none mt-0.5"
                  style={{
                    color: theme.textPrimary,
                    caretColor: theme.accent,
                  }}
                />
              </label>
            </div>

            {/* Quick Controls Row: SegmentedRepChips [6|8|10|12] + Same weight as last set */}
            <div className="w-full grid grid-cols-2 gap-2 mt-1.5 items-stretch">
              <div
                className={`flex items-center overflow-hidden rounded-[8px] lt-theme-transition ${
                  currentSetNumber <= 1 ? 'col-span-2' : ''
                }`}
                style={{
                  backgroundColor: theme.surfaceCard,
                  border: `1px solid ${theme.surfaceAsh}`,
                }}
              >
                {REP_CHIPS.map((reps, idx) => {
                  const selected = repsInput === String(reps);
                  return (
                    <button
                      key={reps}
                      type="button"
                      onClick={() => setRepsInput(String(reps))}
                      aria-label={`Set reps to ${reps}`}
                      aria-pressed={selected}
                      className="flex-1 py-2 text-[11px] font-semibold cursor-pointer lt-theme-transition"
                      style={{
                        backgroundColor: selected ? theme.accent : theme.surfaceCard,
                        color: selected ? theme.onAccent : theme.textPrimary,
                        borderLeft: idx > 0 ? `1px solid ${theme.surfaceAsh}` : 'none',
                      }}
                    >
                      {reps}
                    </button>
                  );
                })}
              </div>

              {currentSetNumber > 1 && (
                <button
                  type="button"
                  onClick={handleCopySameWeight}
                  disabled={!canCopyWeight}
                  className="rounded-[8px] px-2 py-1 text-[10px] font-semibold leading-tight text-center flex items-center justify-center lt-theme-transition"
                  style={{
                    backgroundColor: theme.surfaceBg,
                    border: `1px solid ${theme.surfaceAsh}`,
                    color: theme.accent,
                    opacity: canCopyWeight ? 1 : 0.4,
                    cursor: canCopyWeight ? 'pointer' : 'default',
                  }}
                >
                  {activeExercise.isBodyweight ? 'Same added weight as last set' : 'Same weight as last set'}
                </button>
              )}
            </div>

            {/* Centered Failure achieved? checkbox row (plain row, no card border) */}
            <button
              type="button"
              role="checkbox"
              aria-checked={failureAchieved}
              onClick={() => setFailureAchieved((prev) => !prev)}
              className="mt-2.5 inline-flex items-center gap-2 px-2 py-1 cursor-pointer"
            >
              <span
                className="w-[15px] h-[15px] rounded-[3px] flex items-center justify-center transition-colors"
                style={{
                  backgroundColor: failureAchieved ? theme.accent : 'transparent',
                  border: `1.5px solid ${
                    failureAchieved ? theme.accent : hexAlpha(theme.textPrimary, 0.6)
                  }`,
                }}
              >
                {failureAchieved && <Check size={11} color={theme.onAccent} strokeWidth={3} />}
              </span>
              <span className="text-[11.5px]" style={{ color: theme.textPrimary }}>
                Failure achieved?
              </span>
            </button>

            {/* LoggedSetStrip: Undo + S1/S2 prior set pills */}
            {loggedSets.length > 0 && (
              <div className="mt-1.5 w-full flex items-center justify-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleUndoLastSet}
                  aria-label="Undo last logged set"
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold cursor-pointer lt-theme-transition"
                  style={{
                    backgroundColor: theme.surfaceCard,
                    border: `1px solid ${theme.surfaceAsh}`,
                    color: theme.accent,
                  }}
                >
                  <RotateCcw size={10} strokeWidth={2.2} />
                  Undo
                </button>
                {loggedSets.map((row) => (
                  <button
                    key={row.setNumber}
                    type="button"
                    onClick={() => {
                      setRepsInput(row.reps);
                      setWeightInput(row.weight);
                    }}
                    className="rounded-full px-2 py-0.5 text-[10px] tabular-nums cursor-pointer lt-theme-transition"
                    style={{
                      backgroundColor: theme.surfaceCard,
                      border: `1px solid ${theme.surfaceAsh}`,
                      color: hexAlpha(theme.textPrimary, 0.8),
                    }}
                  >
                    {formatStripChip(row, activeExercise.isBodyweight)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bottom WorkoutSetFooter: Divider + straddling PR Mode pill + Stacked CTA buttons */}
          <div className="shrink-0 pt-1 pb-2">
            <div className="relative flex items-center justify-center my-0.5">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px"
                style={{ backgroundColor: theme.surfaceAsh }}
              />
              <button
                type="button"
                onClick={() => setPrModeActive((prev) => !prev)}
                aria-pressed={prModeActive}
                className="relative z-10 inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[10.5px] font-bold cursor-pointer transition-transform"
                style={{
                  backgroundColor: LT_STATUS.warning,
                  color: LT_STATUS.onWarning,
                  border: `1.5px solid ${theme.surfaceBg}`,
                  boxShadow: prModeActive
                    ? `0 0 0 2px ${hexAlpha(LT_STATUS.warning, 0.45)}`
                    : '0 2px 6px rgba(0,0,0,0.45)',
                }}
              >
                <Star size={10} fill={LT_STATUS.onWarning} strokeWidth={2} />
                PR Mode
              </button>
            </div>

            <div className="px-3 pt-1.5 flex flex-col gap-1.5">
              {!isFinalSet && (
                <button
                  type="button"
                  onClick={handleFinishEarly}
                  className="w-full py-2 rounded-full text-[12px] font-semibold cursor-pointer lt-theme-transition"
                  style={{
                    backgroundColor: theme.surfaceCard,
                    border: `1px solid ${theme.surfaceAsh}`,
                    color: theme.textPrimary,
                  }}
                >
                  Finish Exercise Early
                </button>
              )}

              <button
                type="button"
                onClick={handleAdvanceOrFinish}
                className="w-full py-2 rounded-full text-[12px] font-semibold cursor-pointer lt-theme-transition"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.onAccent,
                }}
              >
                {isFinalSet ? 'Finish Exercise' : 'Next Set'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Page 1 — WorkoutActiveInfoPage */
        <div className="flex-1 min-h-0 overflow-y-auto lt-phone-scroll px-3 py-2 flex flex-col gap-2.5">
          {/* ExerciseHeroCard */}
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4
                  className="text-[13px] font-bold truncate"
                  style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
                >
                  {activeExercise.name}
                </h4>
                <p
                  className="text-[10px] mt-0.5"
                  style={{ color: hexAlpha(theme.textPrimary, 0.6) }}
                >
                  {activeExercise.targetSets} × {activeExercise.targetReps} · {activeExercise.equipment} · {activeExercise.level}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span
                  className="px-2 py-0.5 rounded-full text-[9.5px] font-bold"
                  style={{
                    backgroundColor: hexAlpha(theme.accent, 0.1),
                    border: `1px solid ${hexAlpha(theme.accent, 0.6)}`,
                    color: theme.textPrimary,
                  }}
                >
                  {activeExercise.muscle}
                </span>
                <ChevronRight size={14} color={hexAlpha(theme.textPrimary, 0.6)} />
              </div>
            </div>

            {/* 2-Column Start / Finish Reference Photos */}
            <div className="grid grid-cols-2 gap-2 mt-2.5">
              {(['Start', 'Finish'] as const).map((phase, idx) => (
                <div key={phase} className="flex flex-col items-center gap-1">
                  <div
                    className="w-full aspect-[3/2] rounded-[10px] overflow-hidden"
                    style={{
                      backgroundColor: theme.surfaceBg,
                      border: `1px solid ${theme.surfaceAsh}`,
                    }}
                  >
                    <img
                      src={`/images/lifetrack/exercises/${activeExercise.id}/${idx}.webp`}
                      alt={`${activeExercise.name} — ${phase}`}
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                  </div>
                  <span
                    className="text-[9.5px] font-medium"
                    style={{ color: hexAlpha(theme.textPrimary, 0.6) }}
                  >
                    {phase}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ExerciseStatsCard (2x2 InfoStatTiles) */}
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <h5
              className="text-[12px] font-semibold"
              style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
            >
              Exercise Statistics
            </h5>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {[
                { label: 'Best Set', value: activeExercise.bestLabel },
                { label: 'Best Score', value: activeExercise.bestScore },
                { label: 'Sessions', value: activeExercise.sessionsCount },
                { label: 'Total Sets', value: activeExercise.totalSetsCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="px-2 py-2 text-center rounded-[10px]"
                  style={{
                    backgroundColor: theme.surfaceBg,
                    border: `1px solid ${theme.surfaceAsh}`,
                  }}
                >
                  <p className="text-[11.5px] font-bold truncate" style={{ color: theme.accent }}>
                    {stat.value}
                  </p>
                  <p
                    className="text-[9.5px] mt-0.5"
                    style={{ color: hexAlpha(theme.textPrimary, 0.6) }}
                  >
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* ExercisePastSessionsCard */}
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <h5
              className="text-[12px] font-semibold"
              style={{ fontFamily: "'Poppins', sans-serif", color: theme.textPrimary }}
            >
              Past Sessions
            </h5>
            <div className="mt-2 flex flex-col gap-1.5">
              {activeExercise.pastSessions.map((session, idx) => (
                <div
                  key={session.date}
                  className="flex items-start justify-between gap-2 pt-1.5 first:pt-0"
                  style={{
                    borderTop: idx > 0 ? `1px solid ${theme.surfaceAsh}` : 'none',
                  }}
                >
                  <span
                    className="text-[10px] font-semibold shrink-0 tabular-nums"
                    style={{ color: theme.textPrimary }}
                  >
                    {session.date}
                  </span>
                  <span
                    className="text-[10px] text-right leading-snug tabular-nums"
                    style={{ color: theme.accent }}
                  >
                    {session.summary}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ExerciseFormAndMusclesCard */}
          <div
            className="p-3 lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              borderRadius: '12px',
            }}
          >
            <p className="text-[11px] font-semibold" style={{ color: theme.accent }}>
              Primary: {activeExercise.muscle}
            </p>
            <p className="text-[10px] mt-0.5" style={{ color: hexAlpha(theme.textPrimary, 0.6) }}>
              Also: {activeExercise.secondaryMuscles}
            </p>
            <p
              className="text-[11.5px] font-semibold mt-2 mb-1"
              style={{ color: theme.textPrimary }}
            >
              How to
            </p>
            <ol
              className="flex flex-col gap-1 text-[10px] leading-relaxed"
              style={{ color: hexAlpha(theme.textPrimary, 0.78) }}
            >
              {activeExercise.howTo.map((step, i) => (
                <li key={i}>
                  {i + 1}. {step}
                </li>
              ))}
            </ol>
          </div>

          {/* Full Summary & Coach Notes */}
          <button
            type="button"
            onClick={() => onNavigate('ai-review')}
            className="w-full py-2 rounded-full text-[11.5px] font-semibold cursor-pointer lt-theme-transition"
            style={{
              backgroundColor: theme.surfaceCard,
              border: `1px solid ${theme.surfaceAsh}`,
              color: theme.textPrimary,
            }}
          >
            Full Summary &amp; Coach Notes
          </button>
        </div>
      )}
    </div>
  );
};
