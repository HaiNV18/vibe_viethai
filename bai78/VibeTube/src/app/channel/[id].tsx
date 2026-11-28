import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChannelAvatar } from '../../components/ChannelAvatar';
import { CompactVideoCard } from '../../components/CompactVideoCard';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';
import { useDatabase } from '../../db/DatabaseContext';
import type { Channel, VideoWithChannel } from '../../types/models';
import { formatSubscribers, formatViews } from '../../utils/format';

type ChannelTab = 'videos' | 'about';
type SortMode = 'newest' | 'popular';

export default function ChannelDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const channelId = Array.isArray(id) ? id[0] : id;
  const { repo, revision, notifyChange } = useDatabase();

  const [channel, setChannel] = useState<Channel | null>(null);
  const [videos, setVideos] = useState<VideoWithChannel[]>([]);
  const [activeTab, setActiveTab] = useState<ChannelTab>('videos');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!channelId) return;
    let active = true;
    Promise.all([
      repo.getChannelById(channelId),
      repo.getVideos({ channelId }),
    ]).then(([ch, vids]) => {
      if (!active) return;
      setChannel(ch);
      setVideos(vids);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [repo, channelId, revision]);

  const sortedVideos = useMemo(() => {
    const copy = [...videos];
    if (sortMode === 'popular') {
      return copy.sort((a, b) => b.viewsCount - a.viewsCount);
    }
    return copy.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [videos, sortMode]);

  const totalViews = useMemo(
    () => videos.reduce((sum, v) => sum + v.viewsCount, 0),
    [videos]
  );

  const handleToggleSubscribe = async () => {
    if (!channel) return;
    await repo.toggleSubscribe(channel.id);
    notifyChange();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (!channel) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>Không tìm thấy kênh YouTube này.</Text>
        <Pressable style={styles.backBtnPill} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Quay lại</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const youtubeChannelUrl = `https://www.youtube.com/channel/${channel.youtubeChannelId}`;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="arrow-back" size={23} color={COLORS.textPrimary} />
        </Pressable>
        <Text style={styles.topTitle} numberOfLines={1}>
          {channel.name}
        </Text>
        <Pressable onPress={() => router.push('/search')} style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="search-outline" size={22} color={COLORS.textPrimary} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Channel Banner */}
        <View style={[styles.banner, { backgroundColor: channel.bannerColor }]}>
          <View style={[styles.bannerStripe, { backgroundColor: channel.bannerAccent }]} />
          <Text style={styles.bannerTitle}>{channel.name.toUpperCase()}</Text>
          <Text style={styles.bannerHandle}>{channel.handle}</Text>
        </View>

        {/* Channel Header */}
        <View style={styles.headerBlock}>
          <View style={styles.avatarAndTitle}>
            <ChannelAvatar
              text={channel.avatarText}
              color={channel.avatarColor}
              size={70}
              ring
            />
            <View style={styles.titleBlock}>
              <View style={styles.nameRow}>
                <Text style={styles.channelName}>{channel.name}</Text>
                {channel.isVerified && (
                  <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} />
                )}
              </View>
              <Text style={styles.handleText}>{channel.handle}</Text>
              <Text style={styles.statsText}>
                {formatSubscribers(channel.subscriberCount)} • {videos.length} video
              </Text>
            </View>
          </View>

          <Text style={styles.shortBio} numberOfLines={2}>
            {channel.description}
          </Text>

          <View style={styles.ctaRow}>
            <Pressable
              onPress={handleToggleSubscribe}
              style={[
                styles.subscribeBtn,
                channel.isSubscribed && styles.subscribedBtn,
              ]}
            >
              <Ionicons
                name={channel.isSubscribed ? 'notifications' : 'add-circle-outline'}
                size={18}
                color={channel.isSubscribed ? COLORS.textPrimary : COLORS.white}
              />
              <Text
                style={[
                  styles.subscribeText,
                  channel.isSubscribed && styles.subscribedText,
                ]}
              >
                {channel.isSubscribed ? 'Đã đăng ký' : 'Đăng ký kênh'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => Linking.openURL(youtubeChannelUrl)}
              style={styles.youtubeLinkBtn}
            >
              <Ionicons name="logo-youtube" size={18} color={COLORS.primary} />
              <Text style={styles.youtubeLinkText}>YouTube</Text>
            </Pressable>
          </View>
        </View>

        {/* Channel Tabs */}
        <View style={styles.tabsRow}>
          <Pressable
            onPress={() => setActiveTab('videos')}
            style={[styles.tabBtn, activeTab === 'videos' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === 'videos' && styles.tabTextActive]}>
              Video ({videos.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('about')}
            style={[styles.tabBtn, activeTab === 'about' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === 'about' && styles.tabTextActive]}>
              Giới thiệu
            </Text>
          </Pressable>
        </View>

        {activeTab === 'videos' ? (
          <View>
            <View style={styles.sortRow}>
              <Pressable
                onPress={() => setSortMode('newest')}
                style={[styles.sortChip, sortMode === 'newest' && styles.sortChipActive]}
              >
                <Text
                  style={[
                    styles.sortChipText,
                    sortMode === 'newest' && styles.sortChipTextActive,
                  ]}
                >
                  Mới nhất
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setSortMode('popular')}
                style={[styles.sortChip, sortMode === 'popular' && styles.sortChipActive]}
              >
                <Text
                  style={[
                    styles.sortChipText,
                    sortMode === 'popular' && styles.sortChipTextActive,
                  ]}
                >
                  Phổ biến nhất
                </Text>
              </Pressable>
            </View>

            {sortedVideos.map((video) => (
              <CompactVideoCard
                key={video.id}
                video={video}
                onPress={(vidId) =>
                  router.push({ pathname: '/video/[id]', params: { id: vidId } })
                }
              />
            ))}
          </View>
        ) : (
          <View style={styles.aboutBox}>
            <Text style={styles.aboutHeading}>Mô tả kênh</Text>
            <Text style={styles.aboutText}>{channel.description}</Text>

            <Text style={[styles.aboutHeading, { marginTop: SPACING.xl }]}>
              Thông tin chi tiết
            </Text>
            <View style={styles.infoLine}>
              <Ionicons name="people-outline" size={18} color={COLORS.primary} />
              <Text style={styles.infoLineText}>
                {formatSubscribers(channel.subscriberCount)}
              </Text>
            </View>
            <View style={styles.infoLine}>
              <Ionicons name="play-circle-outline" size={18} color={COLORS.primary} />
              <Text style={styles.infoLineText}>{videos.length} video trên VibeTube</Text>
            </View>
            <View style={styles.infoLine}>
              <Ionicons name="trending-up-outline" size={18} color={COLORS.primary} />
              <Text style={styles.infoLineText}>
                Tổng lượt xem danh sách: {formatViews(totalViews)}
              </Text>
            </View>
            <Pressable
              style={styles.infoLine}
              onPress={() => Linking.openURL(youtubeChannelUrl)}
            >
              <Ionicons name="globe-outline" size={18} color={COLORS.primary} />
              <Text style={[styles.infoLineText, styles.linkText]}>{youtubeChannelUrl}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    gap: 12,
  },
  errorText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  backBtnPill: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
  },
  backBtnText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  topBar: {
    height: 50,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: 8,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  banner: {
    height: 112,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  bannerStripe: {
    position: 'absolute',
    right: -24,
    top: -24,
    width: 140,
    height: 160,
    opacity: 0.3,
    transform: [{ rotate: '18deg' }],
  },
  bannerTitle: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  bannerHandle: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  headerBlock: {
    padding: SPACING.lg,
  },
  avatarAndTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  titleBlock: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  channelName: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  handleText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statsText: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  shortBio: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: SPACING.md,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.lg,
  },
  subscribeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: RADIUS.full,
  },
  subscribedBtn: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subscribeText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  subscribedText: {
    color: COLORS.textPrimary,
  },
  youtubeLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primarySoft,
  },
  youtubeLinkText: {
    color: COLORS.primary,
    fontSize: 13.5,
    fontWeight: '700',
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.lg,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  sortRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  sortChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceMuted,
  },
  sortChipActive: {
    backgroundColor: COLORS.primary,
  },
  sortChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  sortChipTextActive: {
    color: COLORS.white,
  },
  aboutBox: {
    padding: SPACING.lg,
  },
  aboutHeading: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  aboutText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  infoLineText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    flex: 1,
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
