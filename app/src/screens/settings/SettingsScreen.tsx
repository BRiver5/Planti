import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Constants from 'expo-constants';
import type { SettingsStackParamList } from '../../navigation/types';
import { useReminderSettings } from '../../hooks/useReminderSettings';
import { exportData, deleteDeviceData } from '../../api/export';
import { shareJsonExport } from '../../storage/dataExport';
import { resetDeviceId } from '../../storage/deviceId';
import { clearOnboarding } from '../../storage/onboarding';
import { getUnits, setUnits, Units } from '../../storage/units';
import { setApiDeviceId } from '../../api/client';
import { registerDevice } from '../../api/devices';
import { navigationRef } from '../../navigation/navigationRef';
import { ReminderSettingsCard } from '../../components/settings/ReminderSettingsCard';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { colors, spacing, typography } from '../../theme';

export function SettingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<SettingsStackParamList>>();
  const { status: settingsStatus, settings, update, reload: reloadSettings } = useReminderSettings();
  const [units, setUnitsState] = useState<Units>('metric');
  const [isExporting, setIsExporting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      reloadSettings();
    }, [reloadSettings])
  );

  useEffect(() => {
    getUnits().then(setUnitsState);
  }, []);

  const toggleUnits = async (useMetric: boolean) => {
    const next: Units = useMetric ? 'metric' : 'imperial';
    setUnitsState(next);
    await setUnits(next);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = await exportData();
      await shareJsonExport(data);
    } catch {
      Alert.alert('Export failed', 'Could not export your data. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const performReset = async () => {
    setIsResetting(true);
    try {
      await deleteDeviceData();
      const newDeviceId = await resetDeviceId();
      setApiDeviceId(newDeviceId);
      await registerDevice();
      await clearOnboarding();
      // Navigating away unmounts this screen, so there's no "finally" reset of
      // isResetting on the success path — only the failure path needs it.
      if (navigationRef.isReady()) {
        navigationRef.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
      }
    } catch {
      setIsResetting(false);
      Alert.alert('Reset failed', 'Could not reset your data. Please try again.');
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset all data?',
      'This permanently deletes every plant and watering record on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: performReset },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={typography.h1}>Settings</Text>

      <Text style={typography.label}>REMINDERS</Text>
      {settingsStatus === 'loading' && <Skeleton height={88} />}
      {settingsStatus === 'error' && (
        <Card style={styles.row}>
          <Text style={typography.caption}>Couldn't load reminder settings.</Text>
          <Button label="Retry" variant="secondary" onPress={reloadSettings} />
        </Card>
      )}
      {settings && <ReminderSettingsCard settings={settings} onUpdate={update} />}

      <Text style={typography.label}>PREFERENCES</Text>
      <Card style={styles.row}>
        <Text style={typography.bodyStrong}>Use metric units</Text>
        <Switch
          value={units === 'metric'}
          onValueChange={toggleUnits}
          trackColor={{ false: colors.border, true: colors.gradientEnd }}
        />
      </Card>

      <Text style={typography.label}>PLANT LIBRARY</Text>
      <Card>
        <Button label="Browse species library" variant="secondary" fullWidth onPress={() => navigation.navigate('SpeciesLibrary', undefined)} />
      </Card>

      <Text style={typography.label}>DATA</Text>
      <Card style={styles.dataCard}>
        <Button label="Export my data" variant="secondary" fullWidth loading={isExporting} onPress={handleExport} />
        <Button label="Reset all data" variant="danger" fullWidth loading={isResetting} onPress={handleReset} />
      </Card>

      <Text style={typography.label}>ABOUT</Text>
      <Card style={styles.aboutCard}>
        <Text style={typography.bodyStrong}>Planti</Text>
        <Text style={typography.caption}>Track, water, watch them grow.</Text>
        <Text style={[typography.caption, styles.version]}>
          Version {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </Card>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  dataCard: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  aboutCard: {
    gap: 2,
  },
  version: {
    marginTop: spacing.xs,
  },
});
