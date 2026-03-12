import { create } from "zustand";

export type EmailFolder = "inbox" | "sent" | "drafts" | "archived" | "trash" | "starred";

export interface SerializedThread {
  id: number;
  accountId: number;
  subject: string;
  lastMessageAt: string;
  messageCount: number;
  snippet: string | null;
  isArchived: boolean;
  isStarred: boolean;
  isTrashed: boolean;
  createdAt: string;
  updatedAt: string;
  unreadCount: number;
  latestFromAddress: string;
  latestFromName: string | null;
}

export interface FolderCounts {
  inbox: { total: number; unread: number };
  sent: { total: number; unread: number };
  drafts: { total: number; unread: number };
  archived: { total: number; unread: number };
  trash: { total: number; unread: number };
  starred: { total: number; unread: number };
}

export interface ComposeState {
  mode: "new" | "reply" | "replyAll" | "forward";
  replyToId?: number;
  draftId?: number;
}

interface EmailState {
  // View state
  currentFolder: EmailFolder;
  threads: SerializedThread[];
  totalPages: number;
  currentPage: number;
  selectedThreadId: number | null;
  checkedThreadIds: Set<number>;
  searchQuery: string;
  folderCounts: FolderCounts;

  // Compose state
  composeState: ComposeState | null;

  // Loading states
  isLoading: boolean;
  isSending: boolean;

  // Actions
  setFolder: (folder: EmailFolder) => void;
  setThreads: (threads: SerializedThread[], totalPages: number, page: number) => void;
  selectThread: (id: number | null) => void;
  toggleCheck: (id: number) => void;
  checkAll: () => void;
  uncheckAll: () => void;
  setSearchQuery: (query: string) => void;
  openCompose: (state: ComposeState) => void;
  closeCompose: () => void;
  updateFolderCounts: (counts: FolderCounts) => void;
  markThreadRead: (threadId: number) => void;
  removeThread: (threadId: number) => void;
  toggleThreadStar: (threadId: number) => void;
  setLoading: (loading: boolean) => void;
  setSending: (sending: boolean) => void;
  setPage: (page: number) => void;
}

const defaultFolderCounts: FolderCounts = {
  inbox: { total: 0, unread: 0 },
  sent: { total: 0, unread: 0 },
  drafts: { total: 0, unread: 0 },
  archived: { total: 0, unread: 0 },
  trash: { total: 0, unread: 0 },
  starred: { total: 0, unread: 0 },
};

export const useEmailStore = create<EmailState>((set) => ({
  currentFolder: "inbox",
  threads: [],
  totalPages: 1,
  currentPage: 1,
  selectedThreadId: null,
  checkedThreadIds: new Set(),
  searchQuery: "",
  folderCounts: defaultFolderCounts,
  composeState: null,
  isLoading: false,
  isSending: false,

  setFolder: (folder) =>
    set({
      currentFolder: folder,
      selectedThreadId: null,
      checkedThreadIds: new Set(),
      currentPage: 1,
    }),

  setThreads: (threads, totalPages, page) =>
    set({ threads, totalPages, currentPage: page, isLoading: false }),

  selectThread: (id) => set({ selectedThreadId: id }),

  toggleCheck: (id) =>
    set((state) => {
      const next = new Set(state.checkedThreadIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { checkedThreadIds: next };
    }),

  checkAll: () =>
    set((state) => ({
      checkedThreadIds: new Set(state.threads.map((t) => t.id)),
    })),

  uncheckAll: () => set({ checkedThreadIds: new Set() }),

  setSearchQuery: (query) =>
    set({ searchQuery: query, currentPage: 1 }),

  openCompose: (composeState) => set({ composeState }),

  closeCompose: () => set({ composeState: null }),

  updateFolderCounts: (counts) => set({ folderCounts: counts }),

  markThreadRead: (threadId) =>
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === threadId ? { ...t, unreadCount: 0 } : t
      ),
    })),

  removeThread: (threadId) =>
    set((state) => ({
      threads: state.threads.filter((t) => t.id !== threadId),
      selectedThreadId:
        state.selectedThreadId === threadId ? null : state.selectedThreadId,
    })),

  toggleThreadStar: (threadId) =>
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === threadId ? { ...t, isStarred: !t.isStarred } : t
      ),
    })),

  setLoading: (loading) => set({ isLoading: loading }),

  setSending: (sending) => set({ isSending: sending }),

  setPage: (page) => set({ currentPage: page }),
}));

export type { EmailState };
