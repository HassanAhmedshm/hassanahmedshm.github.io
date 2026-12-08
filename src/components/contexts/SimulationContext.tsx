import {
  createContext,
  useContext,
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  AsteroidParams,
  calculateImpact,
  ImpactResults,
} from '../../utils/impactCalculator';

export type SimulationPhase =
  | 'idle'
  | 'approaching'
  | 'impact'
  | 'analyzing'
  | 'finished';

export interface ImpactLocation {
  lat: number;
  lng: number;
}

export interface CityPopulationResult {
  population: number;
  city: string;
}

export interface SimulationContextValue {
  params: AsteroidParams;
  results: ImpactResults;
  simulationPhase: SimulationPhase;
  impactLocation: ImpactLocation;
  setParams: Dispatch<SetStateAction<AsteroidParams>>;
  setSimulationPhase: Dispatch<SetStateAction<SimulationPhase>>;
  setImpactLocation: Dispatch<SetStateAction<ImpactLocation>>;
  handleSimulate: () => void;
  handleLocationSelect: (lat: number, lng: number) => void;
  getCityPopulation: (lat: number, lng: number) => CityPopulationResult;
}

const DEFAULT_PARAMS: AsteroidParams = {
  diameter: 100,
  velocity: 30,
  angle: 45,
  density: 'rocky',
  locationType: 'land',
};

const DEFAULT_IMPACT_LOCATION: ImpactLocation = {
  lat: 40.7128,
  lng: -74.006,
};

const CITIES = [
  { name: 'New York', lat: 40.7128, lng: -74.006, population: 8000000 },
  { name: 'London', lat: 51.5074, lng: -0.1278, population: 9000000 },
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503, population: 14000000 },
  { name: 'Los Angeles', lat: 34.0522, lng: -118.2437, population: 4000000 },
  { name: 'Paris', lat: 48.8566, lng: 2.3522, population: 2200000 },
  { name: 'Mumbai', lat: 19.076, lng: 72.8777, population: 20000000 },
] as const;

export function getCityPopulation(
  lat: number,
  lng: number,
): CityPopulationResult {
  for (const city of CITIES) {
    const distance = Math.sqrt(
      Math.pow(lat - city.lat, 2) + Math.pow(lng - city.lng, 2),
    );
    if (distance < 1) {
      return { population: city.population, city: city.name };
    }
  }

  return { population: 0, city: 'Ocean/Rural Area' };
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export const SimulationProvider = ({ children }: { children: ReactNode }) => {
  const [params, setParams] = useState<AsteroidParams>(DEFAULT_PARAMS);
  const [simulationPhase, setSimulationPhase] =
    useState<SimulationPhase>('idle');
  const [impactLocation, setImpactLocation] = useState<ImpactLocation>(
    DEFAULT_IMPACT_LOCATION,
  );
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const results = useMemo(() => {
    const locationData = getCityPopulation(
      impactLocation.lat,
      impactLocation.lng,
    );
    return calculateImpact(params, locationData.population);
  }, [params, impactLocation]);

  const handleSimulate = useCallback(() => {
    clearTimers();
    setSimulationPhase('approaching');

    const impactTimer = setTimeout(() => {
      setSimulationPhase('impact');
      const analyzeTimer = setTimeout(() => {
        setSimulationPhase('analyzing');
        const finishTimer = setTimeout(() => {
          setSimulationPhase('finished');
        }, 1000);
        timersRef.current.push(finishTimer);
      }, 1000);
      timersRef.current.push(analyzeTimer);
    }, 3000);

    timersRef.current.push(impactTimer);
  }, [clearTimers]);

  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    setImpactLocation({ lat, lng });
  }, []);

  const value = useMemo<SimulationContextValue>(
    () => ({
      params,
      results,
      simulationPhase,
      impactLocation,
      setParams,
      setSimulationPhase,
      setImpactLocation,
      handleSimulate,
      handleLocationSelect,
      getCityPopulation,
    }),
    [
      params,
      results,
      simulationPhase,
      impactLocation,
      handleSimulate,
      handleLocationSelect,
    ],
  );

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = (): SimulationContextValue => {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error('useSimulation must be used within SimulationProvider');
  }
  return ctx;
};

export default SimulationContext;
