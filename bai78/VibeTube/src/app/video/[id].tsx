import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChannelAvatar } from '../../components/ChannelAvatar';
import { CompactVideoCard } from '../../components/CompactVideoCard';
import { VibeTubeLogo } from '../../components/VibeTubeLogo';
import { YouTubeEmbedPlayer } from '../../components/YouTubeEmbedPlayer';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';
import { useDatabase } from '../../db/DatabaseContext';
import type { CommentItem, VideoWithChannel } from '../../types/models';
import {
  formatCompactNumber,
  formatPublishedDate,
  formatSubscribers,
  formatViews,
  getInitials,
} from '../../utils/format';

export default function VideoWatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const videoId = Array.isArray(id) ? id[0] : id;
  const { repo, revision, notifyChange } = useDatabase();

  const [video, setVideo] = useState<VideoWithChannel | null>(null);
  const [related, setRelated] = useState<VideoWithChannel[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState('');
  const [expandedVideoId, setExpandedVideoId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const recordedRef = useRef<string | null>(null);
  const descExpanded = expandedVideoId === videoId;

  useEffect(() => {
    if (!videoId) return;
    let active = true;
    (async () => {
      const found = await repo.getVideoById(videoId);
      if (!active) return;
      setVideo(found);
      if (found) {
        const [rel, cmts] = await Promise.all([
          repo.getRelatedVideos(found.id, found.channelId),
          repo.getComments(found.id),
        ]);
        if (!active) return;
        setRelated(rel);
        setComments(cmts);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [repo, videoId, revision]);

  useEffect(() => {
    if (videoId && recordedRef.current !== videoId) {
      recordedRef.current = videoId;
      repo.recordWatchHistory(videoId).then(() => {
        notifyChange();
      });
    }
  }, [repo, videoId, notifyChange]);

  const handleToggleLike = async () => {
    if (!video) return;
    await repo.toggleLikeVideo(video.id);
    notifyChange();
  };

  const handleToggleSave = async () => {
    if (!video) return;
    await repo.toggleSaveVideo(video.id);
    notifyChange();
  };

  const handleToggleSubscribe = async () => {
    if (!video) return;
    await repo.toggleSubscribe(video.channelId);
    notifyChange();
  };

  const handleShare = async () => {
    if (!video) return;
    const url = `https://www.youtube.com/watch?v=${video.youtubeId}`;
    try {
      await Share.share({
        message: `${video.title} - Xem trên VibeTube: ${url}`,
        url,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const handleAddComment = async () => {
    if (!video || !commentText.trim()) return;
    await repo.addComment(video.id, commentText.trim());
    setCommentText('');
    notifyChange();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (!video) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.notFoundText}>Không tìm thấy video.</Text>
        <Pressable style={styles.backHomeBtn} onPress={() => router.back()}>
          <Text style={styles.backHomeText}>Quay lại</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Compact Top Bar */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.topIconBtn} hitSlop={8}>
          <Ionicons name="arrow-back" size={23} color={COLORS.textPrimary} />
        </Pressable>
        <VibeTubeLogo />
        <Pressable
          onPress={() => router.push('/search')}
          style={styles.topIconBtn}
          hitSlop={8}
        >
          <Ionicons name="search-outline" size={22} color={COLORS.textPrimary} />
        </Pressable>
      </View>

      {/* Embedded YouTube Video Player */}
      <YouTubeEmbedPlayer youtubeId={video.youtubeId} title={video.title} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
          {/* Video Title & Metadata */}
          <Pressable
            onPress={() =>
              setExpandedVideoId((prev) => (prev === videoId ? null : (videoId ?? null)))
            }
            style={styles.infoSection}
          >
            <Text style={styles.videoTitle}>{video.title}</Text>
            <View style={styles.statsLine}>
              <Text style={styles.statsText}>
                {formatViews(video.viewsCount)} • {formatPublishedDate(video.publishedAt)}
              </Text>
              <Text style={styles.moreLink}>{descExpanded ? 'Thu gọn' : 'Xem thêm'}</Text>
            </View>
            {descExpanded && (
              <View style={styles.descBox}>
                <Text style={styles.descCategory}>Danh mục: {video.category}</Text>
                <Text style={styles.descText}>{video.description}</Text>
              </View>
            )}
          </Pressable>

          {/* Channel Bar */}
          <View style={styles.channelRow}>
            <Pressable
              style={styles.channelLeft}
              onPress={() =>
                router.push({ pathname: '/channel/[id]', params: { id: video.channelId } })
              }
            >
              <ChannelAvatar
                text={video.channelAvatarText}
                color={video.channelAvatarColor}
                size={40}
              />
              <View style={styles.channelMetaWrap}>
                <View style={styles.channelNameRow}>
                  <Text style={styles.channelName} numberOfLines={1}>
                    {video.channelName}
                  </Text>
                  {video.channelIsVerified && (
                    <Ionicons name="checkmark-circle" size={14} color={COLORS.primary} />
                  )}
                </View>
                <Text style={styles.channelSubs}>
                  {formatSubscribers(video.channelSubscriberCount)}
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={handleToggleSubscribe}
              style={[
                styles.subscribeBtn,
                video.channelIsSubscribed && styles.subscribedBtn,
              ]}
            >
              <Text
                style={[
                  styles.subscribeText,
                  video.channelIsSubscribed && styles.subscribedText,
                ]}
              >
                {video.channelIsSubscribed ? 'Đã đăng ký' : 'Đăng ký'}
              </Text>
            </Pressable>
          </View>

          {/* Action Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.actionsBar}
          >
            <Pressable
              onPress={handleToggleLike}
              style={[styles.actionPill, video.isLiked && styles.actionPillActive]}
            >
              <Ionicons
                name={video.isLiked ? 'thumbs-up' : 'thumbs-up-outline'}
                size={18}
                color={video.isLiked ? COLORS.white : COLORS.textPrimary}
              />
              <Text
                style={[styles.actionPillText, video.isLiked && styles.actionPillTextActive]}
              >
                {formatCompactNumber(video.likesCount)}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleToggleSave}
              style={[styles.actionPill, video.isSaved && styles.actionPillActive]}
            >
              <Ionicons
                name={video.isSaved ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={video.isSaved ? COLORS.white : COLORS.textPrimary}
              />
              <Text
                style={[styles.actionPillText, video.isSaved && styles.actionPillTextActive]}
              >
                {video.isSaved ? 'Đã lưu' : 'Xem sau'}
              </Text>
            </Pressable>

            <Pressable onPress={handleShare} style={styles.actionPill}>
              <Ionicons name="share-social-outline" size={18} color={COLORS.textPrimary} />
              <Text style={styles.actionPillText}>Chia sẻ</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                Linking.openURL(`https://www.youtube.com/watch?v=${video.youtubeId}`)
              }
              style={styles.actionPill}
            >
              <Ionicons name="logo-youtube" size={18} color={COLORS.primary} />
              <Text style={styles.actionPillText}>YouTube</Text>
            </Pressable>
          </ScrollView>

          {/* Comments Section (SQLite) */}
          <View style={styles.commentsCard}>
            <Text style={styles.commentsHeader}>
              Bình luận <Text style={styles.commentsCount}>({comments.length})</Text>
            </Text>

            <View style={styles.commentComposer}>
              <TextInput
                style={styles.commentInput}
                value={commentText}
                onChangeText={setCommentText}
                placeholder="Viết bình luận của bạn..."
                placeholderTextColor={COLORS.textMuted}
                returnKeyType="send"
                onSubmitEditing={handleAddComment}
              />
              <Pressable
                onPress={handleAddComment}
                disabled={!commentText.trim()}
                style={[
                  styles.sendBtn,
                  !commentText.trim() && styles.sendBtnDisabled,
                ]}
              >
                <Ionicons name="send" size={16} color={COLORS.white} />
              </Pressable>
            </View>

            {comments.length === 0 ? (
              <Text style={styles.noCommentsText}>
                Hãy là người đầu tiên bình luận về video này!
              </Text>
            ) : (
              comments.map((c) => (
                <View key={c.id} style={styles.commentItem}>
                  <ChannelAvatar
                    text={getInitials(c.authorName)}
                    color={c.authorColor}
                    size={30}
                  />
                  <View style={styles.commentBody}>
                    <View style={styles.commentMetaRow}>
                      <Text style={styles.commentAuthor}>{c.authorName}</Text>
                      <Text style={styles.commentDate}>
                        {formatPublishedDate(c.createdAt)}
                      </Text>
                    </View>
                    <Text style={styles.commentContent}>{c.content}</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Related Videos */}
          <View style={styles.relatedSection}>
            <Text style={styles.relatedHeading}>Video đề xuất tiếp theo</Text>
            {related.map((item) => (
              <CompactVideoCard
                key={item.id}
                video={item}
                onPress={(nextId) =>
                  router.replace({ pathname: '/video/[id]', params: { id: nextId } })
                }
                onPressChannel={(chId) =>
                  router.push({ pathname: '/channel/[id]', params: { id: chId } })
                }
              />
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
  notFoundText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  backHomeBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
  },
  backHomeText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  topBar: {
    height: 48,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topIconBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    paddingBottom: SPACING.xxl,
  },
  infoSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  videoTitle: {
    fontSize: 17.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 23,
  },
  statsLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  statsText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  moreLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  descBox: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  descCategory: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  descText: {
    fontSize: 13.5,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: 12,
  },
  channelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  channelMetaWrap: {
    flex: 1,
  },
  channelNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  channelName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  channelSubs: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  subscribeBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
  },
  subscribedBtn: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subscribeText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  subscribedText: {
    color: COLORS.textPrimary,
  },
  actionsBar: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    gap: 8,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  actionPillActive: {
    backgroundColor: COLORS.primary,
  },
  actionPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  actionPillTextActive: {
    color: COLORS.white,
  },
  commentsCard: {
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  commentsHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  commentsCount: {
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  commentComposer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.md,
  },
  commentInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  noCommentsText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 8,
  },
  commentItem: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  commentBody: {
    flex: 1,
  },
  commentMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  commentAuthor: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  commentDate: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  commentContent: {
    fontSize: 13.5,
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  relatedSection: {
    marginTop: SPACING.md,
  },
  relatedHeading: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
});
