import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

interface ChannelAvatarProps {
  text: string;
  color: string;
  size?: number;
  ring?: boolean;
}

export function ChannelAvatar({ text, color, size = 38, ring = false }: ChannelAvatarProps) {
  const fontSize = Math.max(10, Math.round(size * 0.34));
  return (
    <View
      style={[
        styles.outer,
        {
          width: ring ? size + 4 : size,
          height: ring ? size + 4 : size,
          borderRadius: RADIUS.full,
          borderWidth: ring ? 2 : 0,
          borderColor: ring ? COLORS.primary : 'transparent',
        },
      ]}
    >
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: RADIUS.full,
            backgroundColor: color,
          },
        ]}
      >
        <Text style={[styles.text, { fontSize }]} numberOfLines={1}>
          {text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: COLORS.white,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});
