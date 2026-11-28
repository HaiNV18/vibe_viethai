import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

interface VibeTubeLogoProps {
  compact?: boolean;
}

export function VibeTubeLogo({ compact = false }: VibeTubeLogoProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconBox}>
        <Ionicons name="play" size={14} color={COLORS.white} style={styles.playIcon} />
      </View>
      {!compact && (
        <Text style={styles.wordmark}>
          Vibe<Text style={styles.wordmarkAccent}>Tube</Text>
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBox: {
    width: 32,
    height: 22,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    marginLeft: 2,
  },
  wordmark: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.6,
  },
  wordmarkAccent: {
    color: COLORS.primary,
  },
});
