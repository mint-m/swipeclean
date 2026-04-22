import { View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [swipeThreshold, setSwipeThreshold] = useState<'low' | 'mid' | 'high'>('mid');
  const [showHints, setShowHints] = useState(true);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: 40 }]}
    >
      <Text style={styles.pageTitle}>설정</Text>

      <Text style={styles.sectionLabel}>제스처</Text>
      <View style={styles.card}>
        <Text style={styles.itemLabel}>스와이프 민감도</Text>
        <View style={styles.segmentRow}>
          {(['low', 'mid', 'high'] as const).map((level) => (
            <TouchableOpacity
              key={level}
              style={[styles.segment, swipeThreshold === level && styles.segmentActive]}
              onPress={() => setSwipeThreshold(level)}
            >
              <Text style={[styles.segmentText, swipeThreshold === level && styles.segmentTextActive]}>
                {level === 'low' ? '낮음' : level === 'mid' ? '보통' : '높음'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.card, { marginTop: 8 }]}>
        <View style={styles.switchRow}>
          <Text style={styles.itemLabel}>방향 힌트 표시</Text>
          <Switch value={showHints} onValueChange={setShowHints} trackColor={{ false: '#3a3a3c', true: '#0a84ff' }} thumbColor="#fff" />
        </View>
        <Text style={styles.itemDesc}>스와이프 시 방향 아이콘을 카드에 표시합니다.</Text>
      </View>

      <Text style={styles.sectionLabel}>앱 정보</Text>
      <View style={styles.card}>
        <View style={styles.infoRow}>
          <Text style={styles.itemLabel}>버전</Text>
          <Text style={styles.infoValue}>1.0.0 (Demo)</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  content: { paddingHorizontal: 20 },
  pageTitle: { color: '#fff', fontSize: 28, fontWeight: '700', marginBottom: 24, letterSpacing: -0.5 },
  sectionLabel: { color: '#8e8e93', fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginTop: 16 },
  card: { backgroundColor: '#1c1c1e', borderRadius: 14, padding: 16, gap: 12 },
  itemLabel: { color: '#fff', fontSize: 15, fontWeight: '500' },
  itemDesc: { color: '#636366', fontSize: 13, lineHeight: 18 },
  segmentRow: { flexDirection: 'row', backgroundColor: '#2c2c2e', borderRadius: 10, padding: 3, gap: 3 },
  segment: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  segmentActive: { backgroundColor: '#3a3a3c' },
  segmentText: { color: '#636366', fontSize: 14, fontWeight: '500' },
  segmentTextActive: { color: '#fff' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  infoValue: { color: '#636366', fontSize: 15 },
});
