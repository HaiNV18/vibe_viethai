import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import type { VideoWithChannel } from '../types/models';
import { formatPublishedDate, formatViews } from '../utils/format';

interface CompactVideoCardProps {
  video: VideoWithChannel;
  onPress: (videoId: string) => void;
  onPressChannel?: (channelId: string) => void;
  subtitle?: string;
}

export function CompactVideoCard({
  video,
  onPress,
  onPressChannel,
  subtitle,
}: CompactVideoCardProps) {
  return (
    <Pressable
      onPress={() => onPress(video.id)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.thumbWrap}>
        <Image source={{ uri: video.thumbnailUrl }} style={styles.thumb} resizeMode="cover" />
        <View style={styles.durationPill}>
          <Text style={styles.durationText}>{video.duration}</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {video.title}
        </Text>

        <Pressable
          disabled={!onPressChannel}
          onPress={() => onPressChannel?.(video.channelId)}
          style={styles.channelRow}
        >
          <Text style={styles.channelName} numberOfLines={1}>
            {video.channelName}
          </Text>
          {video.channelIsVerified && (
            <Ionicons name="checkmark-circle" size={12} color={COLORS.textSecondary} />
          )}
        </Pressable>

        <Text style={styles.meta} numberOfLines={1}>
          {subtitle ?? `${formatViews(video.viewsCount)} • ${formatPublishedDate(video.publishedAt)}`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: 12,
    backgroundColor: COLORS.background,
  },
  pressed: {
    backgroundColor: COLORS.surface,
  },
  thumbWrap: {
    width: 156,
    aspectRatio: 16 / 9,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    backgroundColor: '#111111',
    position: 'relative',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  durationPill: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    backgroundColor: COLORS.overlayDark,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  body: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 19,
    marginBottom: 4,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  channelName: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  meta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
});
