import { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Image, TouchableOpacity, StatusBar } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring,
  runOnJS, interpolate, Extrapolation,
} from 'react-native-reanimated';
import * as MediaLibrary from 'expo-media-library';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { usePhotoStore } from '../src/store/photoStore';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = SCREEN_W - 40;
const SWIPE_THRESHOLD = 80;

export default function SwipeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ assetIds: string; label: string }>();
  const { addToTrash, toggleFavorite, isFavorite, incrementKept, incrementTrashed, resetSession } = usePhotoStore();

  const [assets, setAssets] = useState<MediaLibrary.Asset[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    resetSession();
    loadAssets();
  }, []);

  const loadAssets = async () => {
    try {
      const ids: string[] = JSON.parse(params.assetIds ?? '[]');
      if (ids.length === 0) { router.back(); return; }
      const loaded: MediaLibrary.Asset[] = [];
      for (const id of ids) {
        const info = await MediaLibrary.getAssetInfoAsync(id);
        if (info) loaded.push(info);
      }
      setAssets(loaded);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const current = assets[index];

  const goNext = useCallback(() => {
    translateX.value = 0; translateY.value = 0;
    if (index < assets.length - 1) setIndex((i) => i + 1);
    else { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); router.replace('/done'); }
  }, [index, assets.length]);

  const goPrev = useCallback(() => {
    translateX.value = 0; translateY.value = 0;
    if (index > 0) setIndex((i) => i - 1);
  }, [index]);

  const handleTrash = useCallback(() => {
    if (!current) return;
    addToTrash(current); incrementTrashed(); goNext();
  }, [current, goNext]);

  const handleKeep = useCallback(() => { incrementKept(); goNext(); }, [goNext]);
  const handleFavorite = useCallback(() => { if (current) toggleFavorite(current.id); }, [current]);

  const pan = Gesture.Pan()
    .onUpdate((e) => { translateX.value = e.translationX; translateY.value = e.translationY; })
    .onEnd((e) => {
      const absX = Math.abs(e.translationX);
      const absY = Math.abs(e.translationY);
      if (absY > absX && absY > SWIPE_THRESHOLD) {
        if (e.translationY < 0) runOnJS(handleTrash)();
        else runOnJS(handleKeep)();
      } else if (absX > absY && absX > SWIPE_THRESHOLD) {
        if (e.translationX > 0) runOnJS(goNext)();
        else runOnJS(goPrev)();
      } else {
        translateX.value = withSpring(0, { damping: 20 });
        translateY.value = withSpring(0, { damping: 20 });
      }
    });

  const doubleTap = Gesture.Tap().numberOfTaps(2).onEnd(() => runOnJS(handleFavorite)());
  const gesture = Gesture.Simultaneous(pan, doubleTap);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${interpolate(translateX.value, [-SCREEN_W / 2, 0, SCREEN_W / 2], [-12, 0, 12], Extrapolation.CLAMP)}deg` },
    ],
  }));

  const trashOverlay = useAnimatedStyle(() => ({ opacity: interpolate(translateY.value, [-SWIPE_THRESHOLD, -20], [1, 0], Extrapolation.CLAMP) }));
  const keepOverlay = useAnimatedStyle(() => ({ opacity: interpolate(translateY.value, [20, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP) }));
  const leftOverlay = useAnimatedStyle(() => ({ opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, -20], [1, 0], Extrapolation.CLAMP) }));
  const rightOverlay = useAnimatedStyle(() => ({ opacity: interpolate(translateX.value, [20, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP) }));

  if (loading) return <View style={styles.center}><Text style={styles.loadingText}>사진 불러오는 중...</Text></View>;
  if (!current) return (
    <View style={styles.center}>
      <Text style={styles.emptyText}>사진이 없습니다</Text>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}><Text style={styles.backBtnText}>돌아가기</Text></TouchableOpacity>
    </View>
  );

  const progress = (index + 1) / assets.length;
  const isFav = isFavorite(current.id);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-down" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.albumLabel}>{params.label}</Text>
          <Text style={styles.progressLabel}>{index + 1} / {assets.length}</Text>
        </View>
        <View style={styles.favIndicator}>
          {isFav && <Ionicons name="star" size={20} color="#ffd60a" />}
        </View>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.cardContainer}>
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.card, cardStyle]}>
            <Image source={{ uri: current.uri }} style={styles.photo} resizeMode="cover" />
            <Animated.View style={[styles.overlay, styles.overlayTrash, trashOverlay]}>
              <Ionicons name="trash" size={48} color="#ff3b30" /><Text style={[styles.overlayText, { color: '#ff3b30' }]}>삭제</Text>
            </Animated.View>
            <Animated.View style={[styles.overlay, styles.overlayKeep, keepOverlay]}>
              <Ionicons name="checkmark-circle" size={48} color="#34c759" /><Text style={[styles.overlayText, { color: '#34c759' }]}>보관</Text>
            </Animated.View>
            <Animated.View style={[styles.overlay, styles.overlayNav, leftOverlay]}>
              <Ionicons name="arrow-back-circle" size={48} color="#ebebf5" /><Text style={[styles.overlayText, { color: '#ebebf5' }]}>이전</Text>
            </Animated.View>
            <Animated.View style={[styles.overlay, styles.overlayNav, rightOverlay]}>
              <Ionicons name="arrow-forward-circle" size={48} color="#ebebf5" /><Text style={[styles.overlayText, { color: '#ebebf5' }]}>다음</Text>
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      </View>

      <View style={styles.hintRow}>
        <View style={styles.hint}><Ionicons name="arrow-back" size={18} color="#636366" /><Text style={styles.hintText}>이전</Text></View>
        <View style={styles.hint}><Ionicons name="arrow-up" size={18} color="#ff3b30" /><Text style={[styles.hintText, { color: '#ff3b30' }]}>삭제</Text></View>
        <View style={styles.hint}><Text style={styles.hintStar}>★</Text><Text style={[styles.hintText, { color: '#ffd60a' }]}>더블탭</Text></View>
        <View style={styles.hint}><Ionicons name="arrow-down" size={18} color="#34c759" /><Text style={[styles.hintText, { color: '#34c759' }]}>보관</Text></View>
        <View style={styles.hint}><Ionicons name="arrow-forward" size={18} color="#636366" /><Text style={styles.hintText}>다음</Text></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { color: '#636366', fontSize: 16 },
  emptyText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', gap: 2 },
  albumLabel: { color: '#fff', fontSize: 15, fontWeight: '600' },
  progressLabel: { color: '#636366', fontSize: 13 },
  favIndicator: { width: 36, alignItems: 'center' },
  progressBar: { height: 2, backgroundColor: '#1c1c1e', marginHorizontal: 20, borderRadius: 1, marginBottom: 12 },
  progressFill: { height: '100%', backgroundColor: '#0a84ff', borderRadius: 1 },
  cardContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  card: { width: CARD_W, height: CARD_W * 1.3, borderRadius: 20, overflow: 'hidden', backgroundColor: '#1c1c1e', shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.6, shadowRadius: 30, elevation: 20 },
  photo: { width: '100%', height: '100%' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 20 },
  overlayTrash: { backgroundColor: 'rgba(255,59,48,0.35)' },
  overlayKeep: { backgroundColor: 'rgba(52,199,89,0.35)' },
  overlayNav: { backgroundColor: 'rgba(255,255,255,0.15)' },
  overlayText: { fontSize: 22, fontWeight: '700', letterSpacing: 1 },
  hintRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16 },
  hint: { alignItems: 'center', gap: 4, minWidth: 40 },
  hintText: { color: '#636366', fontSize: 11, fontWeight: '500' },
  hintStar: { color: '#ffd60a', fontSize: 18 },
  backBtn: { backgroundColor: '#1c1c1e', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  backBtnText: { color: '#fff', fontSize: 15 },
});
