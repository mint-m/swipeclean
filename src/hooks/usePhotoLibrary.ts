import { useState, useEffect, useCallback } from 'react';
import * as MediaLibrary from 'expo-media-library';

export interface PhotoGroup {
  key: string;
  year: string;
  month: string;
  label: string;
  assets: MediaLibrary.Asset[];
  count: number;
  thumbnailUri?: string;
}

const MONTH_NAMES = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];

export type AlbumType = 'recent' | 'screenshots' | 'random' | 'favorites';

export interface PinnedAlbum {
  id: string;
  label: string;
  icon: string;
  type: AlbumType;
}

export const DEFAULT_PINNED_ALBUMS: PinnedAlbum[] = [
  { id: '1', label: '최근 100장', icon: '🕐', type: 'recent' },
  { id: '2', label: '캡쳐', icon: '📸', type: 'screenshots' },
  { id: '3', label: '랜덤 50장', icon: '🎲', type: 'random' },
  { id: '4', label: '즐겨찾기', icon: '⭐', type: 'favorites' },
];

export function usePhotoLibrary() {
  const [permission, requestPermission] = MediaLibrary.usePermissions();
  const [photoGroups, setPhotoGroups] = useState<PhotoGroup[]>([]);
  const [allAssets, setAllAssets] = useState<MediaLibrary.Asset[]>([]);
  const [loading, setLoading] = useState(false);

  const loadPhotos = useCallback(async () => {
    if (!permission?.granted) return;
    setLoading(true);
    try {
      const result = await MediaLibrary.getAssetsAsync({
        mediaType: MediaLibrary.MediaType.photo,
        sortBy: [MediaLibrary.SortBy.creationTime],
        first: 10000,
      });
      setAllAssets(result.assets);

      const groupMap = new Map<string, PhotoGroup>();
      for (const asset of result.assets) {
        const date = new Date(asset.creationTime); // iOS·Android 모두 밀리초
        const year = date.getFullYear().toString();
        const monthIdx = date.getMonth();
        const key = `${year}-${monthIdx}`;
        if (!groupMap.has(key)) {
          groupMap.set(key, { key, year, month: MONTH_NAMES[monthIdx], label: `${year}년 ${MONTH_NAMES[monthIdx]}`, assets: [], count: 0, thumbnailUri: asset.uri });
        }
        const group = groupMap.get(key)!;
        group.assets.push(asset);
        group.count++;
      }

      const sorted = Array.from(groupMap.values()).sort((a, b) => {
        const [ay, am] = a.key.split('-').map(Number);
        const [by, bm] = b.key.split('-').map(Number);
        return by !== ay ? by - ay : bm - am;
      });
      setPhotoGroups(sorted);
    } catch (err) {
      console.error('사진 로드 실패:', err);
    } finally {
      setLoading(false);
    }
  }, [permission?.granted]);

  useEffect(() => { if (permission?.granted) loadPhotos(); }, [permission?.granted, loadPhotos]);

  const getAssetsForAlbum = useCallback((album: PinnedAlbum, favoriteIds: Set<string>): MediaLibrary.Asset[] => {
    switch (album.type) {
      case 'recent': return allAssets.slice(0, 100);
      case 'screenshots': return allAssets.filter((a) => a.filename?.toLowerCase().includes('screenshot'));
      case 'random': return [...allAssets].sort(() => Math.random() - 0.5).slice(0, 50);
      case 'favorites': return allAssets.filter((a) => favoriteIds.has(a.id));
      default: return [];
    }
  }, [allAssets]);

  return { photoGroups, allAssets, loading, permission, requestPermission, reload: loadPhotos, getAssetsForAlbum };
}
