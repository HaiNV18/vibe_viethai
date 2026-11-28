import * as SQLite from 'expo-sqlite';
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
  VideoWithChannel,
  WatchHistoryItem,
} from '../types/models';
import type { VibeTubeRepository } from './repository';

interface VideoRow {
  id: string;
  youtube_id: string;
  channel_id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  duration: string;
  views_count: number;
  likes_count: number;
  published_at: string;
  category: string;
  channel_name: string;
  channel_handle: string;
  channel_avatar_color: string;
  channel_avatar_text: string;
  channel_subscriber_count: number;
  channel_is_verified: number;
  channel_is_subscribed: number;
  is_liked: number;
  is_saved: number;
  watched_at?: string;
}

interface ChannelRow {
  id: string;
  youtube_channel_id: string;
  name: string;
  handle: string;
  description: string;
  subscriber_count: number;
  avatar_color: string;
  avatar_text: string;
  banner_color: string;
  banner_accent: string;
  is_verified: number;
  is_subscribed: number;
  video_count?: number;
}

interface ProfileRow {
  id: number;
  display_name: string;
  handle: string;
  email: string;
  bio: string;
  avatar_color: string;
  joined_date: string;
}

interface CommentRow {
  id: number;
  video_id: string;
  author_name: string;
  author_color: string;
  content: string;
  likes_count: number;
  created_at: string;
}

interface SearchHistoryRow {
  id: number;
  query: string;
  searched_at: string;
}

const VIDEO_SELECT_SQL = `
  SELECT
    v.id,
    v.youtube_id,
    v.channel_id,
    v.title,
    v.description,
    v.thumbnail_url,
    v.duration,
    v.views_count,
    v.likes_count,
    v.published_at,
    v.category,
    c.name AS channel_name,
    c.handle AS channel_handle,
    c.avatar_color AS channel_avatar_color,
    c.avatar_text AS channel_avatar_text,
    c.subscriber_count AS channel_subscriber_count,
    c.is_verified AS channel_is_verified,
    c.is_subscribed AS channel_is_subscribed,
    CASE WHEN vl.video_id IS NOT NULL THEN 1 ELSE 0 END AS is_liked,
    CASE WHEN sv.video_id IS NOT NULL THEN 1 ELSE 0 END AS is_saved
  FROM videos v
  INNER JOIN channels c ON v.channel_id = c.id
  LEFT JOIN video_likes vl ON v.id = vl.video_id
  LEFT JOIN saved_videos sv ON v.id = sv.video_id
`;

function mapVideoRow(row: VideoRow): VideoWithChannel {
  return {
    id: row.id,
    youtubeId: row.youtube_id,
    channelId: row.channel_id,
    title: row.title,
    description: row.description,
    thumbnailUrl: row.thumbnail_url,
    duration: row.duration,
    viewsCount: row.views_count,
    likesCount: row.likes_count,
    publishedAt: row.published_at,
    category: row.category,
    channelName: row.channel_name,
    channelHandle: row.channel_handle,
    channelAvatarColor: row.channel_avatar_color,
    channelAvatarText: row.channel_avatar_text,
    channelSubscriberCount: row.channel_subscriber_count,
    channelIsVerified: row.channel_is_verified === 1,
    channelIsSubscribed: row.channel_is_subscribed === 1,
    isLiked: row.is_liked === 1,
    isSaved: row.is_saved === 1,
  };
}

function mapChannelRow(row: ChannelRow): Channel {
  return {
    id: row.id,
    youtubeChannelId: row.youtube_channel_id,
    name: row.name,
    handle: row.handle,
    description: row.description,
    subscriberCount: row.subscriber_count,
    avatarColor: row.avatar_color,
    avatarText: row.avatar_text,
    bannerColor: row.banner_color,
    bannerAccent: row.banner_accent,
    isVerified: row.is_verified === 1,
    isSubscribed: row.is_subscribed === 1,
    videoCount: row.video_count,
  };
}

class NativeSQLiteRepository implements VibeTubeRepository {
  private db: SQLite.SQLiteDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  private async getDb(): Promise<SQLite.SQLiteDatabase> {
    if (!this.db) {
      await this.init();
    }
    if (!this.db) {
      throw new Error('Không thể khởi tạo cơ sở dữ liệu SQLite.');
    }
    return this.db;
  }

  async init(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('vibetube.db');
      this.db = db;

      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS channels (
          id TEXT PRIMARY KEY NOT NULL,
          youtube_channel_id TEXT NOT NULL,
          name TEXT NOT NULL,
          handle TEXT NOT NULL,
          description TEXT NOT NULL,
          subscriber_count INTEGER NOT NULL DEFAULT 0,
          avatar_color TEXT NOT NULL,
          avatar_text TEXT NOT NULL,
          banner_color TEXT NOT NULL,
          banner_accent TEXT NOT NULL,
          is_verified INTEGER NOT NULL DEFAULT 1,
          is_subscribed INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS videos (
          id TEXT PRIMARY KEY NOT NULL,
          youtube_id TEXT NOT NULL UNIQUE,
          channel_id TEXT NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          thumbnail_url TEXT NOT NULL,
          duration TEXT NOT NULL,
          views_count INTEGER NOT NULL DEFAULT 0,
          likes_count INTEGER NOT NULL DEFAULT 0,
          published_at TEXT NOT NULL,
          category TEXT NOT NULL,
          FOREIGN KEY (channel_id) REFERENCES channels(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS user_profile (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          display_name TEXT NOT NULL,
          handle TEXT NOT NULL,
          email TEXT NOT NULL,
          bio TEXT NOT NULL,
          avatar_color TEXT NOT NULL,
          joined_date TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS watch_history (
          video_id TEXT PRIMARY KEY NOT NULL,
          watched_at TEXT NOT NULL,
          FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS video_likes (
          video_id TEXT PRIMARY KEY NOT NULL,
          liked_at TEXT NOT NULL,
          FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS saved_videos (
          video_id TEXT PRIMARY KEY NOT NULL,
          saved_at TEXT NOT NULL,
          FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS search_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          query TEXT NOT NULL UNIQUE,
          searched_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS comments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          video_id TEXT NOT NULL,
          author_name TEXT NOT NULL,
          author_color TEXT NOT NULL,
          content TEXT NOT NULL,
          likes_count INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_videos_channel ON videos(channel_id);
        CREATE INDEX IF NOT EXISTS idx_videos_category ON videos(category);
        CREATE INDEX IF NOT EXISTS idx_comments_video ON comments(video_id);
      `);

      const countRow = await db.getFirstAsync<{ total: number }>(
        'SELECT COUNT(*) AS total FROM channels'
      );

      if (!countRow || countRow.total === 0) {
        await db.withTransactionAsync(async () => {
          for (const ch of SEED_CHANNELS) {
            await db.runAsync(
              `INSERT OR IGNORE INTO channels
                (id, youtube_channel_id, name, handle, description, subscriber_count, avatar_color, avatar_text, banner_color, banner_accent, is_verified, is_subscribed)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                ch.id,
                ch.youtubeChannelId,
                ch.name,
                ch.handle,
                ch.description,
                ch.subscriberCount,
                ch.avatarColor,
                ch.avatarText,
                ch.bannerColor,
                ch.bannerAccent,
                ch.isVerified ? 1 : 0,
                ch.isSubscribed ? 1 : 0,
              ]
            );
          }

          for (const vid of SEED_VIDEOS) {
            await db.runAsync(
              `INSERT OR IGNORE INTO videos
                (id, youtube_id, channel_id, title, description, thumbnail_url, duration, views_count, likes_count, published_at, category)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                vid.id,
                vid.youtubeId,
                vid.channelId,
                vid.title,
                vid.description,
                vid.thumbnailUrl,
                vid.duration,
                vid.viewsCount,
                vid.likesCount,
                vid.publishedAt,
                vid.category,
              ]
            );
          }

          await db.runAsync(
            `INSERT OR IGNORE INTO user_profile
              (id, display_name, handle, email, bio, avatar_color, joined_date)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              SEED_USER_PROFILE.id,
              SEED_USER_PROFILE.displayName,
              SEED_USER_PROFILE.handle,
              SEED_USER_PROFILE.email,
              SEED_USER_PROFILE.bio,
              SEED_USER_PROFILE.avatarColor,
              SEED_USER_PROFILE.joinedDate,
            ]
          );

          for (const comment of SEED_COMMENTS) {
            await db.runAsync(
              `INSERT INTO comments (video_id, author_name, author_color, content, likes_count, created_at)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [
                comment.videoId,
                comment.authorName,
                comment.authorColor,
                comment.content,
                comment.likesCount,
                comment.createdAt,
              ]
            );
          }
        });
      }
    })();

    return this.initPromise;
  }

  async getVideos(options?: { channelId?: string; category?: string }): Promise<VideoWithChannel[]> {
    const db = await this.getDb();
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (options?.channelId) {
      conditions.push('v.channel_id = ?');
      params.push(options.channelId);
    }
    if (options?.category && options.category !== 'Tất cả') {
      conditions.push('v.category = ?');
      params.push(options.category);
    }

    const whereClause = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const rows = await db.getAllAsync<VideoRow>(
      `${VIDEO_SELECT_SQL}${whereClause} ORDER BY v.published_at DESC`,
      params
    );
    return rows.map(mapVideoRow);
  }

  async getVideoById(videoId: string): Promise<VideoWithChannel | null> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<VideoRow>(
      `${VIDEO_SELECT_SQL} WHERE v.id = ?`,
      [videoId]
    );
    return row ? mapVideoRow(row) : null;
  }

  async getRelatedVideos(videoId: string, channelId: string): Promise<VideoWithChannel[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<VideoRow>(
      `${VIDEO_SELECT_SQL}
       WHERE v.id != ?
       ORDER BY CASE WHEN v.channel_id = ? THEN 0 ELSE 1 END, v.views_count DESC`,
      [videoId, channelId]
    );
    return rows.map(mapVideoRow);
  }

  async searchVideos(query: string): Promise<VideoWithChannel[]> {
    const db = await this.getDb();
    const trimmed = query.trim();
    if (!trimmed) {
      return this.getVideos();
    }
    const pattern = `%${trimmed}%`;
    const rows = await db.getAllAsync<VideoRow>(
      `${VIDEO_SELECT_SQL}
       WHERE v.title LIKE ? COLLATE NOCASE
          OR v.description LIKE ? COLLATE NOCASE
          OR v.category LIKE ? COLLATE NOCASE
          OR c.name LIKE ? COLLATE NOCASE
          OR c.handle LIKE ? COLLATE NOCASE
       ORDER BY
         CASE WHEN v.title LIKE ? COLLATE NOCASE THEN 0 ELSE 1 END,
         v.views_count DESC`,
      [pattern, pattern, pattern, pattern, pattern, pattern]
    );
    return rows.map(mapVideoRow);
  }

  async getChannels(): Promise<Channel[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<ChannelRow>(`
      SELECT c.*, COUNT(v.id) AS video_count
      FROM channels c
      LEFT JOIN videos v ON v.channel_id = c.id
      GROUP BY c.id
      ORDER BY c.subscriber_count DESC
    `);
    return rows.map(mapChannelRow);
  }

  async getSubscribedChannels(): Promise<Channel[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<ChannelRow>(`
      SELECT c.*, COUNT(v.id) AS video_count
      FROM channels c
      LEFT JOIN videos v ON v.channel_id = c.id
      WHERE c.is_subscribed = 1
      GROUP BY c.id
      ORDER BY c.subscriber_count DESC
    `);
    return rows.map(mapChannelRow);
  }

  async getChannelById(channelId: string): Promise<Channel | null> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<ChannelRow>(
      `SELECT c.*, COUNT(v.id) AS video_count
       FROM channels c
       LEFT JOIN videos v ON v.channel_id = c.id
       WHERE c.id = ?
       GROUP BY c.id`,
      [channelId]
    );
    return row ? mapChannelRow(row) : null;
  }

  async toggleSubscribe(channelId: string): Promise<boolean> {
    const db = await this.getDb();
    const current = await db.getFirstAsync<{ is_subscribed: number }>(
      'SELECT is_subscribed FROM channels WHERE id = ?',
      [channelId]
    );
    if (!current) return false;
    const nextState = current.is_subscribed === 1 ? 0 : 1;
    const delta = nextState === 1 ? 1 : -1;
    await db.runAsync(
      'UPDATE channels SET is_subscribed = ?, subscriber_count = MAX(0, subscriber_count + ?) WHERE id = ?',
      [nextState, delta, channelId]
    );
    return nextState === 1;
  }

  async toggleLikeVideo(videoId: string): Promise<boolean> {
    const db = await this.getDb();
    const existing = await db.getFirstAsync<{ video_id: string }>(
      'SELECT video_id FROM video_likes WHERE video_id = ?',
      [videoId]
    );
    if (existing) {
      await db.runAsync('DELETE FROM video_likes WHERE video_id = ?', [videoId]);
      await db.runAsync(
        'UPDATE videos SET likes_count = MAX(0, likes_count - 1) WHERE id = ?',
        [videoId]
      );
      return false;
    } else {
      await db.runAsync(
        'INSERT INTO video_likes (video_id, liked_at) VALUES (?, ?)',
        [videoId, new Date().toISOString()]
      );
      await db.runAsync('UPDATE videos SET likes_count = likes_count + 1 WHERE id = ?', [
        videoId,
      ]);
      return true;
    }
  }

  async toggleSaveVideo(videoId: string): Promise<boolean> {
    const db = await this.getDb();
    const existing = await db.getFirstAsync<{ video_id: string }>(
      'SELECT video_id FROM saved_videos WHERE video_id = ?',
      [videoId]
    );
    if (existing) {
      await db.runAsync('DELETE FROM saved_videos WHERE video_id = ?', [videoId]);
      return false;
    } else {
      await db.runAsync(
        'INSERT INTO saved_videos (video_id, saved_at) VALUES (?, ?)',
        [videoId, new Date().toISOString()]
      );
      return true;
    }
  }

  async recordWatchHistory(videoId: string): Promise<void> {
    const db = await this.getDb();
    const now = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO watch_history (video_id, watched_at)
       VALUES (?, ?)
       ON CONFLICT(video_id) DO UPDATE SET watched_at = excluded.watched_at`,
      [videoId, now]
    );
    await db.runAsync('UPDATE videos SET views_count = views_count + 1 WHERE id = ?', [
      videoId,
    ]);
  }

  async getWatchHistory(): Promise<WatchHistoryItem[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<VideoRow>(`
      SELECT
        v.id,
        v.youtube_id,
        v.channel_id,
        v.title,
        v.description,
        v.thumbnail_url,
        v.duration,
        v.views_count,
        v.likes_count,
        v.published_at,
        v.category,
        c.name AS channel_name,
        c.handle AS channel_handle,
        c.avatar_color AS channel_avatar_color,
        c.avatar_text AS channel_avatar_text,
        c.subscriber_count AS channel_subscriber_count,
        c.is_verified AS channel_is_verified,
        c.is_subscribed AS channel_is_subscribed,
        CASE WHEN vl.video_id IS NOT NULL THEN 1 ELSE 0 END AS is_liked,
        CASE WHEN sv.video_id IS NOT NULL THEN 1 ELSE 0 END AS is_saved,
        wh.watched_at
      FROM watch_history wh
      INNER JOIN videos v ON wh.video_id = v.id
      INNER JOIN channels c ON v.channel_id = c.id
      LEFT JOIN video_likes vl ON v.id = vl.video_id
      LEFT JOIN saved_videos sv ON v.id = sv.video_id
      ORDER BY wh.watched_at DESC
    `);
    return rows.map((row) => ({
      ...mapVideoRow(row),
      watchedAt: row.watched_at ?? new Date().toISOString(),
    }));
  }

  async clearWatchHistory(): Promise<void> {
    const db = await this.getDb();
    await db.runAsync('DELETE FROM watch_history');
  }

  async getLikedVideos(): Promise<VideoWithChannel[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<VideoRow>(`
      ${VIDEO_SELECT_SQL}
      WHERE vl.video_id IS NOT NULL
      ORDER BY vl.liked_at DESC
    `);
    return rows.map(mapVideoRow);
  }

  async getSavedVideos(): Promise<VideoWithChannel[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<VideoRow>(`
      ${VIDEO_SELECT_SQL}
      WHERE sv.video_id IS NOT NULL
      ORDER BY sv.saved_at DESC
    `);
    return rows.map(mapVideoRow);
  }

  async getComments(videoId: string): Promise<CommentItem[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<CommentRow>(
      'SELECT * FROM comments WHERE video_id = ? ORDER BY created_at DESC',
      [videoId]
    );
    return rows.map((row) => ({
      id: row.id,
      videoId: row.video_id,
      authorName: row.author_name,
      authorColor: row.author_color,
      content: row.content,
      likesCount: row.likes_count,
      createdAt: row.created_at,
    }));
  }

  async addComment(videoId: string, content: string): Promise<CommentItem> {
    const db = await this.getDb();
    const profile = await this.getUserProfile();
    const createdAt = new Date().toISOString();
    const result = await db.runAsync(
      `INSERT INTO comments (video_id, author_name, author_color, content, likes_count, created_at)
       VALUES (?, ?, ?, ?, 0, ?)`,
      [videoId, profile.displayName, profile.avatarColor, content.trim(), createdAt]
    );
    return {
      id: result.lastInsertRowId,
      videoId,
      authorName: profile.displayName,
      authorColor: profile.avatarColor,
      content: content.trim(),
      likesCount: 0,
      createdAt,
    };
  }

  async getSearchHistory(): Promise<SearchHistoryItem[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<SearchHistoryRow>(
      'SELECT id, query, searched_at FROM search_history ORDER BY searched_at DESC LIMIT 12'
    );
    return rows.map((row) => ({
      id: row.id,
      query: row.query,
      searchedAt: row.searched_at,
    }));
  }

  async addSearchHistory(query: string): Promise<void> {
    const trimmed = query.trim();
    if (!trimmed) return;
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO search_history (query, searched_at)
       VALUES (?, ?)
       ON CONFLICT(query) DO UPDATE SET searched_at = excluded.searched_at`,
      [trimmed, new Date().toISOString()]
    );
  }

  async deleteSearchHistoryItem(id: number): Promise<void> {
    const db = await this.getDb();
    await db.runAsync('DELETE FROM search_history WHERE id = ?', [id]);
  }

  async clearSearchHistory(): Promise<void> {
    const db = await this.getDb();
    await db.runAsync('DELETE FROM search_history');
  }

  async getUserProfile(): Promise<UserProfile> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<ProfileRow>('SELECT * FROM user_profile WHERE id = 1');
    if (!row) {
      return SEED_USER_PROFILE;
    }
    return {
      id: row.id,
      displayName: row.display_name,
      handle: row.handle,
      email: row.email,
      bio: row.bio,
      avatarColor: row.avatar_color,
      joinedDate: row.joined_date,
    };
  }

  async updateUserProfile(
    updates: Pick<UserProfile, 'displayName' | 'handle' | 'email' | 'bio'>
  ): Promise<UserProfile> {
    const db = await this.getDb();
    await db.runAsync(
      `UPDATE user_profile
       SET display_name = ?, handle = ?, email = ?, bio = ?
       WHERE id = 1`,
      [
        updates.displayName.trim(),
        updates.handle.trim(),
        updates.email.trim(),
        updates.bio.trim(),
      ]
    );
    return this.getUserProfile();
  }

  async getUserStats(): Promise<UserStats> {
    const db = await this.getDb();
    const [sub, liked, saved, history] = await Promise.all([
      db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM channels WHERE is_subscribed = 1'),
      db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM video_likes'),
      db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM saved_videos'),
      db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM watch_history'),
    ]);
    return {
      subscribedCount: sub?.c ?? 0,
      likedCount: liked?.c ?? 0,
      savedCount: saved?.c ?? 0,
      historyCount: history?.c ?? 0,
    };
  }
}

export const vibeTubeRepository: VibeTubeRepository = new NativeSQLiteRepository();
