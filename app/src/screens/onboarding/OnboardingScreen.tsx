import { useRef, useState } from 'react';
import { Dimensions, FlatList, NativeSyntheticEvent, NativeScrollEvent, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/types';
import { setOnboardingComplete } from '../../storage/onboarding';
import { Button } from '../../components/ui/Button';
import { LeafIcon, BellIcon, WaterDropIcon } from '../../components/ui/icons';
import { colors, spacing, typography } from '../../theme';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    key: 'add',
    Icon: LeafIcon,
    title: 'Add your plants',
    body: 'Snap a photo, name it, and set a watering schedule.',
  },
  {
    key: 'remind',
    Icon: BellIcon,
    title: 'Get reminders',
    body: "We'll notify you right when it's time to water.",
  },
  {
    key: 'water',
    Icon: WaterDropIcon,
    title: 'Water with one tap',
    body: 'Log every watering instantly and watch your streak grow.',
  },
];

export function OnboardingScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const scrollX = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  const finish = async () => {
    await setOnboardingComplete();
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  const handleNext = () => {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1 });
    } else {
      finish();
    }
  };

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleMomentumEnd}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.iconCircle}>
              <item.Icon color={colors.gradientEnd} size={56} />
            </View>
            <Text style={typography.h1}>{item.title}</Text>
            <Text style={[typography.body, styles.slideBody]}>{item.body}</Text>
          </View>
        )}
      />

      <View style={styles.dotsRow}>
        {SLIDES.map((_, i) => (
          <Dot key={i} index={i} scrollX={scrollX} />
        ))}
      </View>

      <View style={styles.footer}>
        <Button label={index === SLIDES.length - 1 ? 'Get started' : 'Next'} onPress={handleNext} fullWidth />
      </View>
    </View>
  );
}

function Dot({ index, scrollX }: { index: number; scrollX: SharedValue<number> }) {
  const animatedStyle = useAnimatedStyle(() => {
    const dotWidth = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [8, 24, 8],
      'clamp'
    );
    const opacity = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [0.3, 1, 0.3],
      'clamp'
    );
    return { width: dotWidth, opacity };
  });
  return <Animated.View style={[styles.dot, animatedStyle]} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  slideBody: {
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gradientEnd,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
});
