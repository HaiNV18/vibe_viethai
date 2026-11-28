import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChannelAvatar } from '../../components/ChannelAvatar';
import { HeaderBar } from '../../components/HeaderBar';
import { VideoCard } from '../../components/VideoCard';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';
import { useDatabase } from '../../db/DatabaseContext';
import type { Channel, VideoWithChannel } from '../../types/models';
import { formatSubscribers } from '../../utils/format';

export default function SubscriptionsScreen() {
  const { repo, revision, notifyChange } = useDatabase();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [videos, setVideos] = useState<VideoWithChannel[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      const allChannels = await repo.getChannels();
      if (!active) return;
      setChannels(allChannels);

      if (selectedChannelId) {
        const chVideos = await repo.getVideos({ channelId: selectedChannelId });
        if (active) setVideos(chVideos);
      } else {
        const subscribedIds = new Set(
          allChannels.filter((c) => c.isSubscribed).map((c) => c.id)
        );
        const allVideos = await repo.getVideos();
        if (active) {
          setVideos(
            subscribedIds.size > 0
              ? allVideos.filter((v) => subscribedIds.has(v.channelId))
              : allVideos
          );
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [repo, selectedChannelId, revision]);

  const handleToggleSubscribe = async (channelId: string) => {
    await repo.toggleSubscribe(channelId);
    notifyChange();
  };

  const handleToggleSave = async (videoId: string) => {
    await repo.toggleSaveVideo(videoId);
    notifyChange();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <HeaderBar />

      <FlatList
        data={videos}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Kênh YouTube nổi bật</Text>
              <Text style={styles.sectionHint}>Chạm vào kênh để xem chi tiết</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.channelStrip}
            >
              <Pressable
                onPress={() => setSelectedChannelId(null)}
                style={styles.stripItem}
              >
                <View
                  style={[
                    styles.allAvatar,
                    selectedChannelId === null && styles.allAvatarActive,
                  ]}
                >
                  <Ionicons
                    name="flame"
                    size={24}
                    color={selectedChannelId === null ? COLORS.white : COLORS.primary}
                  />
                </View>
                <Text
                  style={[
                    styles.stripLabel,
                    selectedChannelId === null && styles.stripLabelActive,
                  ]}
                >
                  Tất cả
                </Text>
              </Pressable>

              {channels.map((channel) => {
                const isSelected = selectedChannelId === channel.id;
                return (
                  <Pressable
                    key={channel.id}
                    onPress={() =>
                      setSelectedChannelId(isSelected ? null : channel.id)
                    }
                    style={styles.stripItem}
                  >
                    <ChannelAvatar
                      text={channel.avatarText}
                      color={channel.avatarColor}
                      size={52}
                      ring={isSelected || channel.isSubscribed}
                    />
                    <Text
                      style={[
                        styles.stripLabel,
                        isSelected && styles.stripLabelActive,
                      ]}
                      numberOfLines={1}
                    >
                      {channel.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.channelCardsWrap}>
              {channels.map((ch) => (
                <Pressable
                  key={ch.id}
                  onPress={() =>
                    router.push({ pathname: '/channel/[id]', params: { id: ch.id } })
                  }
                  style={({ pressed }) => [
                    styles.channelCard,
                    pressed && styles.channelCardPressed,
                  ]}
                >
                  <ChannelAvatar
                    text={ch.avatarText}
                    color={ch.avatarColor}
                    size={44}
                  />

                  <View style={styles.channelInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.channelName}>{ch.name}</Text>
                      {ch.isVerified && (
                        <Ionicons
                          name="checkmark-circle"
                          size={14}
                          color={COLORS.primary}
                        />
                      )}
                    </View>
                    <Text style={styles.channelMeta}>
                      {formatSubscribers(ch.subscriberCount)} • {ch.videoCount ?? 5} video
                    </Text>
                  </View>

                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      handleToggleSubscribe(ch.id);
                    }}
                    style={[
                      styles.subBtn,
                      ch.isSubscribed && styles.subBtnSubscribed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.subBtnText,
                        ch.isSubscribed && styles.subBtnTextSubscribed,
                      ]}
                    >
                      {ch.isSubscribed ? 'Đã đăng ký' : 'Đăng ký'}
                    </Text>
                  </Pressable>
                </Pressable>
              ))}
            </View>

            <View style={styles.feedDivider}>
              <Text style={styles.feedHeading}>
                {selectedChannelId
                  ? `Video từ ${channels.find((c) => c.id === selectedChannelId)?.name ?? ''}`
                  : 'Video mới từ các kênh đã đăng ký'}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <VideoCard
            video={item}
            onPressVideo={(id) =>
              router.push({ pathname: '/video/[id]', params: { id } })
            }
            onPressChannel={(id) =>
              router.push({ pathname: '/channel/[id]', params: { id } })
            }
            onToggleSave={handleToggleSave}
          />
        )}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sectionHint: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  channelStrip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: 16,
  },
  stripItem: {
    alignItems: 'center',
    width: 68,
    gap: 6,
  },
  allAvatar: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allAvatarActive: {
    backgroundColor: COLORS.primary,
  },
  stripLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  stripLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  channelCardsWrap: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    gap: 10,
  },
  channelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  channelCardPressed: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder,
  },
  channelInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  channelName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  channelMeta: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
  },
  subBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  subBtnSubscribed: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subBtnText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  subBtnTextSubscribed: {
    color: COLORS.textPrimary,
  },
  feedDivider: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  feedHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  listContent: {
    paddingBottom: SPACING.xxl,
  },
});
