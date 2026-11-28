import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import type { VideoWithChannel } from '../types/models';
import { formatPublishedDate, formatViews } from '../utils/format';
import { ChannelAvatar } from './ChannelAvatar';

interface VideoCardProps {
  video: VideoWithChannel;
  onPressVideo: (videoId: string) => void;
  onPressChannel: (channelId: string) => void;
  onToggleSave?: (videoId: string) => void;
}

export function VideoCard({
  video,
  onPressVideo,
  onPressChannel,
  onToggleSave,
}: VideoCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => onPressVideo(video.id)}
        style={({ pressed }) => [styles.thumbnailWrap, pressed && styles.pressed]}
      >
        <Image source={{ uri: video.thumbnailUrl }} style={styles.thumbnail} resizeMode="cover" />
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{video.duration}</Text>
        </View>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{video.category}</Text>
        </View>
      </Pressable>

      <View style={styles.metaRow}>
        <Pressable
          onPress={() => onPressChannel(video.channelId)}
          style={styles.avatarWrap}
          hitSlop={6}
        >
          <ChannelAvatar
            text={video.channelAvatarText}
            color={video.channelAvatarColor}
            size={38}
          />
        </Pressable>

        <Pressable style={styles.info} onPress={() => onPressVideo(video.id)}>
          <Text style={styles.title} numberOfLines={2}>
            {video.title}
          </Text>
          <View style={styles.subRow}>
            <Text style={styles.channelName} numberOfLines={1}>
              {video.channelName}
            </Text>
            {video.channelIsVerified && (
              <Ionicons
                name="checkmark-circle"
                size={13}
                color={COLORS.textSecondary}
                style={styles.verifiedIcon}
              />
            )}
            <Text style={styles.dot}>•</Text>
            <Text style={styles.statsText} numberOfLines={1}>
              {formatViews(video.viewsCount)} • {formatPublishedDate(video.publishedAt)}
            </Text>
          </View>
        </Pressable>

        {onToggleSave && (
          <Pressable
            onPress={() => onToggleSave(video.id)}
            hitSlop={8}
            style={styles.saveBtn}
            accessibilityLabel={video.isSaved ? 'Bỏ lưu video' : 'Lưu xem sau'}
          >
            <Ionicons
              name={video.isSaved ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={video.isSaved ? COLORS.primary : COLORS.textSecondary}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.background,
    marginBottom: SPACING.md,
  },
  thumbnailWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#111111',
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  pressed: {
    opacity: 0.9,
  },
  durationBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: COLORS.overlayDark,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  durationText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  categoryBadge: {
    position: 'absolute',
    left: 10,
    top: 10,
    backgroundColor: 'rgba(255, 0, 0, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  categoryText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: 11,
  },
  avatarWrap: {
    marginTop: 2,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 20,
    marginBottom: 4,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  channelName: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  verifiedIcon: {
    marginLeft: 3,
  },
  dot: {
    marginHorizontal: 4,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  statsText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  saveBtn: {
    padding: 4,
    marginTop: 1,
  },
});
