import React, {useEffect, useRef, useState} from 'react';
import {
  PixelRatio,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../../context/AuthContext';
import {calculateBmi, getBmiCategory, getBmiMarkerPercent} from '../../utils/bmiUtils';

const C = {
  bg: '#0F0A21',
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  line: '#38255E',
  card: '#211542',
  field: '#342653',
  green: '#48BB78',
  blue: '#1487D3',
};

const SEGMENTS = [
  {key: 'under', label: 'Under', color: '#4A9EFF'},
  {key: 'healthy', label: 'Healthy', color: '#48BB78'},
  {key: 'over', label: 'Over', color: '#FF9F43'},
  {key: 'obese', label: 'Obese', color: '#FF6B6B'},
];

function useLayout(width) {
  const scale = Math.min(PixelRatio.getFontScale(), Platform.OS === 'ios' ? 1.4 : 1.3);
  const fs = n => Math.round(n * scale);
  const pad = Math.max(20, Math.min(32, Math.round(width * 0.055)));
  return {fs, pad};
}

function metricsFromProfile(profile) {
  const details = profile?.user_details || {};
  return {
    weight: details.weight ? String(details.weight) : '',
    height: details.height ? String(details.height) : '',
  };
}

export default function BMIScreen() {
  const navigation = useNavigation();
  const {session} = useAuth();
  const {width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = useLayout(width);

  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [prefilled, setPrefilled] = useState(false);
  const userEditedRef = useRef(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current || userEditedRef.current) return;
    const metrics = metricsFromProfile(session?.profile);
    if (metrics.weight || metrics.height) {
      setWeight(metrics.weight);
      setHeight(metrics.height);
      setPrefilled(Boolean(metrics.weight && metrics.height));
      initializedRef.current = true;
    }
  }, [session?.profile]);

  const bmi = calculateBmi(weight, height);
  const category = getBmiCategory(bmi);
  const markerPercent = getBmiMarkerPercent(bmi);

  const reloadFromProfile = () => {
    const metrics = metricsFromProfile(session?.profile);
    setWeight(metrics.weight);
    setHeight(metrics.height);
    setPrefilled(Boolean(metrics.weight && metrics.height));
    userEditedRef.current = false;
  };

  const onWeightChange = value => {
    userEditedRef.current = true;
    setWeight(value);
  };

  const onHeightChange = value => {
    userEditedRef.current = true;
    setHeight(value);
  };

  return (
    <View style={[s.screen, {paddingTop: insets.top + 8}]}>
      <View style={[s.topBar, {paddingHorizontal: layout.pad}]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => navigation.navigate('Home')} style={s.backBtn}>
          <Icon name="chevron-left" size={30} color={C.text} />
        </Pressable>
        <Text style={[s.topTitle, {fontSize: layout.fs(17)}]}>BMI Calculator</Text>
        <View style={s.backSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, {paddingHorizontal: layout.pad, paddingBottom: insets.bottom + 32}]}
      >
        <Text style={[s.headline, {fontSize: layout.fs(32)}]}>Track Your Health</Text>
        <Text style={[s.subhead, {fontSize: layout.fs(15)}]}>
          Calculate your Body Mass Index to stay on top of your wellness goals.
        </Text>

        <View style={s.mainCard}>
          <View style={s.inputBlock}>
            <View style={s.inputLabelRow}>
              <Icon name="weight-kilogram" size={22} color={C.purple} />
              <Text style={s.inputLabel}>Weight (kg)</Text>
            </View>
            <TextInput
              value={weight}
              onChangeText={onWeightChange}
              placeholder="e.g. 70"
              placeholderTextColor={C.muted}
              keyboardType="decimal-pad"
              style={s.input}
            />
          </View>

          <View style={s.inputBlock}>
            <View style={s.inputLabelRow}>
              <Icon name="ruler" size={22} color={C.purple} />
              <Text style={s.inputLabel}>Height (cm)</Text>
            </View>
            <TextInput
              value={height}
              onChangeText={onHeightChange}
              placeholder="e.g. 170"
              placeholderTextColor={C.muted}
              keyboardType="decimal-pad"
              style={s.input}
            />
          </View>

          {prefilled ? (
            <View style={s.prefillBadge}>
              <Icon name="account-check-outline" size={16} color={C.green} />
              <Text style={s.prefillText}>Auto-filled from your profile</Text>
            </View>
          ) : null}

          {bmi ? (
            <View style={[s.resultBox, {borderColor: category?.color || C.green}]}>
              <Text style={[s.bmiValue, {color: category?.color || C.green, fontSize: layout.fs(52)}]}>{bmi}</Text>
              <View style={[s.statusBadge, {backgroundColor: category?.color || C.green}]}>
                <Text style={s.statusText}>{category?.label || '—'}</Text>
              </View>

              <View style={s.scaleWrap}>
                <View style={s.scaleBar}>
                  {SEGMENTS.map(seg => (
                    <View key={seg.key} style={[s.scaleSegment, {backgroundColor: seg.color}]} />
                  ))}
                  <View style={[s.scaleMarker, {left: `${markerPercent}%`}]} />
                </View>
                <View style={s.scaleLabels}>
                  {SEGMENTS.map(seg => (
                    <Text key={seg.key} style={s.scaleLabel}>
                      {seg.label}
                    </Text>
                  ))}
                </View>
              </View>
            </View>
          ) : (
            <View style={s.emptyResult}>
              <Icon name="speedometer" size={36} color={C.muted} />
              <Text style={s.emptyText}>Enter weight and height to see your BMI</Text>
            </View>
          )}

          <Pressable accessibilityRole="button" onPress={reloadFromProfile} style={s.recalcBtn}>
            <Icon name="speedometer" size={22} color={C.text} />
            <Text style={[s.recalcText, {fontSize: layout.fs(17)}]}>Recalculate BMI</Text>
          </Pressable>
        </View>

        <Text style={s.note}>BMI is calculated on your device and is not stored by the server.</Text>
      </ScrollView>
    </View>
  );
}

const s = {
  screen: {flex: 1, backgroundColor: C.bg},
  topBar: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16},
  backBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#171035',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: C.line,
    borderWidth: 1,
  },
  backSpacer: {width: 46},
  topTitle: {color: C.muted, fontWeight: '600', textAlign: 'center', flex: 1},
  content: {paddingTop: 4},
  headline: {color: C.text, fontWeight: '700', marginBottom: 10},
  subhead: {color: C.muted, lineHeight: 22, marginBottom: 24},
  mainCard: {
    backgroundColor: C.card,
    borderRadius: 24,
    borderColor: C.line,
    borderWidth: 1,
    padding: 22,
    marginBottom: 16,
  },
  inputBlock: {marginBottom: 18},
  inputLabelRow: {flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10},
  inputLabel: {color: C.muted, fontSize: 15, fontWeight: '500'},
  input: {
    backgroundColor: C.field,
    borderRadius: 16,
    borderColor: C.line,
    borderWidth: 1,
    color: C.text,
    fontSize: 20,
    fontWeight: '600',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  prefillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1A2E22',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 18,
    alignSelf: 'flex-start',
  },
  prefillText: {color: C.green, fontSize: 13, fontWeight: '600'},
  resultBox: {
    borderRadius: 20,
    borderWidth: 2,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: '#1A1235',
  },
  bmiValue: {fontWeight: '700', marginBottom: 12},
  statusBadge: {borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8, marginBottom: 22},
  statusText: {color: C.text, fontSize: 14, fontWeight: '800', letterSpacing: 1},
  scaleWrap: {width: '100%'},
  scaleBar: {
    height: 10,
    borderRadius: 5,
    flexDirection: 'row',
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 8,
  },
  scaleSegment: {flex: 1},
  scaleMarker: {
    position: 'absolute',
    top: -4,
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: C.text,
    marginLeft: -2,
  },
  scaleLabels: {flexDirection: 'row', justifyContent: 'space-between'},
  scaleLabel: {color: C.muted, fontSize: 11, flex: 1, textAlign: 'center'},
  emptyResult: {alignItems: 'center', paddingVertical: 32, gap: 12, marginBottom: 12},
  emptyText: {color: C.muted, fontSize: 14, textAlign: 'center'},
  recalcBtn: {
    minHeight: 56,
    borderRadius: 28,
    backgroundColor: C.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  recalcText: {color: C.text, fontWeight: '700'},
  note: {color: C.muted, fontSize: 12, textAlign: 'center', lineHeight: 18, fontStyle: 'italic'},
};
