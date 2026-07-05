import { Platform } from 'react-native';

// Soft, low-opacity, large-blur card shadow. Android has no native boxShadow
// blur support pre-New-Architecture, so elevation is the fallback there.
export const cardShadow = Platform.select({
  ios: {
    shadowColor: '#0F5C56',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
  },
  android: {
    elevation: 4,
  },
  default: {
    boxShadow: '0px 8px 16px rgba(15, 92, 86, 0.08)',
  },
});
