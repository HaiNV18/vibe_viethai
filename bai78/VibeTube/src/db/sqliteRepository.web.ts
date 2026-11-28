import {
  SEED_CHANNELS,
  SEED_COMMENTS,
  SEED_USER_PROFILE,
  SEED_VIDEOS,
} from '../data/seedData';
import type {
  Channel,
  CommentItem,
  SearchHistoryItem,
  UserProfile,
  UserStats,
  Video,
  VideoWithChannel,
  WatchHistoryItem,
} from '../types/models';
import type { VibeTubeRepository } from './repository';

interface WebStoreState {
  channels: Channel[];
  videos: Video[];
  profile: UserProfile;
  watchHistory: { videoId: string; watchedAt: string }[];
  likedIds: string[];
  savedIds: string[];
  searchHistory: SearchHistoryItem[];
  comments: CommentItem[];
  nextCommentId: number;
  nextSearchId: number;
}

const STORAGE_KEY = 'vibetube_sqlite_web_fallback_v1';

function createInitialState(): WebStoreState {
  return {
    channels: SEED_CHANNELS.map((c) => ({ ...c })),
    videos: SEED_VIDEOS.map((v) => ({ ...v })),
    profile: { ...SEED_USER_PROFILE },
    watchHistory: [],
    likedIds: [],
    savedIds: [],
    searchHistory: [],
    comments: SEED_COMMENTS.map((c, idx) => ({ ...c, id: idx + 1 })),
    nextCommentId: SEED_COMMENTS.length + 1,
    nextSearchId: 1,
  };
}

class WebFallbackRepository implements VibeTubeRepository {
  private state: WebStoreState = createInitialState();
  private initialized = false;

  private persist(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      }
    } catch {
      // Ignore storage quota or private mode errors on web preview
    }
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          this.state = JSON.parse(raw) as WebStoreState;
        } else {
          this.persist();
        }
      }
    } catch {
      this.state = createInitialState();
    }
    this.initialized = true;
  }

  private enrichVideo(video: Video): VideoWithChannel {
    const channel =
      this.state.channels.find((c) => c.id === video.channelId) ?? SEED_CHANNELS[0];
    return {
      ...video,
      channelName: channel.name,
      channelHandle: channel.handle,
      channelAvatarColor: channel.avatarColor,
      channelAvatarText: channel.avatarText,
      channelSubscriberCount: channel.subscriberCount,
      channelIsVerified: channel.isVerified,
      channelIsSubscribed: channel.isSubscribed,
      isLiked: this.state.likedIds.includes(video.id),
      isSaved: this.state.savedIds.includes(video.id),
    };
  }

  async getVideos(options?: { channelId?: string; category?: string }): Promise<VideoWithChannel[]> {
    await this.init();
    return this.state.videos
      .filter((v) => {
        if (options?.channelId && v.channelId !== options.channelId) return false;
        if (options?.category && options.category !== 'Tất cả' && v.category !== options.category) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .map((v) => this.enrichVideo(v));
  }

  async getVideoById(videoId: string): Promise<VideoWithChannel | null> {
    await this.init();
    const video = this.state.videos.find((v) => v.id === videoId);
    return video ? this.enrichVideo(video) : null;
  }

  async getRelatedVideos(videoId: string, channelId: string): Promise<VideoWithChannel[]> {
    await this.init();
    return this.state.videos
      .filter((v) => v.id !== videoId)
      .sort((a, b) => {
        const sameA = a.channelId === channelId ? 0 : 1;
        const sameB = b.channelId === channelId ? 0 : 1;
        if (sameA !== sameB) return sameA - sameB;
        return b.viewsCount - a.viewsCount;
      })
      .map((v) => this.enrichVideo(v));
  }

  async searchVideos(query: string): Promise<VideoWithChannel[]> {
    await this.init();
    const q = query.trim().toLowerCase();
    if (!q) return this.getVideos();
    return this.state.videos
      .map((v) => this.enrichVideo(v))
      .filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q) ||
          v.channelName.toLowerCase().includes(q) ||
          v.channelHandle.toLowerCase().includes(q)
      )
      .sort((a, b) => b.viewsCount - a.viewsCount);
  }

  async getChannels(): Promise<Channel[]> {
    await this.init();
    return this.state.channels
      .map((c) => ({
        ...c,
        videoCount: this.state.videos.filter((v) => v.channelId === c.id).length,
      }))
      .sort((a, b) => b.subscriberCount - a.subscriberCount);
  }

  async getSubscribedChannels(): Promise<Channel[]> {
    const all = await this.getChannels();
    return all.filter((c) => c.isSubscribed);
  }

  async getChannelById(channelId: string): Promise<Channel | null> {
    const all = await this.getChannels();
    return all.find((c) => c.id === channelId) ?? null;
  }

  async toggleSubscribe(channelId: string): Promise<boolean> {
    await this.init();
    const ch = this.state.channels.find((c) => c.id === channelId);
    if (!ch) return false;
    ch.isSubscribed = !ch.isSubscribed;
    ch.subscriberCount = Math.max(0, ch.subscriberCount + (ch.isSubscribed ? 1 : -1));
    this.persist();
    return ch.isSubscribed;
  }

  async toggleLikeVideo(videoId: string): Promise<boolean> {
    await this.init();
    const video = this.state.videos.find((v) => v.id === videoId);
    const idx = this.state.likedIds.indexOf(videoId);
    if (idx >= 0) {
      this.state.likedIds.splice(idx, 1);
      if (video) video.likesCount = Math.max(0, video.likesCount - 1);
      this.persist();
      return false;
    }
    this.state.likedIds.unshift(videoId);
    if (video) video.likesCount += 1;
    this.persist();
    return true;
  }

  async toggleSaveVideo(videoId: string): Promise<boolean> {
    await this.init();
    const idx = this.state.savedIds.indexOf(videoId);
    if (idx >= 0) {
      this.state.savedIds.splice(idx, 1);
      this.persist();
      return false;
    }
    this.state.savedIds.unshift(videoId);
    this.persist();
    return true;
  }

  async recordWatchHistory(videoId: string): Promise<void> {
    await this.init();
    const now = new Date().toISOString();
    this.state.watchHistory = [
      { videoId, watchedAt: now },
      ...this.state.watchHistory.filter((item) => item.videoId !== videoId),
    ];
    const video = this.state.videos.find((v) => v.id === videoId);
    if (video) video.viewsCount += 1;
    this.persist();
  }

  async getWatchHistory(): Promise<WatchHistoryItem[]> {
    await this.init();
    const results: WatchHistoryItem[] = [];
    for (const item of this.state.watchHistory) {
      const video = this.state.videos.find((v) => v.id === item.videoId);
      if (video) {
        results.push({ ...this.enrichVideo(video), watchedAt: item.watchedAt });
      }
    }
    return results;
  }

  async clearWatchHistory(): Promise<void> {
    await this.init();
    this.state.watchHistory = [];
    this.persist();
  }

  async getLikedVideos(): Promise<VideoWithChannel[]> {
    await this.init();
    return this.state.likedIds
      .map((id) => this.state.videos.find((v) => v.id === id))
      .filter((v): v is Video => Boolean(v))
      .map((v) => this.enrichVideo(v));
  }

  async getSavedVideos(): Promise<VideoWithChannel[]> {
    await this.init();
    return this.state.savedIds
      .map((id) => this.state.videos.find((v) => v.id === id))
      .filter((v): v is Video => Boolean(v))
      .map((v) => this.enrichVideo(v));
  }

  async getComments(videoId: string): Promise<CommentItem[]> {
    await this.init();
    return this.state.comments
      .filter((c) => c.videoId === videoId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async addComment(videoId: string, content: string): Promise<CommentItem> {
    await this.init();
    const item: CommentItem = {
      id: this.state.nextCommentId++,
      videoId,
      authorName: this.state.profile.displayName,
      authorColor: this.state.profile.avatarColor,
      content: content.trim(),
      likesCount: 0,
      createdAt: new Date().toISOString(),
    };
    this.state.comments.unshift(item);
    this.persist();
    return item;
  }

  async getSearchHistory(): Promise<SearchHistoryItem[]> {
    await this.init();
    return this.state.searchHistory.slice(0, 12);
  }

  async addSearchHistory(query: string): Promise<void> {
    await this.init();
    const trimmed = query.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    this.state.searchHistory = [
      { id: this.state.nextSearchId++, query: trimmed, searchedAt: now },
      ...this.state.searchHistory.filter(
        (item) => item.query.toLowerCase() !== trimmed.toLowerCase()
      ),
    ];
    this.persist();
  }

  async deleteSearchHistoryItem(id: number): Promise<void> {
    await this.init();
    this.state.searchHistory = this.state.searchHistory.filter((item) => item.id !== id);
    this.persist();
  }

  async clearSearchHistory(): Promise<void> {
    await this.init();
    this.state.searchHistory = [];
    this.persist();
  }

  async getUserProfile(): Promise<UserProfile> {
    await this.init();
    return { ...this.state.profile };
  }

  async updateUserProfile(
    updates: Pick<UserProfile, 'displayName' | 'handle' | 'email' | 'bio'>
  ): Promise<UserProfile> {
    await this.init();
    this.state.profile = {
      ...this.state.profile,
      displayName: updates.displayName.trim(),
      handle: updates.handle.trim(),
      email: updates.email.trim(),
      bio: updates.bio.trim(),
    };
    this.persist();
    return { ...this.state.profile };
  }

  async getUserStats(): Promise<UserStats> {
    await this.init();
    return {
      subscribedCount: this.state.channels.filter((c) => c.isSubscribed).length,
      likedCount: this.state.likedIds.length,
      savedCount: this.state.savedIds.length,
      historyCount: this.state.watchHistory.length,
    };
  }
}

export const vibeTubeRepository: VibeTubeRepository = new WebFallbackRepository();
