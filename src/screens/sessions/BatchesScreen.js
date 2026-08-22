import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  PixelRatio,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../../context/AuthContext';
import {api} from '../../services/api';

const C = {
  bg: '#0B0624',
  text: '#FFFFFF',
  muted: '#A99BC4',
  purple: '#9B4DFF',
  line: '#433663',
  card: '#30205A',
  blue: '#1487D3',
};

function useLayout(width) {
  const scale = Math.min(PixelRatio.getFontScale(), Platform.OS === 'ios' ? 1.4 : 1.3);
  const fs = n => Math.round(n * scale);
  const pad = Math.max(20, Math.min(28, Math.round(width * 0.055)));
  const dateW = Math.max(118, Math.min(136, Math.round(width * 0.31)));
  return {fs, pad, dateW, scale};
}

function nextDates() {
  return Array.from({length: 7}, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + index);
    return {
      value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      day: date.getDate(),
      month: date.toLocaleDateString('en-US', {month: 'short'}),
    };
  });
}

export default function BatchesScreen({navigation}) {
  const {session} = useAuth();
  const {width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = useLayout(width);

  const [batches, setBatches] = useState([]);
  const [date, setDate] = useState(() => nextDates()[0].value);
  const [period, setPeriod] = useState('morning');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.getBatches(session.token, date)
      .then(result => {
        if (active) setBatches(result.data || []);
      })
      .catch(e => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session.token, date]);

  const filtered = batches.filter(batch =>
    period === 'morning' ? /am/i.test(batch.start_time || '') : /pm/i.test(batch.start_time || ''),
  );

  return (
    <View style={[s.screen, {paddingTop: insets.top + 8}]}>
      <View style={[s.topBar, {paddingHorizontal: layout.pad}]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={s.backBtn}>
          <Icon name="chevron-left" size={30} color={C.text} />
        </Pressable>
        <Text style={[s.title, {fontSize: layout.fs(24)}]} allowFontScaling maxFontSizeMultiplier={1.35}>
          Available Session
        </Text>
        <View style={s.backSpacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.content, {paddingHorizontal: layout.pad, paddingBottom: insets.bottom + 24}]}>
        <View style={s.dateLabel}>
          <Icon name="calendar-month-outline" size={layout.fs(22)} color="#D1A6FF" />
          <Text style={[s.dateLabelText, {fontSize: layout.fs(18)}]}>Select Date</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.dateRow}>
          {nextDates().map(item => {
            const active = date === item.value;
            return (
              <Pressable
                key={item.value}
                onPress={() => setDate(item.value)}
                style={[s.dateCard, {width: layout.dateW}, active && s.dateCardActive]}
              >
                <Text style={[s.dateNumber, {fontSize: layout.fs(34)}]}>{item.day}</Text>
                <Text style={[s.dateMonth, {fontSize: layout.fs(16)}]}>{item.month}</Text>
                {active ? <View style={s.dateDot} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={s.periodRow}>
          <Pressable onPress={() => setPeriod('morning')} style={[s.periodBtn, period === 'morning' && s.periodActive]}>
            <Text style={s.periodEmoji}>🌅</Text>
            <Text style={[s.periodText, {fontSize: layout.fs(15)}]}>Morning Batch</Text>
          </Pressable>
          <Pressable onPress={() => setPeriod('evening')} style={[s.periodBtn, period === 'evening' && s.periodActive]}>
            <Text style={s.periodEmoji}>🌙</Text>
            <Text style={[s.periodText, {fontSize: layout.fs(15)}]}>Evening Batch</Text>
          </Pressable>
        </View>

        {error ? <Text style={s.error}>{error}</Text> : null}

        {loading ? (
          <ActivityIndicator color={C.purple} style={{marginTop: 40}} />
        ) : filtered.length === 0 ? (
          <Text style={[s.empty, {fontSize: layout.fs(16)}]}>No {period} sessions available for this date.</Text>
        ) : (
          filtered.map(batch => {
            const total = batch.total_slots || 0;
            const booked = batch.booked_count || 0;
            const pct = Math.min(100, (booked / Math.max(1, total)) * 100);
            return (
              <Pressable
                key={batch.id}
                onPress={() => navigation.navigate('BatchDetail', {batch, date})}
                style={s.sessionCard}
              >
                <View style={s.sessionHeader}>
                  <View style={s.sessionCopy}>
                    <Text style={[s.sessionTitle, {fontSize: layout.fs(20)}]} numberOfLines={2}>
                      {batch.title} - {batch.start_time}
                    </Text>
                    <Text style={[s.sessionDesc, {fontSize: layout.fs(14)}]}>{batch.description || 'Live yoga class session'}</Text>
                  </View>
                  <View style={s.modeBadge}>
                    <Icon name="map-marker-outline" size={14} color={C.text} />
                    <Text style={s.modeText}>{batch.mode || 'N/A'}</Text>
                  </View>
                </View>

                <View style={s.metaRow}>
                  <View style={s.metaItem}>
                    <Icon name="clock-outline" size={16} color={C.muted} />
                    <Text style={s.metaText}>{batch.start_time} - {batch.end_time}</Text>
                  </View>
                  <View style={s.metaItem}>
                    <Icon name="account-group-outline" size={16} color={C.muted} />
                    <Text style={s.metaText}>{batch.available_slots ?? 0} slots left</Text>
                  </View>
                </View>

                <View style={s.progressTrack}>
                  <View style={[s.progressFill, {width: `${pct}%`}]} />
                </View>
                <Text style={s.confirmed}>{booked}/{total || 0} confirmed</Text>

                <View style={s.submitBtn}>
                  <Icon name="send-outline" size={22} color={C.text} />
                  <Text style={[s.submitText, {fontSize: layout.fs(18)}]}>
                    {batch.user_booking_status ? 'View Request' : 'Submit Request'}
                  </Text>
                  <Icon name="chevron-right" size={24} color={C.text} />
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const s = {
  screen: {flex: 1, backgroundColor: C.bg},
  topBar: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20},
  backBtn: {width: 46, height: 46, borderRadius: 23, backgroundColor: '#171035', alignItems: 'center', justifyContent: 'center'},
  backSpacer: {width: 46},
  title: {color: C.text, fontWeight: '600', textAlign: 'center', flex: 1},
  content: {paddingTop: 4},
  dateLabel: {flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16},
  dateLabelText: {color: '#D2C7E7', fontWeight: '500'},
  dateRow: {gap: 14, paddingBottom: 24},
  dateCard: {height: 168, borderRadius: 24, backgroundColor: '#2A2147', borderColor: C.line, borderWidth: 1, alignItems: 'center', justifyContent: 'center'},
  dateCardActive: {backgroundColor: '#39265D', borderColor: '#BE8AFF', borderWidth: 2},
  dateNumber: {color: '#EAE4F5', fontWeight: '500'},
  dateMonth: {color: '#BDB2D5', marginTop: 6},
  dateDot: {width: 10, height: 10, borderRadius: 5, backgroundColor: '#55D45D', marginTop: 14},
  periodRow: {flexDirection: 'row', gap: 14, borderTopColor: '#2D2050', borderTopWidth: 1, borderBottomColor: '#2D2050', borderBottomWidth: 1, paddingVertical: 22, marginBottom: 22},
  periodBtn: {flex: 1, minHeight: 64, borderRadius: 22, backgroundColor: '#241A42', borderColor: '#332753', borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  periodActive: {borderColor: '#C18CFF', backgroundColor: '#35235A'},
  periodEmoji: {fontSize: 20},
  periodText: {color: '#C9BEDC', fontWeight: '500'},
  sessionCard: {backgroundColor: C.card, borderColor: '#4C3773', borderWidth: 1, borderRadius: 28, padding: 22, marginBottom: 20},
  sessionHeader: {flexDirection: 'row', justifyContent: 'space-between', gap: 12},
  sessionCopy: {flex: 1, minWidth: 0},
  sessionTitle: {color: C.text, fontWeight: '600'},
  sessionDesc: {color: C.muted, marginTop: 10},
  modeBadge: {backgroundColor: '#8B2EEA', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start'},
  modeText: {color: C.text, fontSize: 12},
  metaRow: {flexDirection: 'row', justifyContent: 'space-between', marginTop: 22, gap: 10, flexWrap: 'wrap'},
  metaItem: {flexDirection: 'row', alignItems: 'center', gap: 6},
  metaText: {color: '#C0B5D2', fontSize: 13},
  progressTrack: {height: 8, backgroundColor: '#543E77', borderRadius: 4, marginTop: 22, overflow: 'hidden'},
  progressFill: {height: '100%', backgroundColor: '#A977E8', borderRadius: 4},
  confirmed: {color: '#B9ADCB', fontSize: 13, marginTop: 10},
  submitBtn: {minHeight: 62, borderRadius: 22, backgroundColor: C.blue, marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 16},
  submitText: {color: C.text, fontWeight: '600', flex: 1, textAlign: 'center'},
  error: {color: '#FF9DAB', marginBottom: 16, textAlign: 'center'},
  empty: {color: C.muted, textAlign: 'center', marginTop: 36},
};
