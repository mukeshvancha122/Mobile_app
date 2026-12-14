import React, {
  createContext,
  memo,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react-native';
import { colors, radius, shadow, spacing, typography } from '../../theme';

type Tone = 'success' | 'error' | 'info';

type ToastState = {
  message: string;
  tone: Tone;
};

type ToastContextValue = {
  showToast: (message: string, tone?: Tone) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [opacity] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const hide = useCallback(() => {
    Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      setToast(null);
    });
  }, [opacity]);

  const showToast = useCallback(
    (message: string, tone: Tone = 'success') => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
      setToast({ message, tone });
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, 2400);
    },
    [hide, opacity],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? <ToastBanner toast={toast} opacity={opacity} top={insets.top + 8} /> : null}
    </ToastContext.Provider>
  );
}

const ToastBanner = memo(function ToastBanner({
  toast,
  opacity,
  top,
}: {
  toast: ToastState;
  opacity: Animated.Value;
  top: number;
}) {
  const Icon = toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info;
  const color =
    toast.tone === 'success' ? colors.success : toast.tone === 'error' ? colors.error : colors.accent;

  return (
    <Animated.View pointerEvents="none" style={[styles.banner, { top, opacity }]}>
      <Icon size={18} color={color} />
      <Text style={styles.message}>{toast.message}</Text>
    </Animated.View>
  );
});

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadow.subtle,
    zIndex: 50,
  },
  message: {
    ...typography.bodyMedium,
    color: colors.text,
    flex: 1,
  },
});
