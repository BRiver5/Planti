import { useCallback, useState } from 'react';
import { waterPlant, Plant } from '../api/plants';

export function useWaterPlant() {
  const [wateringId, setWateringId] = useState<number | null>(null);

  const water = useCallback(async (plantId: number): Promise<Plant> => {
    setWateringId(plantId);
    try {
      return await waterPlant(plantId);
    } finally {
      setWateringId(null);
    }
  }, []);

  return { water, wateringId };
}
