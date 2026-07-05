import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../navigation/types';
import { getSpecies, Species } from '../../api/species';
import { Card } from '../../components/ui/Card';
import { DifficultyTag } from '../../components/ui/DifficultyTag';
import { Button } from '../../components/ui/Button';
import { LeafIcon } from '../../components/ui/icons';
import { colors, spacing, typography } from '../../theme';

export function SpeciesDetailSheet() {
  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const route = useRoute<RouteProp<HomeStackParamList, 'SpeciesDetail'>>();
  const { speciesId, selectMode } = route.params;

  const [species, setSpecies] = useState<Species | null>(null);

  useEffect(() => {
    getSpecies(speciesId).then(setSpecies);
  }, [speciesId]);

  if (!species) {
    return <View style={styles.container} />;
  }

  const useThisSpecies = () => {
    navigation.navigate('AddEditPlant', {
      speciesId: species.id,
      speciesName: species.name,
      intervalDays: species.default_interval_days,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <LeafIcon color={colors.gradientEnd} size={36} />
      </View>
      <Text style={typography.h1}>{species.name}</Text>
      <DifficultyTag difficulty={species.difficulty} />

      <Card style={styles.card}>
        <Text style={typography.label}>SUGGESTED WATERING</Text>
        <Text style={typography.bodyStrong}>Every {species.default_interval_days} days</Text>
      </Card>

      <Card style={styles.card}>
        <Text style={typography.label}>LIGHT NEEDS</Text>
        <Text style={typography.bodyStrong}>{species.light_needs}</Text>
      </Card>

      {selectMode && <Button label="Use this species" onPress={useThisSpecies} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    gap: spacing.md,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    gap: spacing.xs,
  },
});
