import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import type { HomeStackParamList } from '../../navigation/types';
import { createPlant, getPlant, updatePlant } from '../../api/plants';
import { savePlantPhoto } from '../../storage/photoStorage';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { colors, radii, spacing, typography } from '../../theme';

export function AddEditPlantScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const route = useRoute<RouteProp<HomeStackParamList, 'AddEditPlant'>>();
  const params = route.params;
  const editingPlantId = params?.plantId;

  const [name, setName] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [intervalDays, setIntervalDays] = useState(params?.intervalDays ?? 7);
  const [speciesId, setSpeciesId] = useState<number | undefined>(params?.speciesId);
  const [speciesName, setSpeciesName] = useState<string | undefined>(params?.speciesName);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (params?.speciesId) {
      setSpeciesId(params.speciesId);
      setSpeciesName(params.speciesName);
      if (params.intervalDays) setIntervalDays(params.intervalDays);
    }
  }, [params?.speciesId, params?.speciesName, params?.intervalDays]);

  useEffect(() => {
    if (!editingPlantId) return;
    getPlant(editingPlantId).then((plant) => {
      setName(plant.name);
      setPhotoUri(plant.photo_url);
      setIntervalDays(plant.watering_interval_days);
      setSpeciesId(plant.species_id ?? undefined);
      setSpeciesName(plant.species?.name);
      setLocation(plant.location ?? '');
      setNotes(plant.notes ?? '');
    });
  }, [editingPlantId]);

  const pickFrom = async (source: 'camera' | 'library') => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Planti needs access to your photos to add a plant picture.');
      return;
    }
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (result.canceled || result.assets.length === 0) return;
    const savedUri = savePlantPhoto(result.assets[0].uri);
    setPhotoUri(savedUri);
  };

  const canSave = name.trim().length > 0 && photoUri !== null;

  const handleSave = async () => {
    if (!canSave) return;
    setIsSaving(true);
    try {
      const input = {
        name: name.trim(),
        species_id: speciesId ?? null,
        photo_url: photoUri,
        location: location.trim() || null,
        notes: notes.trim() || null,
        watering_interval_days: intervalDays,
      };
      if (editingPlantId) {
        await updatePlant(editingPlantId, input);
      } else {
        await createPlant(input);
      }
      navigation.goBack();
    } catch {
      Alert.alert('Something went wrong', 'Could not save this plant. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={typography.h1}>{editingPlantId ? 'Edit Plant' : 'Add a Plant'}</Text>

      <Pressable style={styles.photoPicker} onPress={() => pickFrom('library')} onLongPress={() => pickFrom('camera')}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} />
        ) : (
          <Text style={typography.caption}>Tap to choose a photo{'\n'}(hold to use camera)</Text>
        )}
      </Pressable>

      <Text style={typography.label}>NAME</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g. Fernie"
        placeholderTextColor={colors.textSecondary}
      />

      <Text style={typography.label}>SPECIES</Text>
      <Pressable onPress={() => navigation.navigate('SpeciesLibrary', { selectMode: true })}>
        <Card style={styles.speciesCard}>
          {speciesName ? (
            <Text style={typography.bodyStrong}>{speciesName}</Text>
          ) : (
            <Text style={typography.caption}>Tap to choose a species (optional)</Text>
          )}
        </Card>
      </Pressable>

      <Text style={typography.label}>WATERING INTERVAL (DAYS)</Text>
      <View style={styles.stepperRow}>
        <Pressable
          style={styles.stepperButton}
          onPress={() => setIntervalDays((d) => Math.max(1, d - 1))}
        >
          <Text style={styles.stepperLabel}>−</Text>
        </Pressable>
        <Text style={styles.stepperValue}>{intervalDays}</Text>
        <Pressable style={styles.stepperButton} onPress={() => setIntervalDays((d) => d + 1)}>
          <Text style={styles.stepperLabel}>+</Text>
        </Pressable>
      </View>

      <Text style={typography.label}>LOCATION (OPTIONAL)</Text>
      <TextInput
        style={styles.input}
        value={location}
        onChangeText={setLocation}
        placeholder="e.g. Living room window"
        placeholderTextColor={colors.textSecondary}
      />

      <Text style={typography.label}>NOTES (OPTIONAL)</Text>
      <TextInput
        style={[styles.input, styles.notesInput]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Anything worth remembering"
        placeholderTextColor={colors.textSecondary}
        multiline
      />

      <View style={styles.actions}>
        <Button label="Cancel" variant="secondary" onPress={() => navigation.goBack()} />
        <Button label="Save" onPress={handleSave} disabled={!canSave} loading={isSaving} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.sm,
    paddingBottom: spacing.xxl * 2,
  },
  photoPicker: {
    height: 160,
    borderRadius: radii.md,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.md,
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  input: {
    backgroundColor: colors.white,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  speciesCard: {
    marginBottom: spacing.sm,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginBottom: spacing.sm,
  },
  stepperButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperLabel: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  stepperValue: {
    fontSize: 18,
    fontWeight: '700',
    minWidth: 30,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
});
