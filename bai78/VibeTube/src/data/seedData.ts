import type { Channel, UserProfile, Video } from '../types/models';

export const SEED_CHANNELS: Channel[] = [
  {
    id: 'pewdiepie',
    youtubeChannelId: 'UC-lHJZR3Gqxm24_Vd_AJ5Yw',
    name: 'PewDiePie',
    handle: '@PewDiePie',
    description:
      'Kênh giải trí, vlog đời sống tại Nhật Bản, công nghệ và game huyền thoại của Felix Kjellberg (PewDiePie).',
    subscriberCount: 110_000_000,
    avatarColor: '#FF0000',
    avatarText: 'PDP',
    bannerColor: '#1A1A1A',
    bannerAccent: '#FF0000',
    isVerified: true,
    isSubscribed: true,
  },
  {
    id: 'lolesports',
    youtubeChannelId: 'UCvqRdlKsE5Q8mf8YXbdIJLw',
    name: 'LoL Esports',
    handle: '@lolesports',
    description:
      'Kênh chính thức của Liên Minh Huyền Thoại Esports toàn cầu — Worlds, MSI, Pro View và những pha xử lý đỉnh cao.',
    subscriberCount: 4_650_000,
    avatarColor: '#0F172A',
    avatarText: 'LOL',
    bannerColor: '#0B132B',
    bannerAccent: '#DC2626',
    isVerified: true,
    isSubscribed: true,
  },
  {
    id: 'mrbeast',
    youtubeChannelId: 'UCX6OQ3DkcsbYNE6H8uQQuVA',
    name: 'MrBeast',
    handle: '@MrBeast',
    description:
      'Những thử thách quy mô khổng lồ, phần thưởng hàng trăm nghìn USD và các dự án thiện nguyện lan tỏa khắp thế giới.',
    subscriberCount: 380_000_000,
    avatarColor: '#E11D48',
    avatarText: 'MB',
    bannerColor: '#991B1B',
    bannerAccent: '#FF0000',
    isVerified: true,
    isSubscribed: true,
  },
];

export const SEED_VIDEOS: Video[] = [
  // ===== MrBeast (5 videos) =====
  {
    id: 'vid_mb_1',
    youtubeId: '0e3GPea1Tyg',
    channelId: 'mrbeast',
    title: '$456,000 Squid Game In Real Life!',
    description:
      'MrBeast tái hiện toàn bộ các trò chơi trong Squid Game ngoài đời thực với 456 người chơi tranh giải thưởng $456,000.',
    thumbnailUrl: 'https://i.ytimg.com/vi/0e3GPea1Tyg/hqdefault.jpg',
    duration: '25:42',
    viewsCount: 685_000_000,
    likesCount: 18_400_000,
    publishedAt: '2021-11-24T21:00:00Z',
    category: 'Giải trí',
  },
  {
    id: 'vid_mb_2',
    youtubeId: 'zxYjTTXc-J8',
    channelId: 'mrbeast',
    title: 'Last To Leave Circle Wins $500,000',
    description:
      '100 người chơi bước vào một vòng tròn khổng lồ — người cuối cùng ở lại sẽ mang về giải thưởng $500,000.',
    thumbnailUrl: 'https://i.ytimg.com/vi/zxYjTTXc-J8/hqdefault.jpg',
    duration: '17:44',
    viewsCount: 472_000_000,
    likesCount: 11_200_000,
    publishedAt: '2021-08-31T20:00:00Z',
    category: 'Thử thách',
  },
  {
    id: 'vid_mb_3',
    youtubeId: 'yhB3BgJyGl8',
    channelId: 'mrbeast',
    title: '7 Days Stranded At Sea',
    description:
      'MrBeast cùng nhóm bạn thử thách sinh tồn suốt 7 ngày lênh đênh giữa đại dương trên một chiếc bè tự chế.',
    thumbnailUrl: 'https://i.ytimg.com/vi/yhB3BgJyGl8/hqdefault.jpg',
    duration: '18:22',
    viewsCount: 315_000_000,
    likesCount: 8_900_000,
    publishedAt: '2023-08-05T16:00:00Z',
    category: 'Thử thách',
  },
  {
    id: 'vid_mb_4',
    youtubeId: 'TJ2ifmkGGus',
    channelId: 'mrbeast',
    title: '1,000 Blind People See For The First Time',
    description:
      'Hành trình tài trợ phẫu thuật đục thủy tinh thể giúp 1.000 người khiếm thị tìm lại ánh sáng lần đầu tiên.',
    thumbnailUrl: 'https://i.ytimg.com/vi/TJ2ifmkGGus/hqdefault.jpg',
    duration: '08:00',
    viewsCount: 196_000_000,
    likesCount: 11_500_000,
    publishedAt: '2023-01-28T21:00:00Z',
    category: 'Cộng đồng',
  },
  {
    id: 'vid_mb_5',
    youtubeId: 'Hwybp38GnZw',
    channelId: 'mrbeast',
    title: "I Built Willy Wonka's Chocolate Factory!",
    description:
      'Xây dựng nhà máy sô-cô-la Willy Wonka phiên bản đời thực đầy bất ngờ với hàng loạt thử thách ngọt ngào.',
    thumbnailUrl: 'https://i.ytimg.com/vi/Hwybp38GnZw/hqdefault.jpg',
    duration: '17:38',
    viewsCount: 356_000_000,
    likesCount: 9_600_000,
    publishedAt: '2022-06-04T20:00:00Z',
    category: 'Giải trí',
  },

  // ===== LoL Esports (5 videos) =====
  {
    id: 'vid_lol_1',
    youtubeId: '5xakY4jLfYQ',
    channelId: 'lolesports',
    title: 'The GREATEST ESCAPES in LoL Esports HISTORY ft. Myth',
    description:
      'Tổng hợp những pha thoát hiểm không tưởng và xử lý đỉnh cao nhất lịch sử giải đấu Liên Minh Huyền Thoại chuyên nghiệp.',
    thumbnailUrl: 'https://i.ytimg.com/vi/5xakY4jLfYQ/hqdefault.jpg',
    duration: '12:18',
    viewsCount: 1_250_000,
    likesCount: 64_000,
    publishedAt: '2026-11-27T13:00:35Z',
    category: 'Esports',
  },
  {
    id: 'vid_lol_2',
    youtubeId: 'wV-yv7iARzU',
    channelId: 'lolesports',
    title: 'YOUR MOMENT | Worlds 2026 Fan Recap',
    description:
      'Nhìn lại những khoảnh khắc bùng nổ cảm xúc của người hâm mộ và các tuyển thủ tại Chung Kết Thế Giới Worlds 2026.',
    thumbnailUrl: 'https://i.ytimg.com/vi/wV-yv7iARzU/hqdefault.jpg',
    duration: '06:45',
    viewsCount: 980_000,
    likesCount: 52_000,
    publishedAt: '2026-11-23T23:00:12Z',
    category: 'Esports',
  },
  {
    id: 'vid_lol_3',
    youtubeId: 'a0I3TkhThjI',
    channelId: 'lolesports',
    title: "Ruler's GAME 2 Ezreal Pro View | Worlds 2026 Final",
    description:
      'Góc nhìn Pro View trọn vẹn màn trình diễn Ezreal đẳng cấp của Ruler trong Ván 2 trận Chung Kết Worlds 2026.',
    thumbnailUrl: 'https://i.ytimg.com/vi/a0I3TkhThjI/hqdefault.jpg',
    duration: '34:12',
    viewsCount: 740_000,
    likesCount: 38_000,
    publishedAt: '2026-11-21T13:00:28Z',
    category: 'Esports',
  },
  {
    id: 'vid_lol_4',
    youtubeId: 'MiUAC8ukAFQ',
    channelId: 'lolesports',
    title: 'Moments & Memories | Worlds 2026',
    description:
      'Những ký ức khó quên, các pha giao tranh nghẹt thở và câu chuyện hậu trường tại giải vô địch thế giới Worlds 2026.',
    thumbnailUrl: 'https://i.ytimg.com/vi/MiUAC8ukAFQ/hqdefault.jpg',
    duration: '09:54',
    viewsCount: 1_520_000,
    likesCount: 89_000,
    publishedAt: '2026-11-20T23:00:30Z',
    category: 'Esports',
  },
  {
    id: 'vid_lol_5',
    youtubeId: 'L_oDPCWbp2c',
    channelId: 'lolesports',
    title: "ON's Full GAME 3 Pro View - Worlds 2026 Final",
    description:
      'Theo dõi trực tiếp góc nhìn Pro View của hỗ trợ ON xuyên suốt Ván 3 căng thẳng tại trận Chung Kết Worlds 2026.',
    thumbnailUrl: 'https://i.ytimg.com/vi/L_oDPCWbp2c/hqdefault.jpg',
    duration: '31:20',
    viewsCount: 610_000,
    likesCount: 29_500,
    publishedAt: '2026-11-20T14:48:40Z',
    category: 'Esports',
  },

  // ===== PewDiePie (5 videos) =====
  {
    id: 'vid_pdp_1',
    youtubeId: '1BWgpPdk75I',
    channelId: 'pewdiepie',
    title: 'So I got access to human brain cells...',
    description:
      'PewDiePie khám phá công nghệ sinh học kết hợp máy tính đầy bất ngờ và chia sẻ trải nghiệm trực tiếp vô cùng thú vị.',
    thumbnailUrl: 'https://i.ytimg.com/vi/1BWgpPdk75I/hqdefault.jpg',
    duration: '19:46',
    viewsCount: 2_850_000,
    likesCount: 210_000,
    publishedAt: '2026-11-26T12:46:04Z',
    category: 'Vlog',
  },
  {
    id: 'vid_pdp_2',
    youtubeId: 'I7IaqRJMi9w',
    channelId: 'pewdiepie',
    title: 'I Failed',
    description:
      'Câu chuyện hài hước nhưng chân thật của PewDiePie về một thử thách cá nhân và những bài học rút ra sau thất bại.',
    thumbnailUrl: 'https://i.ytimg.com/vi/I7IaqRJMi9w/hqdefault.jpg',
    duration: '15:32',
    viewsCount: 3_420_000,
    likesCount: 245_000,
    publishedAt: '2026-11-07T13:45:09Z',
    category: 'Vlog',
  },
  {
    id: 'vid_pdp_3',
    youtubeId: 'U6I5PkZjWZU',
    channelId: 'pewdiepie',
    title: 'I Google Myself..',
    description:
      'PewDiePie tự tìm kiếm tên mình trên mạng và phản ứng cực hài hước trước những kết quả thú vị từ cộng đồng.',
    thumbnailUrl: 'https://i.ytimg.com/vi/U6I5PkZjWZU/hqdefault.jpg',
    duration: '14:15',
    viewsCount: 4_120_000,
    likesCount: 310_000,
    publishedAt: '2026-10-23T08:30:30Z',
    category: 'Giải trí',
  },
  {
    id: 'vid_pdp_4',
    youtubeId: 'By_Cn5ixYLg',
    channelId: 'pewdiepie',
    title: "YouTube Rewind 2018, but it's actually good",
    description:
      'Phiên bản YouTube Rewind do chính PewDiePie và cộng đồng sáng tạo thực hiện, trở thành một trong những video được yêu thích nhất.',
    thumbnailUrl: 'https://i.ytimg.com/vi/By_Cn5ixYLg/hqdefault.jpg',
    duration: '04:05',
    viewsCount: 84_500_000,
    likesCount: 9_800_000,
    publishedAt: '2018-12-27T18:00:00Z',
    category: 'Giải trí',
  },
  {
    id: 'vid_pdp_5',
    youtubeId: 'gRyPjRrjS34',
    channelId: 'pewdiepie',
    title: 'A Funny Montage',
    description:
      'Tuyển tập những khoảnh khắc chơi game hài hước kinh điển làm nên thương hiệu của PewDiePie.',
    thumbnailUrl: 'https://i.ytimg.com/vi/gRyPjRrjS34/hqdefault.jpg',
    duration: '05:31',
    viewsCount: 94_200_000,
    likesCount: 2_650_000,
    publishedAt: '2013-06-04T19:00:00Z',
    category: 'Gaming',
  },
];

export const SEED_USER_PROFILE: UserProfile = {
  id: 1,
  displayName: 'Nguyễn Minh Anh',
  handle: '@minhanh.vibe',
  email: 'minhanh@vibetube.app',
  bio: 'Đam mê công nghệ, Esports và các thử thách giải trí sáng tạo trên VibeTube.',
  avatarColor: '#FF0000',
  joinedDate: 'Tháng 11, 2026',
};

export interface SeedComment {
  videoId: string;
  authorName: string;
  authorColor: string;
  content: string;
  likesCount: number;
  createdAt: string;
}

export const SEED_COMMENTS: SeedComment[] = [
  {
    videoId: 'vid_mb_1',
    authorName: 'Trần Quốc Bảo',
    authorColor: '#EF4444',
    content: 'Đầu tư bối cảnh quá khủng, xem đi xem lại vẫn thấy cuốn như phim!',
    likesCount: 428,
    createdAt: '2026-11-20T09:30:00Z',
  },
  {
    videoId: 'vid_mb_1',
    authorName: 'Lê Thảo Vy',
    authorColor: '#F97316',
    content: 'Trò tách kẹo với cầu kính xem hồi hộp thực sự luôn.',
    likesCount: 152,
    createdAt: '2026-11-22T14:15:00Z',
  },
  {
    videoId: 'vid_lol_1',
    authorName: 'Hoàng Nam',
    authorColor: '#1D4ED8',
    content: 'Mấy pha xử lý giữ mạng 1 chấm máu đúng đẳng cấp Worlds!',
    likesCount: 315,
    createdAt: '2026-11-27T15:00:00Z',
  },
  {
    videoId: 'vid_pdp_1',
    authorName: 'Đức Khải',
    authorColor: '#DC2626',
    content: 'PewDiePie càng ngày làm nội dung càng thú vị và gần gũi.',
    likesCount: 204,
    createdAt: '2026-11-26T16:20:00Z',
  },
];
