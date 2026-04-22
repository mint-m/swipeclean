import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePhotoLibrary, PinnedAlbum, DEFAULT_PINNED_ALBUMS, PhotoGroup } from '../../src/hooks/usePhotoLibrary';
import { usePhotoStore } from '../../src/store/photoStore';

type SortOrder = 'newest' | 'oldest';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { photoGroups, loading, permission, requestPermission, getAssetsForAlbum } = usePhotoLibrary();
  const { favoriteIds, trashedAssets } = usePhotoStore();

  const [editMode, setEditMode] = useState(false);
  const [pinnedAlbums, setPinnedAlbums] = useState<PinnedAlbum[]>(DEFAULT_PINNED_ALBUMS);
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [expandedYears, setExpandedYears] = useState<Record<string, boolean>>({});

  if (!permission?.granted) {
    return (
      <View style={[styles.permissionContainer, { paddingTop: insets.top }]}>
        <Ionicons name="images-outline" size={64} color="#636366" />
        <Text style={styles.permissionTitle}>사진 접근 권한 필요</Text>
        <Text style={styles.permissionDesc}>
          사진을 정리하려면 포토 라이브러리 접근 권한이 필요합니다.
        </Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
          <Text style={styles.permissionBtnText}>권한 허용하기</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const sortedGroups = [...photoGroups].sort((a, b) => {
    const [ay, am] = a.key.split('-').map(Number);
    const [by, bm] = b.key.split('-').map(Number);
    if (sortOrder === 'newest') return by !== ay ? by - ay : bm - am;
    else return ay !== by ? ay - by : am - bm;
  });

  const yearGroups: Record<string, PhotoGroup[]> = {};
  for (const g of sortedGroups) {
    if (!yearGroups[g.year]) yearGroups[g.year] = [];
    yearGroups[g.year].push(g);
  }
  const years = Object.keys(yearGroups).sort((a, b) =>
    sortOrder === 'newest' ? Number(b) - Number(a) : Number(a) - Number(b)
  );

  const toggleYear = (year: string) => {
    setExpandedYears((prev) => ({ ...prev, [year]: !prev[year] }));
  };

  const isYearExpanded = (year: string) =>
    expandedYears[year] === undefined ? true : expandedYears[year];

  const removePin = (id: string) => {
    if (pinnedAlbums.length <= 1) {
      Alert.alert('앨범을 최소 1개 이상 유지해야 합니다.');
      return;
    }
    setPinnedAlbums((prev) => prev.filter((a) => a.id !== id));
  };

  const openAlbum = (assets: any[], label: string) => {
    if (assets.length === 0) {
      Alert.alert('사진 없음', `${label}에 정리할 사진이 없습니다.`);
      return;
    }
    router.push({
      pathname: '/swipe',
      params: { assetIds: JSON.stringify(assets.map((a) => a.id)), label },
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.appTitle}>SwipeClean</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.sortBtn}
            onPress={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
          >
            <Ionicons name={sortOrder === 'newest' ? 'arrow-down' : 'arrow-up'} size={12} color="#fff" />
            <Text style={styles.sortBtnText}>{sortOrder === 'newest' ? '최신순' : '오래된순'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>즐겨찾는 앨범</Text>
          <TouchableOpacity onPress={() => setEditMode(!editMode)}>
            <Text style={[styles.editBtn, editMode && styles.editBtnActive]}>
              {editMode ? '완료' : '편집'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.pinnedGrid}>
          {pinnedAlbums.map((album) => (
            <Pressable
              key={album.id}
              style={({ pressed }) => [styles.pinnedCard, pressed && !editMode && styles.cardPressed]}
              onPress={() => !editMode && openAlbum(getAssetsForAlbum(album, favoriteIds), album.label)}
            >
              {editMode && (
                <TouchableOpacity style={styles.removeBtn} onPress={() => removePin(album.id)}>
                  <Ionicons name="remove" size={14} color="#fff" />
                </TouchableOpacity>
              )}
              <Text style={styles.pinnedIcon}>{album.icon}</Text>
              <Text style={styles.pinnedLabel}>{album.label}</Text>
            </Pressable>
          ))}
          {editMode && pinnedAlbums.length < 4 && (
            <TouchableOpacity style={styles.addCard}>
              <Ionicons name="add" size={28} color="#3a3a3c" />
              <Text style={styles.addCardLabel}>추가</Text>
            </TouchableOpacity>
          )}
        </View>

        {trashedAssets.length > 0 && (
          <TouchableOpacity style={styles.trashBanner} onPress={() => router.push('/(tabs)/trash')}>
            <Ionicons name="trash-outline" size={18} color="#ff3b30" />
            <Text style={styles.trashBannerText}>휴지통에 {trashedAssets.length}장이 있습니다</Text>
            <Ionicons name="chevron-forward" size={16} color="#636366" />
          </TouchableOpacity>
        )}

        <View style={styles.divider} />
        <Text style={styles.sectionLabel}>전체 사진</Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0a84ff" />
            <Text style={styles.loadingText}>사진 불러오는 중...</Text>
          </View>
        ) : (
          years.map((year) => (
            <View key={year} style={styles.yearSection}>
              <TouchableOpacity style={styles.yearHeader} onPress={() => toggleYear(year)}>
                <Text style={styles.yearText}>{year}</Text>
                <Ionicons
                  name={isYearExpanded(year) ? 'chevron-down' : 'chevron-forward'}
                  size={18}
                  color="#636366"
                />
              </TouchableOpacity>
              {isYearExpanded(year) &&
                yearGroups[year].map((group) => (
                  <TouchableOpacity
                    key={group.key}
                    style={styles.monthRow}
                    onPress={() => openAlbum(group.assets, group.label)}
                    activeOpacity={0.7}
                  >
                    {group.thumbnailUri ? (
                      <Image source={{ uri: group.thumbnailUri }} style={styles.monthThumb} />
                    ) : (
                      <View style={[styles.monthThumb, styles.monthThumbPlaceholder]} />
                    )}
                    <View style={styles.monthInfo}>
                      <Text style={styles.monthLabel}>{group.label}</Text>
                      <Text style={styles.monthCount}>{group.count}장</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#3a3a3c" />
                  </TouchableOpacity>
                ))}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  permissionContainer: {
    flex: 1, backgroundColor: '#000', alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: 40, gap: 16,
  },
  permissionTitle: { color: '#fff', fontSize: 22, fontWeight: '700', textAlign: 'center' },
  permissionDesc: { color: '#8e8e93', fontSize: 15, textAlign: 'center', lineHeight: 22 },
  permissionBtn: { backgroundColor: '#0a84ff', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14, marginTop: 8 },
  permissionBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  appTitle: { color: '#fff', fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#2c2c2e', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  sortBtnText: { color: '#fff', fontSize: 12, fontWeight: '500' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 4 },
  sectionLabel: { color: '#8e8e93', fontSize: 13, fontWeight: '600', letterSpacing: 0.3, textTransform: 'uppercase' },
  editBtn: { color: '#0a84ff', fontSize: 14, fontWeight: '500' },
  editBtnActive: { color: '#ff9f0a' },
  pinnedGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  pinnedCard: { width: '47.5%', backgroundColor: '#1c1c1e', borderRadius: 16, padding: 16, minHeight: 90, justifyContent: 'flex-end', borderWidth: StyleSheet.hairlineWidth, borderColor: '#2c2c2e', position: 'relative' },
  cardPressed: { opacity: 0.7 },
  removeBtn: { position: 'absolute', top: -7, left: -7, backgroundColor: '#ff3b30', borderRadius: 12, width: 22, height: 22, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  pinnedIcon: { fontSize: 24, marginBottom: 8 },
  pinnedLabel: { color: '#fff', fontSize: 14, fontWeight: '600' },
  addCard: { width: '47.5%', backgroundColor: '#1c1c1e', borderRadius: 16, padding: 16, minHeight: 90, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#3a3a3c', borderStyle: 'dashed', gap: 4 },
  addCardLabel: { color: '#636366', fontSize: 12 },
  trashBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#1c1c1e', borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: '#2c2c2e' },
  trashBannerText: { flex: 1, color: '#fff', fontSize: 14, fontWeight: '500' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: '#2c2c2e', marginVertical: 16 },
  loadingContainer: { paddingVertical: 60, alignItems: 'center', gap: 12 },
  loadingText: { color: '#636366', fontSize: 14 },
  yearSection: { marginBottom: 8 },
  yearHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  yearText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  monthRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#1c1c1e', borderRadius: 14, padding: 10, marginBottom: 4 },
  monthThumb: { width: 52, height: 52, borderRadius: 10, backgroundColor: '#2c2c2e' },
  monthThumbPlaceholder: { backgroundColor: '#2c2c2e' },
  monthInfo: { flex: 1, gap: 3 },
  monthLabel: { color: '#fff', fontSize: 15, fontWeight: '600' },
  monthCount: { color: '#636366', fontSize: 13 },
});
