// src/components/ActionButton.tsx
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../hooks/useTheme';

interface Props {
  label: string;
  sublabel?: string;
  onPress: () => void;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  large?: boolean;
}

export const ActionButton: React.FC<Props> = ({
  label,
  sublabel,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  style,
  large = false,
}) => {
  const { colors, isDark } = useTheme();

  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const getBg = () => {
    if (disabled) return isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
    switch (variant) {
      case 'primary': return colors.primary;
      case 'success': return colors.success;
      case 'warning': return colors.warning;
      case 'danger': return colors.danger;
      case 'ghost': return 'transparent';
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.textMuted;
    if (variant === 'ghost') return colors.primary;
    return '#FFFFFF';
  };

  const borderStyle =
    variant === 'ghost'
      ? { borderWidth: 1.5, borderColor: colors.border }
      : {};

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        styles.btn,
        large && styles.btnLarge,
        { backgroundColor: getBg() },
        borderStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <View style={styles.inner}>
          {icon && <View style={styles.iconWrap}>{icon}</View>}
          <View>
            <Text style={[styles.label, large && styles.labelLarge, { color: getTextColor() }]}>
              {label}
            </Text>
            {sublabel && (
              <Text style={[styles.sublabel, { color: disabled ? colors.textMuted : 'rgba(255,255,255,0.7)' }]}>
                {sublabel}
              </Text>
            )}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  btnLarge: {
    minHeight: 68,
    borderRadius: 20,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    marginRight: 4,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  labelLarge: {
    fontSize: 18,
  },
  sublabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
    letterSpacing: 0.2,
  },
});