import { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image,
  TouchableOpacity, Alert, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as MediaLibrary from 'expo-media-library';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { usePhotoStore, TrashedAsset } from '../../src/store/photoStore';
import { formatFileSize, estimateTotalSize } from '../../src/utils/fileSize';

const SCREEN_W = Dimensions.get('window').width;
const THUMB_SIZE = (SCREEN_W - 40 - 8) / 3;

export default function TrashScreen() {
  const insets = useSafeAreaInsets();
  const { trashedAssets, restoreFromTrash, removeFromTrash, clearTrash } = usePhotoStore();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [selectMode, setSelectMode] = useState(false);

  const totalSize = formatFileSize(estimateTotalSize(trashedAssets.map((t) => t.asset)));

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const exitSelectMode = () => { setSelectMode(false); setSelected(new Set()); };

  const handleRestoreSelected = () => {
    selected.forEach((id) => restoreFromTrash(id));
    exitSelectMode();
  };

  // 사용자가 시스템 확인 창에서 거절해도 deleteAssetsAsync는 reject한다.
  const deleteFromLibrary = async (ids: string[]) => {
    const deleted = await MediaLibrary.deleteAssetsAsync(ids).catch(() => false);
    if (!deleted) Alert.alert('삭제되지 않음', '사진이 휴지통에 그대로 남아 있습니다.');
    return deleted;
  };

  const handleDeleteSelected = () => {
    Alert.alert('영구 삭제', `선택한 ${selected.size}장을 완전히 삭제할까요? 복구할 수 없습니다.`, [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제', style: 'destructive',
        onPress: async () => {
          const ids = Array.from(selected);
          if (!(await deleteFromLibrary(ids))) return;
          ids.forEach((id) => removeFromTrash(id));
          exitSelectMode();
        },
      },
    ]);
  };

  const handleClearAll = () => {
    Alert.alert('전체 영구 삭제', `휴지통의 ${trashedAssets.length}장을 모두 삭제할까요?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '전체 삭제', style: 'destructive',
        onPress: async () => {
          if (!(await deleteFromLibrary(trashedAssets.map((t) => t.asset.id)))) return;
          clearTrash();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  const handleRestoreAll = () => {
    Alert.alert('전체 복구', `${trashedAssets.length}장을 모두 복구할까요?`, [
      { text: '취소', style: 'cancel' },
      { text: '복구', onPress: () => clearTrash() },
    ]);
  };

  const renderItem = ({ item }: { item: TrashedAsset }) => {
    const isSelected = selected.has(item.asset.id);
    return (
      <TouchableOpacity
        style={[styles.thumb, isSelected && styles.thumbSelected]}
        onPress={() => selectMode && toggleSelect(item.asset.id)}
        onLongPress={() => { if (!selectMode) { setSelectMode(true); toggleSelect(item.asset.id); } }}
        activeOpacity={0.85}
      >
        <Image source={{ uri: item.asset.uri }} style={styles.thumbImg} />
        {selectMode && (
          <View style={[styles.checkCircle, isSelected && styles.checkCircleActive]}>
            {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        {selectMode ? (
          <>
            <TouchableOpacity onPress={exitSelectMode}><Text style={styles.cancelText}>취소</Text></TouchableOpacity>
            <Text style={styles.title}>{selected.size}장 선택됨</Text>
            <TouchableOpacity onPress={() => {
              if (selected.size === trashedAssets.length) setSelected(new Set());
              else setSelected(new Set(trashedAssets.map(t => t.asset.id)));
            }}>
              <Text style={styles.headerBtn}>{selected.size === trashedAssets.length ? '전체 해제' : '전체 선택'}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.title}>휴지통</Text>
            {trashedAssets.length > 0 && (
              <TouchableOpacity onPress={() => setSelectMode(true)}>
                <Text style={styles.headerBtn}>선택</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>

      {trashedAssets.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="trash-outline" size={64} color="#3a3a3c" />
          <Text style={styles.emptyText}>휴지통이 비어 있습니다</Text>
        </View>
      ) : (
        <>
          {!selectMode && (
            <View style={styles.summaryBanner}>
              <Text style={styles.summaryText}>{trashedAssets.length}장 · 예상 {totalSize}</Text>
              <View style={styles.summaryActions}>
                <TouchableOpacity onPress={handleRestoreAll}><Text style={styles.restoreAllText}>전체 복구</Text></TouchableOpacity>
                <TouchableOpacity onPress={handleClearAll}><Text style={styles.deleteAllText}>전체 삭제</Text></TouchableOpacity>
              </View>
            </View>
          )}
          <FlatList
            data={trashedAssets}
            keyExtractor={(item) => item.asset.id}
            numColumns={3}
            renderItem={renderItem}
            contentContainerStyle={styles.grid}
            columnWrapperStyle={styles.row}
            showsVerticalScrollIndicator={false}
          />
          {selectMode && selected.size > 0 && (
            <View style={[styles.actionBar, { paddingBottom: insets.bottom + 8 }]}>
              <TouchableOpacity style={styles.actionBtnRestore} onPress={handleRestoreSelected}>
                <Ionicons name="arrow-undo" size={18} color="#34c759" />
                <Text style={styles.actionTextRestore}>복구</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtnDelete} onPress={handleDeleteSelected}>
                <Ionicons name="trash" size={18} color="#ff3b30" />
                <Text style={styles.actionTextDelete}>영구 삭제</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerBtn: { color: '#0a84ff', fontSize: 15, fontWeight: '500' },
  cancelText: { color: '#0a84ff', fontSize: 15 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  emptyText: { color: '#636366', fontSize: 16 },
  summaryBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: '#1c1c1e', marginHorizontal: 20, borderRadius: 12, marginBottom: 12 },
  summaryText: { color: '#8e8e93', fontSize: 13 },
  summaryActions: { flexDirection: 'row', gap: 12 },
  restoreAllText: { color: '#34c759', fontSize: 13, fontWeight: '600' },
  deleteAllText: { color: '#ff3b30', fontSize: 13, fontWeight: '600' },
  grid: { paddingHorizontal: 20, paddingBottom: 100 },
  row: { gap: 4, marginBottom: 4 },
  thumb: { width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: 8, overflow: 'hidden', backgroundColor: '#1c1c1e', position: 'relative' },
  thumbSelected: { opacity: 0.6 },
  thumbImg: { width: '100%', height: '100%' },
  checkCircle: { position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#fff', backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center', justifyContent: 'center' },
  checkCircleActive: { backgroundColor: '#0a84ff', borderColor: '#0a84ff' },
  actionBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: 'rgba(18,18,18,0.97)', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#2c2c2e', paddingTop: 12, paddingHorizontal: 20, gap: 12 },
  actionBtnRestore: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#1c1c1e', paddingVertical: 14, borderRadius: 14 },
  actionTextRestore: { color: '#34c759', fontSize: 15, fontWeight: '600' },
  actionBtnDelete: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#1c1c1e', paddingVertical: 14, borderRadius: 14 },
  actionTextDelete: { color: '#ff3b30', fontSize: 15, fontWeight: '600' },
});
