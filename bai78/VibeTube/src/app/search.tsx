import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChannelAvatar } from '../components/ChannelAvatar';
import { CompactVideoCard } from '../components/CompactVideoCard';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { useDatabase } from '../db/DatabaseContext';
import type { Channel, SearchHistoryItem, VideoWithChannel } from '../types/models';
import { formatSubscribers } from '../utils/format';

const QUICK_SUGGESTIONS = [
  'MrBeast',
  'PewDiePie',
  'LoL Esports',
  'Worlds 2026',
  'Squid Game',
  'Pro View',
];

export default function SearchScreen() {
  const { repo, revision, notifyChange } = useDatabase();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<VideoWithChannel[]>([]);
  const [matchingChannels, setMatchingChannels] = useState<Channel[]>([]);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);

  useEffect(() => {
    let active = true;
    repo.getSearchHistory().then((items) => {
      if (active) setHistory(items);
    });
    return () => {
      active = false;
    };
  }, [repo, revision]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      const [vids, allChannels] = await Promise.all([
        repo.searchVideos(trimmed),
        repo.getChannels(),
      ]);
      if (!active) return;
      const lower = trimmed.toLowerCase();
      setResults(vids);
      setMatchingChannels(
        allChannels.filter(
          (c) =>
            c.name.toLowerCase().includes(lower) ||
            c.handle.toLowerCase().includes(lower)
        )
      );
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, repo, revision]);

  const handleQueryChange = (text: string) => {
    setQuery(text);
    if (!text.trim()) {
      setResults([]);
      setMatchingChannels([]);
    }
  };

  const handleSubmitSearch = async (text?: string) => {
    const keyword = (text ?? query).trim();
    if (!keyword) return;
    if (text !== undefined) {
      setQuery(text);
    }
    await repo.addSearchHistory(keyword);
    notifyChange();
  };

  const handleDeleteHistoryItem = async (id: number) => {
    await repo.deleteSearchHistoryItem(id);
    notifyChange();
  };

  const handleClearAllHistory = async () => {
    await repo.clearSearchHistory();
    notifyChange();
  };

  const isSearching = query.trim().length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Search Header */}
      <View style={styles.searchBar}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="arrow-back" size={23} color={COLORS.textPrimary} />
        </Pressable>

        <View style={styles.inputWrap}>
          <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={handleQueryChange}
            placeholder="Tìm kiếm video hoặc kênh trên VibeTube..."
            placeholderTextColor={COLORS.textMuted}
            autoFocus
            returnKeyType="search"
            onSubmitEditing={() => handleSubmitSearch()}
          />
          {query.length > 0 && (
            <Pressable onPress={() => handleQueryChange('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={() => handleSubmitSearch()}
          style={styles.searchTrigger}
          accessibilityLabel="Tìm kiếm"
        >
          <Ionicons name="search" size={18} color={COLORS.white} />
        </Pressable>
      </View>

      {!isSearching ? (
        <ScrollView contentContainerStyle={styles.idleContent}>
          <Text style={styles.sectionTitle}>Gợi ý phổ biến</Text>
          <View style={styles.chipsWrap}>
            {QUICK_SUGGESTIONS.map((item) => (
              <Pressable
                key={item}
                onPress={() => handleSubmitSearch(item)}
                style={styles.suggestionChip}
              >
                <Ionicons name="trending-up" size={14} color={COLORS.primary} />
                <Text style={styles.suggestionText}>{item}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.historyHeader}>
            <Text style={styles.sectionTitle}>Lịch sử tìm kiếm</Text>
            {history.length > 0 && (
              <Pressable onPress={handleClearAllHistory}>
                <Text style={styles.clearText}>Xóa tất cả</Text>
              </Pressable>
            )}
          </View>

          {history.length === 0 ? (
            <View style={styles.emptyHistory}>
              <Ionicons name="search-outline" size={28} color={COLORS.textMuted} />
              <Text style={styles.emptyHistoryText}>
                Nhập tên video, chủ đề hoặc tên kênh (PewDiePie, LoL Esports, MrBeast)
              </Text>
            </View>
          ) : (
            history.map((item) => (
              <View key={item.id} style={styles.historyRow}>
                <Pressable
                  style={styles.historyLeft}
                  onPress={() => handleSubmitSearch(item.query)}
                >
                  <Ionicons name="time-outline" size={19} color={COLORS.textSecondary} />
                  <Text style={styles.historyText} numberOfLines={1}>
                    {item.query}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => handleDeleteHistoryItem(item.id)}
                  hitSlop={8}
                  style={styles.removeBtn}
                >
                  <Ionicons name="close" size={18} color={COLORS.textMuted} />
                </Pressable>
              </View>
            ))
          )}
        </ScrollView>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <View>
              {matchingChannels.length > 0 && (
                <View style={styles.matchingChannelsWrap}>
                  <Text style={styles.resultSubheading}>Kênh phù hợp</Text>
                  {matchingChannels.map((ch) => (
                    <Pressable
                      key={ch.id}
                      style={styles.channelMatchCard}
                      onPress={() =>
                        router.push({ pathname: '/channel/[id]', params: { id: ch.id } })
                      }
                    >
                      <ChannelAvatar
                        text={ch.avatarText}
                        color={ch.avatarColor}
                        size={46}
                      />
                      <View style={styles.channelMatchInfo}>
                        <View style={styles.channelMatchNameRow}>
                          <Text style={styles.channelMatchName}>{ch.name}</Text>
                          {ch.isVerified && (
                            <Ionicons
                              name="checkmark-circle"
                              size={14}
                              color={COLORS.primary}
                            />
                          )}
                        </View>
                        <Text style={styles.channelMatchMeta}>
                          {ch.handle} • {formatSubscribers(ch.subscriberCount)}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
                    </Pressable>
                  ))}
                </View>
              )}

              <Text style={styles.resultSubheading}>
                Kết quả video ({results.length})
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <CompactVideoCard
              video={item}
              onPress={async (vidId) => {
                await repo.addSearchHistory(query.trim());
                notifyChange();
                router.push({ pathname: '/video/[id]', params: { id: vidId } });
              }}
              onPressChannel={(chId) =>
                router.push({ pathname: '/channel/[id]', params: { id: chId } })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.noResultBox}>
              <Ionicons name="videocam-off-outline" size={38} color={COLORS.primary} />
              <Text style={styles.noResultTitle}>Không tìm thấy kết quả phù hợp</Text>
              <Text style={styles.noResultSub}>
                Thử tìm kiếm với từ khóa khác như &quot;MrBeast&quot;, &quot;PewDiePie&quot; hoặc
                &quot;Worlds&quot;.
              </Text>
            </View>
          }
          contentContainerStyle={styles.resultsContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.full,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: COLORS.textPrimary,
  },
  searchTrigger: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idleContent: {
    padding: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyHistory: {
    marginTop: SPACING.md,
    padding: 24,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    gap: 8,
  },
  emptyHistoryText: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceMuted,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  historyText: {
    fontSize: 14.5,
    color: COLORS.textPrimary,
    flex: 1,
  },
  removeBtn: {
    padding: 4,
  },
  matchingChannelsWrap: {
    marginBottom: SPACING.sm,
  },
  resultSubheading: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
  },
  channelMatchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xs,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  channelMatchInfo: {
    flex: 1,
  },
  channelMatchNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  channelMatchName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  channelMatchMeta: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  resultsContent: {
    paddingBottom: SPACING.xxl,
  },
  noResultBox: {
    alignItems: 'center',
    padding: 40,
    gap: 8,
  },
  noResultTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  noResultSub: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
});
