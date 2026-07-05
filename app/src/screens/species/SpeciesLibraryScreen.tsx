import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../navigation/types';
import { listSpecies, Species } from '../../api/species';
import { Card } from '../../components/ui/Card';
import { DifficultyTag } from '../../components/ui/DifficultyTag';
import { EmptyState } from '../../components/ui/EmptyState';
import { LeafIcon } from '../../components/ui/icons';
import { StaggerItem } from '../../components/animated/StaggerList';
import { colors, spacing, typography } from '../../theme';

// Rendered from both HomeStack and SettingsStack; both declare an identical
// SpeciesDetail route shape, so a minimal shared param list keeps this typed
// without unioning two full stacks' navigation prop types (which collapses to never).
type SharedParamList = {
  SpeciesDetail: { speciesId: number; selectMode?: boolean };
};
type Navigation = NativeStackNavigationProp<SharedParamList>;
type Route = RouteProp<HomeStackParamList, 'SpeciesLibrary'>;

export function SpeciesLibraryScreen() {
  const navigation = useNavigation<Navigation>();
  const route = useRoute<Route>();
  const selectMode = route.params?.selectMode ?? false;

  const [query, setQuery] = useState('');
  const [species, setSpecies] = useState<Species[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handle = setTimeout(() => {
      setIsLoading(true);
      listSpecies(query || undefined)
        .then(setSpecies)
        .finally(() => setIsLoading(false));
    }, 200);
    return () => clearTimeout(handle);
  }, [query]);

  return (
    <View style={styles.container}>
      <Text style={typography.h1}>Species Library</Text>
      <TextInput
        style={styles.search}
        placeholder="Search plants"
        placeholderTextColor={colors.textSecondary}
        value={query}
        onChangeText={setQuery}
      />

      {!isLoading && species.length === 0 && (
        <EmptyState title="No matches" message={`No species match "${query}".`} />
      )}

      <FlatList
        data={species}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        renderItem={({ item, index }) => (
          <StaggerItem index={index} staggerMs={30}>
            <Pressable
              style={styles.cardWrapper}
              onPress={() => navigation.navigate('SpeciesDetail', { speciesId: item.id, selectMode })}
            >
              <Card style={styles.card}>
                <View style={styles.iconCircle}>
                  <LeafIcon color={colors.gradientEnd} size={28} />
                </View>
                <Text style={typography.bodyStrong} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={typography.caption}>Every {item.default_interval_days}d</Text>
                <DifficultyTag difficulty={item.difficulty} />
              </Card>
            </Pressable>
          </StaggerItem>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  search: {
    backgroundColor: colors.white,
    borderRadius: 999,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    fontSize: 15,
    color: colors.textPrimary,
  },
  grid: {
    paddingBottom: spacing.xxl,
  },
  row: {
    gap: spacing.md,
  },
  cardWrapper: {
    flex: 1,
  },
  card: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
});
