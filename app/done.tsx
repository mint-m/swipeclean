import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePhotoStore } from '../src/store/photoStore';
import { formatFileSize, estimateTotalSize } from '../src/utils/fileSize';

export default function DoneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sessionKeptCount, sessionTrashedCount, trashedAssets } = usePhotoStore();

  const total = sessionKeptCount + sessionTrashedCount;
  const estimatedSaved = formatFileSize(estimateTotalSize(trashedAssets.map((t) => t.asset)));

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.iconWrap}><Ionicons name="checkmark-circle" size={80} color="#34c759" /></View>
      <Text style={styles.title}>정리 완료!</Text>
      <Text style={styles.sub}>{total}장을 검토했어요</Text>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{sessionKeptCount}</Text>
          <Text style={styles.statLabel}>보관</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statNum, { color: '#ff3b30' }]}>{sessionTrashedCount}</Text>
          <Text style={styles.statLabel}>삭제 예정</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statNum, { color: '#0a84ff', fontSize: 18 }]}>{estimatedSaved}</Text>
          <Text style={styles.statLabel}>절약 예정</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.trashBtn} onPress={() => router.replace('/(tabs)/trash')}>
        <Ionicons name="trash-outline" size={18} color="#ff3b30" />
        <Text style={styles.trashBtnText}>휴지통 확인하기</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.homeBtn} onPress={() => router.replace('/(tabs)')}>
        <Text style={styles.homeBtnText}>홈으로</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 12 },
  iconWrap: { marginBottom: 8 },
  title: { color: '#fff', fontSize: 32, fontWeight: '700', letterSpacing: -0.5 },
  sub: { color: '#8e8e93', fontSize: 16, marginBottom: 8 },
  statsRow: { flexDirection: 'row', backgroundColor: '#1c1c1e', borderRadius: 20, padding: 24, marginVertical: 8, width: '100%' },
  stat: { flex: 1, alignItems: 'center', gap: 6 },
  statNum: { color: '#fff', fontSize: 26, fontWeight: '700' },
  statLabel: { color: '#636366', fontSize: 12, fontWeight: '500' },
  statDivider: { width: StyleSheet.hairlineWidth, backgroundColor: '#2c2c2e', marginVertical: 4 },
  trashBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1c1c1e', paddingHorizontal: 24, paddingVertical: 16, borderRadius: 16, width: '100%', justifyContent: 'center', marginTop: 8 },
  trashBtnText: { color: '#ff3b30', fontSize: 16, fontWeight: '600' },
  homeBtn: { backgroundColor: '#0a84ff', paddingHorizontal: 24, paddingVertical: 16, borderRadius: 16, width: '100%', alignItems: 'center' },
  homeBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
