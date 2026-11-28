import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeaderBar } from '../../components/HeaderBar';
import { VideoCard } from '../../components/VideoCard';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';
import { useDatabase } from '../../db/DatabaseContext';
import type { VideoWithChannel } from '../../types/models';

interface FilterChip {
  key: string;
  label: string;
  channelId?: string;
  category?: string;
}

const FILTER_CHIPS: FilterChip[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'ch_mrbeast', label: 'MrBeast', channelId: 'mrbeast' },
  { key: 'ch_lolesports', label: 'LoL Esports', channelId: 'lolesports' },
  { key: 'ch_pewdiepie', label: 'PewDiePie', channelId: 'pewdiepie' },
  { key: 'cat_esports', label: 'Esports', category: 'Esports' },
  { key: 'cat_ent', label: 'Giải trí', category: 'Giải trí' },
  { key: 'cat_challenge', label: 'Thử thách', category: 'Thử thách' },
  { key: 'cat_vlog', label: 'Vlog', category: 'Vlog' },
  { key: 'cat_gaming', label: 'Gaming', category: 'Gaming' },
];

export default function HomeScreen() {
  const { repo, revision, notifyChange } = useDatabase();
  const [activeFilterKey, setActiveFilterKey] = useState('all');
  const [videos, setVideos] = useState<VideoWithChannel[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchVideos = useCallback(async () => {
    const selected = FILTER_CHIPS.find((c) => c.key === activeFilterKey);
    return repo.getVideos({
      channelId: selected?.channelId,
      category: selected?.category,
    });
  }, [repo, activeFilterKey]);

  useEffect(() => {
    let active = true;
    fetchVideos().then((list) => {
      if (active) setVideos(list);
    });
    return () => {
      active = false;
    };
  }, [fetchVideos, revision]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    const list = await fetchVideos();
    setVideos(list);
    setRefreshing(false);
  }, [fetchVideos]);

  const handleToggleSave = useCallback(
    async (videoId: string) => {
      await repo.toggleSaveVideo(videoId);
      notifyChange();
    },
    [repo, notifyChange]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <HeaderBar />

      <View style={styles.filterBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterBar}
        >
          {FILTER_CHIPS.map((chip) => {
            const active = chip.key === activeFilterKey;
            return (
              <Pressable
                key={chip.key}
                onPress={() => setActiveFilterKey(chip.key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={videos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <VideoCard
            video={item}
            onPressVideo={(id) => router.push({ pathname: '/video/[id]', params: { id } })}
            onPressChannel={(id) => router.push({ pathname: '/channel/[id]', params: { id } })}
            onToggleSave={handleToggleSave}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Chưa có video nào</Text>
            <Text style={styles.emptySub}>Hãy thử chọn danh mục khác.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterBarWrap: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  filterBar: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceMuted,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  listContent: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xxl,
  },
  emptyBox: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
});
