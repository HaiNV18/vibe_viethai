import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChannelAvatar } from '../../components/ChannelAvatar';
import { CompactVideoCard } from '../../components/CompactVideoCard';
import { HeaderBar } from '../../components/HeaderBar';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';
import { useDatabase } from '../../db/DatabaseContext';
import type {
  Channel,
  UserProfile,
  UserStats,
  VideoWithChannel,
  WatchHistoryItem,
} from '../../types/models';
import { formatPublishedDate, formatSubscribers, getInitials } from '../../utils/format';

type ProfileTab = 'history' | 'liked' | 'saved' | 'channels';

export default function ProfileScreen() {
  const { repo, revision, notifyChange } = useDatabase();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats>({
    subscribedCount: 0,
    likedCount: 0,
    savedCount: 0,
    historyCount: 0,
  });
  const [activeTab, setActiveTab] = useState<ProfileTab>('history');
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [likedVideos, setLikedVideos] = useState<VideoWithChannel[]>([]);
  const [savedVideos, setSavedVideos] = useState<VideoWithChannel[]>([]);
  const [subscribedChannels, setSubscribedChannels] = useState<Channel[]>([]);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editHandle, setEditHandle] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editBio, setEditBio] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      repo.getUserProfile(),
      repo.getUserStats(),
      repo.getWatchHistory(),
      repo.getLikedVideos(),
      repo.getSavedVideos(),
      repo.getSubscribedChannels(),
    ]).then(([p, s, h, l, sv, ch]) => {
      if (!active) return;
      setProfile(p);
      setStats(s);
      setHistory(h);
      setLikedVideos(l);
      setSavedVideos(sv);
      setSubscribedChannels(ch);
    });
    return () => {
      active = false;
    };
  }, [repo, revision]);

  const openEditModal = () => {
    if (!profile) return;
    setEditName(profile.displayName);
    setEditHandle(profile.handle);
    setEditEmail(profile.email);
    setEditBio(profile.bio);
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên hiển thị của bạn.');
      return;
    }
    const normalizedHandle = editHandle.trim().startsWith('@')
      ? editHandle.trim()
      : `@${editHandle.trim() || 'vibetube'}`;

    await repo.updateUserProfile({
      displayName: editName.trim(),
      handle: normalizedHandle,
      email: editEmail.trim() || 'user@vibetube.app',
      bio: editBio.trim(),
    });
    setEditModalVisible(false);
    notifyChange();
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Xóa lịch sử xem',
      'Bạn có chắc chắn muốn xóa toàn bộ lịch sử xem video khỏi SQLite?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            await repo.clearWatchHistory();
            notifyChange();
          },
        },
      ]
    );
  };

  if (!profile) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <HeaderBar />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <HeaderBar />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* User Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <ChannelAvatar
              text={getInitials(profile.displayName)}
              color={profile.avatarColor}
              size={68}
              ring
            />
            <View style={styles.profileText}>
              <Text style={styles.displayName}>{profile.displayName}</Text>
              <Text style={styles.handle}>{profile.handle}</Text>
              <Text style={styles.email}>{profile.email}</Text>
            </View>
          </View>

          {!!profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

          <View style={styles.profileFooter}>
            <View style={styles.joinedBadge}>
              <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
              <Text style={styles.joinedText}>Tham gia: {profile.joinedDate}</Text>
            </View>

            <Pressable onPress={openEditModal} style={styles.editBtn}>
              <Ionicons name="create-outline" size={15} color={COLORS.white} />
              <Text style={styles.editBtnText}>Chỉnh sửa</Text>
            </Pressable>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <Pressable
            style={[styles.statCard, activeTab === 'history' && styles.statCardActive]}
            onPress={() => setActiveTab('history')}
          >
            <Text style={styles.statNumber}>{stats.historyCount}</Text>
            <Text style={styles.statLabel}>Đã xem</Text>
          </Pressable>
          <Pressable
            style={[styles.statCard, activeTab === 'liked' && styles.statCardActive]}
            onPress={() => setActiveTab('liked')}
          >
            <Text style={styles.statNumber}>{stats.likedCount}</Text>
            <Text style={styles.statLabel}>Đã thích</Text>
          </Pressable>
          <Pressable
            style={[styles.statCard, activeTab === 'saved' && styles.statCardActive]}
            onPress={() => setActiveTab('saved')}
          >
            <Text style={styles.statNumber}>{stats.savedCount}</Text>
            <Text style={styles.statLabel}>Xem sau</Text>
          </Pressable>
          <Pressable
            style={[styles.statCard, activeTab === 'channels' && styles.statCardActive]}
            onPress={() => setActiveTab('channels')}
          >
            <Text style={styles.statNumber}>{stats.subscribedCount}</Text>
            <Text style={styles.statLabel}>Đăng ký</Text>
          </Pressable>
        </View>

        {/* Section Tabs */}
        <View style={styles.tabsRow}>
          {(
            [
              { key: 'history', label: 'Lịch sử' },
              { key: 'liked', label: 'Đã thích' },
              { key: 'saved', label: 'Xem sau' },
              { key: 'channels', label: 'Kênh' },
            ] as { key: ProfileTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tabBtn, active && styles.tabBtnActive]}
              >
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Tab Contents */}
        {activeTab === 'history' && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Lịch sử xem gần đây</Text>
              {history.length > 0 && (
                <Pressable onPress={handleClearHistory}>
                  <Text style={styles.clearLink}>Xóa lịch sử</Text>
                </Pressable>
              )}
            </View>
            {history.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="time-outline" size={30} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>
                  Bạn chưa xem video nào. Hãy khám phá Trang chủ nhé!
                </Text>
              </View>
            ) : (
              history.map((item) => (
                <CompactVideoCard
                  key={item.id}
                  video={item}
                  subtitle={`Đã xem ${formatPublishedDate(item.watchedAt)}`}
                  onPress={(id) =>
                    router.push({ pathname: '/video/[id]', params: { id } })
                  }
                  onPressChannel={(id) =>
                    router.push({ pathname: '/channel/[id]', params: { id } })
                  }
                />
              ))
            )}
          </View>
        )}

        {activeTab === 'liked' && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Video đã thích</Text>
            </View>
            {likedVideos.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="thumbs-up-outline" size={30} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>
                  Nhấn nút Thích khi xem video để lưu vào đây.
                </Text>
              </View>
            ) : (
              likedVideos.map((item) => (
                <CompactVideoCard
                  key={item.id}
                  video={item}
                  onPress={(id) =>
                    router.push({ pathname: '/video/[id]', params: { id } })
                  }
                  onPressChannel={(id) =>
                    router.push({ pathname: '/channel/[id]', params: { id } })
                  }
                />
              ))
            )}
          </View>
        )}

        {activeTab === 'saved' && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Danh sách xem sau</Text>
            </View>
            {savedVideos.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="bookmark-outline" size={30} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>
                  Chưa có video nào được lưu xem sau.
                </Text>
              </View>
            ) : (
              savedVideos.map((item) => (
                <CompactVideoCard
                  key={item.id}
                  video={item}
                  onPress={(id) =>
                    router.push({ pathname: '/video/[id]', params: { id } })
                  }
                  onPressChannel={(id) =>
                    router.push({ pathname: '/channel/[id]', params: { id } })
                  }
                />
              ))
            )}
          </View>
        )}

        {activeTab === 'channels' && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Kênh đang đăng ký</Text>
            </View>
            {subscribedChannels.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="albums-outline" size={30} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>Bạn chưa đăng ký kênh nào.</Text>
              </View>
            ) : (
              subscribedChannels.map((ch) => (
                <Pressable
                  key={ch.id}
                  style={styles.channelRow}
                  onPress={() =>
                    router.push({ pathname: '/channel/[id]', params: { id: ch.id } })
                  }
                >
                  <ChannelAvatar text={ch.avatarText} color={ch.avatarColor} size={44} />
                  <View style={styles.channelRowBody}>
                    <View style={styles.channelNameWrap}>
                      <Text style={styles.channelRowName}>{ch.name}</Text>
                      {ch.isVerified && (
                        <Ionicons name="checkmark-circle" size={14} color={COLORS.primary} />
                      )}
                    </View>
                    <Text style={styles.channelRowMeta}>
                      {ch.handle} • {formatSubscribers(ch.subscriberCount)}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
                </Pressable>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chỉnh sửa thông tin cá nhân</Text>
              <Pressable onPress={() => setEditModalVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Tên hiển thị</Text>
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
              placeholder="Nhập tên của bạn"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.inputLabel}>Handle</Text>
            <TextInput
              style={styles.input}
              value={editHandle}
              onChangeText={setEditHandle}
              placeholder="@tennguoidung"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="email@vibetube.app"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.inputLabel}>Giới thiệu</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={editBio}
              onChangeText={setEditBio}
              placeholder="Mô tả ngắn về bạn..."
              multiline
              numberOfLines={3}
              placeholderTextColor={COLORS.textMuted}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Hủy</Text>
              </Pressable>
              <Pressable style={styles.saveProfileBtn} onPress={handleSaveProfile}>
                <Text style={styles.saveProfileBtnText}>Lưu vào SQLite</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  profileCard: {
    margin: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  profileText: {
    flex: 1,
  },
  displayName: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  handle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 2,
  },
  email: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  bio: {
    fontSize: 13.5,
    color: COLORS.textPrimary,
    lineHeight: 19,
    marginTop: SPACING.md,
  },
  profileFooter: {
    marginTop: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  joinedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  joinedText: {
    fontSize: 12,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  editBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: 8,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statCardActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: COLORS.primary,
  },
  tabLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  sectionBlock: {
    paddingTop: SPACING.xs,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  clearLink: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyCard: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    padding: 28,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
    gap: 12,
  },
  channelRowBody: {
    flex: 1,
  },
  channelNameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  channelRowName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  channelRowMeta: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14.5,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: SPACING.xl,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceMuted,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  saveProfileBtn: {
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
  },
  saveProfileBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});
