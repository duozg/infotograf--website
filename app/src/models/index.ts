export interface User {
  id: string;
  username: string;
  displayName?: string;
  email?: string;
  bio?: string;
  avatarUrl?: string;
  website?: string;
  isPrivate: boolean;
  federationEnabled?: boolean;
  createdAt: string;
  postCount: number | string | null;
  followerCount: number | string | null;
  followingCount: number | string | null;
  usernameChangesLeft?: number;
  isFollowing: boolean;
  isBlocked: boolean;
  isMuted: boolean;
}

export interface PostImage {
  url?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  filterName?: string;
}

export interface Post {
  id: string;
  userId: string;
  username?: string;
  displayName?: string;
  avatarUrl?: string;
  imageUrl: string;
  thumbnailUrl?: string;
  imageUrls?: PostImage[];
  filterName?: string;
  caption?: string;
  locationName?: string;
  likeCount: number | string | null;
  commentCount: number | string | null;
  isLiked?: boolean;
  isBookmarked?: boolean;
  audioUrl?: string;
  audioType?: string;
  audioDuration?: number;
  commentsDisabled?: boolean;
  createdAt: string;
  updatedAt?: string;
  // Fediverse fields (present on remote posts in feed)
  remoteDomain?: string;
  remoteActorId?: string;
  isRemotePost?: boolean;
  remotePostId?: string;
  remoteLikeCount?: number;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  parentId?: string;
  body: string;
  createdAt: string;
  likeCount: number | string | null;
  isLiked?: boolean;
  remoteDomain?: string;
  remoteActorId?: string;
}

export interface MessageReaction {
  userId: string;
  emoji: string;
}

export interface ReplyPreview {
  id: string;
  senderId?: string;
  body?: string;
  imageUrl?: string;
  audioUrl?: string;
  audioDuration?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId?: string;
  body?: string;
  imageUrl?: string;
  audioUrl?: string;
  audioDuration?: number;
  replyToId?: string;
  readAt?: string;
  createdAt: string;
  reactions?: MessageReaction[];
  replyTo?: ReplyPreview;
  sendStatus?: 'sending' | 'sent' | 'failed';
}

export interface LastMessage {
  id: string;
  senderId?: string;
  body?: string;
  imageUrl?: string;
  audioUrl?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  isGroup?: boolean;
  name?: string | null;
  members: User[];
  lastMessage?: LastMessage;
  unreadCount?: number;
  updatedAt: string;
}

// An ordinary DM opens one person's profile. A group has its own name and no profile.
export function conversationHeading(conversation: Conversation, myId?: string) {
  const others = conversation.members.filter(member => member.id !== myId);
  if (conversation.isGroup) {
    const title = conversation.name || others.map(member => member.username).join(', ') || 'Group chat';
    return { title, person: undefined };
  }
  const person = others[0] || conversation.members[0];
  return { title: person?.username || 'Chat', person };
}

export interface CoalescedActor {
  actorId?: string;
  actorUsername?: string;
  actorAvatarUrl?: string;
  remoteDomain?: string;
  remoteActorId?: string;
}

export interface AppNotification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'commentReply' | 'commentLike';
  actorId?: string;
  actorUsername?: string;
  actorDisplayName?: string;
  actorAvatarUrl?: string;
  postId?: string;
  postImageUrl?: string;
  postThumbnailUrl?: string;
  commentBody?: string;
  isFollowingActor?: boolean;
  read: boolean;
  createdAt: string;
  coalescedActors?: CoalescedActor[];
  coalescedCount?: number;
  targetUsername?: string;
  remoteDomain?: string;
  remoteActorId?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface HashtagSuggestion {
  name: string;
  postCount: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor: string | null;
}

// ─── Fediverse Models ──────────────────────────────────

export interface FederationStatus {
  federationEnabled: boolean;
  fediverseHandle?: string;
  actorId?: string;
  isPrivate?: boolean;
}

export interface FediverseStats {
  remoteFollowers: number;
  remoteLikes: number;
  remoteBoosts: number;
  connectedInstances: number;
  instances?: ConnectedInstance[];
}

export interface ConnectedInstance {
  domain: string;
  followerCount: number;
}

export interface RemoteActorSummary {
  id: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  domain: string;
  bio?: string;
  isFollowing?: boolean;
  followPending?: boolean;
  isLocal?: boolean;
}

export interface RemoteActorProfile {
  id: string;
  actorUri?: string;
  profileUrl?: string;
  username: string;
  domain: string;
  displayName?: string;
  summary?: string;
  avatarUrl?: string;
  inboxUrl?: string;
  isFollowing?: boolean;
  followPending?: boolean;
  followDeliveryStatus?: string;
  recentComments?: unknown[];
}

export interface DeliverySummary {
  total: number;
  delivered: number;
  pending: number;
  failed: number;
  abandoned?: number;
}

export interface DeliveryLogEntry {
  id: string;
  activityType: string;
  targetDomain: string;
  status: 'pending' | 'delivered' | 'failed';
  attempts: number;
  lastError?: string;
  lastAttemptAt?: string;
  createdAt: string;
}

export interface NotificationPreferences {
  likes: boolean;
  comments: boolean;
  follows: boolean;
  mentions: boolean;
  commentLikes: boolean;
  dmMessages: boolean;
}
