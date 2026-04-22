import { create } from 'zustand';
import * as MediaLibrary from 'expo-media-library';

export interface TrashedAsset {
  asset: MediaLibrary.Asset;
  trashedAt: number;
}

interface PhotoStore {
  trashedAssets: TrashedAsset[];
  addToTrash: (asset: MediaLibrary.Asset) => void;
  restoreFromTrash: (assetId: string) => void;
  removeFromTrash: (assetId: string) => void;
  clearTrash: () => void;
  favoriteIds: Set<string>;
  toggleFavorite: (assetId: string) => void;
  isFavorite: (assetId: string) => boolean;
  sessionKeptCount: number;
  sessionTrashedCount: number;
  incrementKept: () => void;
  incrementTrashed: () => void;
  resetSession: () => void;
}

export const usePhotoStore = create<PhotoStore>((set, get) => ({
  trashedAssets: [],
  addToTrash: (asset) => set((s) => ({ trashedAssets: [{ asset, trashedAt: Date.now() }, ...s.trashedAssets] })),
  restoreFromTrash: (assetId) => set((s) => ({ trashedAssets: s.trashedAssets.filter((t) => t.asset.id !== assetId) })),
  removeFromTrash: (assetId) => set((s) => ({ trashedAssets: s.trashedAssets.filter((t) => t.asset.id !== assetId) })),
  clearTrash: () => set({ trashedAssets: [] }),
  favoriteIds: new Set<string>(),
  toggleFavorite: (assetId) => set((s) => {
    const next = new Set(s.favoriteIds);
    if (next.has(assetId)) next.delete(assetId); else next.add(assetId);
    return { favoriteIds: next };
  }),
  isFavorite: (assetId) => get().favoriteIds.has(assetId),
  sessionKeptCount: 0,
  sessionTrashedCount: 0,
  incrementKept: () => set((s) => ({ sessionKeptCount: s.sessionKeptCount + 1 })),
  incrementTrashed: () => set((s) => ({ sessionTrashedCount: s.sessionTrashedCount + 1 })),
  resetSession: () => set({ sessionKeptCount: 0, sessionTrashedCount: 0 }),
}));
