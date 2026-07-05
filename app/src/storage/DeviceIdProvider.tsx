import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { getOrCreateDeviceId } from './deviceId';
import { setApiDeviceId } from '../api/client';
import { registerDevice } from '../api/devices';
import { colors, spacing, typography, radii } from '../theme';

type DeviceIdContextValue = {
  deviceId: string;
};

const DeviceIdContext = createContext<DeviceIdContextValue | null>(null);

export function useDeviceId(): DeviceIdContextValue {
  const ctx = useContext(DeviceIdContext);
  if (!ctx) throw new Error('useDeviceId must be used within DeviceIdProvider');
  return ctx;
}

type BootState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; deviceId: string };

export function DeviceIdProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BootState>({ status: 'loading' });

  const boot = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const id = await getOrCreateDeviceId();
      setApiDeviceId(id);
      await registerDevice();
      setState({ status: 'ready', deviceId: id });
    } catch {
      setState({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    boot();
  }, [boot]);

  if (state.status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gradientEnd} size="large" />
      </View>
    );
  }

  if (state.status === 'error') {
    return (
      <View style={styles.center}>
        <Text style={typography.h3}>Couldn't connect to Planti</Text>
        <Text style={[typography.caption, styles.message]}>
          Check your connection and try again.
        </Text>
        <Pressable style={styles.retryButton} onPress={boot}>
          <Text style={styles.retryLabel}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <DeviceIdContext.Provider value={{ deviceId: state.deviceId }}>
      {children}
    </DeviceIdContext.Provider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  message: {
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.gradientEnd,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderRadius: radii.pill,
  },
  retryLabel: {
    color: colors.white,
    fontWeight: '700',
  },
});
