import type {
  Channel,
  CommentItem,
  SearchHistoryItem,
  UserProfile,
  UserStats,
  VideoWithChannel,
  WatchHistoryItem,
} from '../types/models';

export interface VibeTubeRepository {
  init(): Promise<void>;
  getVideos(options?: { channelId?: string; category?: string }): Promise<VideoWithChannel[]>;
  getVideoById(videoId: string): Promise<VideoWithChannel | null>;
  getRelatedVideos(videoId: string, channelId: string): Promise<VideoWithChannel[]>;
  searchVideos(query: string): Promise<VideoWithChannel[]>;
  getChannels(): Promise<Channel[]>;
  getSubscribedChannels(): Promise<Channel[]>;
  getChannelById(channelId: string): Promise<Channel | null>;
  toggleSubscribe(channelId: string): Promise<boolean>;
  toggleLikeVideo(videoId: string): Promise<boolean>;
  toggleSaveVideo(videoId: string): Promise<boolean>;
  recordWatchHistory(videoId: string): Promise<void>;
  getWatchHistory(): Promise<WatchHistoryItem[]>;
  clearWatchHistory(): Promise<void>;
  getLikedVideos(): Promise<VideoWithChannel[]>;
  getSavedVideos(): Promise<VideoWithChannel[]>;
  getComments(videoId: string): Promise<CommentItem[]>;
  addComment(videoId: string, content: string): Promise<CommentItem>;
  getSearchHistory(): Promise<SearchHistoryItem[]>;
  addSearchHistory(query: string): Promise<void>;
  deleteSearchHistoryItem(id: number): Promise<void>;
  clearSearchHistory(): Promise<void>;
  getUserProfile(): Promise<UserProfile>;
  updateUserProfile(
    updates: Pick<UserProfile, 'displayName' | 'handle' | 'email' | 'bio'>
  ): Promise<UserProfile>;
  getUserStats(): Promise<UserStats>;
}
