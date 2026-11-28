export interface Channel {
  id: string;
  youtubeChannelId: string;
  name: string;
  handle: string;
  description: string;
  subscriberCount: number;
  avatarColor: string;
  avatarText: string;
  bannerColor: string;
  bannerAccent: string;
  isVerified: boolean;
  isSubscribed: boolean;
  videoCount?: number;
}

export interface Video {
  id: string;
  youtubeId: string;
  channelId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  duration: string;
  viewsCount: number;
  likesCount: number;
  publishedAt: string;
  category: string;
}

export interface VideoWithChannel extends Video {
  channelName: string;
  channelHandle: string;
  channelAvatarColor: string;
  channelAvatarText: string;
  channelSubscriberCount: number;
  channelIsVerified: boolean;
  channelIsSubscribed: boolean;
  isLiked: boolean;
  isSaved: boolean;
}

export interface WatchHistoryItem extends VideoWithChannel {
  watchedAt: string;
}

export interface UserProfile {
  id: number;
  displayName: string;
  handle: string;
  email: string;
  bio: string;
  avatarColor: string;
  joinedDate: string;
}

export interface CommentItem {
  id: number;
  videoId: string;
  authorName: string;
  authorColor: string;
  content: string;
  likesCount: number;
  createdAt: string;
}

export interface SearchHistoryItem {
  id: number;
  query: string;
  searchedAt: string;
}

export interface UserStats {
  subscribedCount: number;
  likedCount: number;
  savedCount: number;
  historyCount: number;
}
