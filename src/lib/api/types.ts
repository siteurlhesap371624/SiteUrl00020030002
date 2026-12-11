export interface AuthUser {
  id: number
  email: string
  name: string
  avatarUrl?: string | null
}

export interface LegalState {
  termsVersion: string | null
  termsAcceptedAt: string | null
  termsUpToDate: boolean
  trainingConsent: boolean
  specialConsent: boolean
  current: { terms: string; privacy: string; consent: string; plus?: string }
}

export interface AuthResponse {
  token: string
  user: AuthUser
  isPremium?: boolean
  legal?: LegalState
}

export interface SessionResponse {
  valid: boolean
  isGuest?: boolean
  user?: AuthUser
  isPremium?: boolean
  subscriptionEndDate?: string | null
  token?: string
  legal?: LegalState
}

export interface ChatSummary {
  id: number
  user_id: number
  title: string
  created_at: string
  updated_at: string
  message_count?: number
}

export interface TokenUsage {
  inputTokens: number
  outputTokens: number
  totalTokens: number
  cachedTokens?: number
  reasoningTokens?: number
  contextUsed?: number | null
  contextMax?: number | null
}

export interface AgentSource {
  index: number
  url: string
  title: string
  domain: string
  snippet?: string
}

export interface AgentArtifact {
  path: string
  size: number
  kind?: string
}

export type AgentFileStatus = 'writing' | 'done' | 'error'

export interface AgentFile {
  id: string
  path: string
  content: string
  status: AgentFileStatus
  mode: 'write' | 'append'
  size?: number
  error?: string | null
}

export type AgentStepStatus = 'running' | 'done' | 'error'

export interface AgentStep {
  id: string
  name: string
  label: string
  status: AgentStepStatus
  summary?: string
  durationMs?: number
}

export type WireModelId = 'deepseek' | 'ember' | 'qwen' | 'yedikule'

export interface AttachmentRef {
  id: number
  kind: 'image' | 'document'
  name: string
  mime: string | null
  sizeBytes: number
  expired: boolean
  expiresAt?: string | null
  // Local optimistic preview (data URL) before the server save completes.
  previewUrl?: string
}

export interface QuotaLimits {
  outputTokens: number
  agentRuns: number
  images: number
  documents: number
}

export interface QuotaStatus {
  plan: 'free' | 'plus'
  isPremium: boolean
  windowHours: number
  windowStart: string
  resetsAt: string
  resetInMs: number
  used: QuotaLimits
  limits: QuotaLimits
  remaining: QuotaLimits
  percent: QuotaLimits & { overall: number }
  outputExhausted: boolean
  agentExhausted: boolean
  imagesExhausted: boolean
  documentsExhausted: boolean
}

export interface ChatMessage {
  id?: number
  clientKey?: string
  chat_id?: number
  role: 'user' | 'assistant' | 'system'
  content: string
  created_at?: string
  usage?: TokenUsage | null
  model?: WireModelId
  reasoning?: string
  streaming?: boolean
  sources?: AgentSource[]
  artifacts?: AgentArtifact[]
  files?: AgentFile[]
  steps?: AgentStep[]
  attachments?: AttachmentRef[]
  agentMode?: 'agent' | 'deep_research' | null
  stopReason?: string
  elapsedMs?: number
}

export interface WorkspaceFile {
  path: string
  size: number
  modifiedAt: string
}

export interface WorkspaceListing {
  files: WorkspaceFile[]
  count: number
  bytes: number
  diskBytes?: number
  limits: { maxChatBytes: number; maxChatFiles: number; maxFileBytes: number }
}

export interface SkillInfo {
  name: string
  title: string
  description: string
  whenToUse: string
  command: string
  mode: string
  icon: string
  examples: string[]
}

export interface ChatStats {
  messageCount: number
  isLocked: boolean
  limit: number
  quota?: QuotaStatus | null
}

export interface WireAttachment {
  kind: 'image' | 'document'
  name: string
  mime: string
  dataUrl?: string
  text?: string
}

export interface SendChatPayload {
  chatId: number | 'new' | null
  message: string
  model: WireModelId
  mode: 'fast' | 'thinking'
  attachments?: WireAttachment[]
}

export interface SendChatResponse {
  response: string
  reasoning?: string
  chatId: number
  isNewChat: boolean
  newTitle: string | null
  usage?: TokenUsage | null
  model?: string
}

export interface GuestQuotaStatus {
  limit: number
  used: number
  remaining: number
  windowStart: string
  resetsAt: string
}

export interface GuestChatResponse {
  response: string
  reasoning?: string
  usage?: TokenUsage | null
  guestQuota?: GuestQuotaStatus | null
}

export interface GuestChatPayload {
  message: string
  model: WireModelId
  mode: 'fast' | 'thinking'
  history?: { role: 'user' | 'assistant' | 'system'; content: string }[]
  attachments?: WireAttachment[]
}

export interface PersonalizationResponse {
  systemPrompt: string
  createdAt?: string
  updatedAt?: string
}

export interface SubscriptionResponse {
  isSubscribed: boolean
  plan: 'free' | 'plus'
  productId?: string | null
  endDate: string | null
  autoRenew: boolean
  messageCount: number
  limit: number
  quota?: QuotaStatus | null
}

export interface VerifyGateResponse {
  success: boolean
  gateToken: string
}

export interface EmailCodeResponse {
  success: boolean
  expiresInSeconds: number
  registrationId?: string
}

export interface GoogleAuthUrlResponse {
  url: string
  state: string
}

export type ForumCategory = 'genel' | 'sorun' | 'oneri' | 'duyuru'

export interface ForumAuthor {
  username: string
  verified: boolean
}

export interface ForumMe {
  hasProfile: boolean
  username: string | null
  isBanned: boolean
  banReason: string | null
  acceptedRules: boolean
  isAdmin: boolean
}

export interface ForumPostSummary {
  id: number
  title: string
  excerpt: string
  category: ForumCategory
  imageId: number | null
  isPinned: boolean
  createdAt: string
  updatedAt?: string
  author: ForumAuthor
  likeCount: number
  replyCount: number
  likedByMe: boolean
  isMine: boolean
}

export interface ForumPostDetail {
  id: number
  title: string
  body: string
  category: ForumCategory
  imageId: number | null
  isPinned: boolean
  createdAt: string
  updatedAt?: string
  author: ForumAuthor
  likeCount: number
  replyCount: number
  likedByMe: boolean
  isMine: boolean
}

export interface ForumReply {
  id: number
  body: string
  createdAt: string
  author: ForumAuthor
  likeCount: number
  likedByMe: boolean
  isMine: boolean
}

export interface ForumFeedResponse {
  pinned: ForumPostSummary[]
  posts: ForumPostSummary[]
  nextCursor: number | null
}

export interface ForumPostResponse {
  post: ForumPostDetail
  replies: ForumReply[]
  replyCursor: number | null
  hasMoreReplies: boolean
}

export interface ForumRepliesResponse {
  replies: ForumReply[]
  replyCursor: number | null
  hasMoreReplies: boolean
}

export interface ForumCreatePostResponse {
  post: ForumPostDetail
}

export interface ForumCreateReplyResponse {
  reply: ForumReply
}

export interface ForumLikeResponse {
  liked: boolean
  likeCount: number
}

export interface ForumProfileResponse {
  success: boolean
  username: string
  alreadyExists?: boolean
}

export interface ForumUploadResponse {
  id: number
}
