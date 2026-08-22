import React, {useState} from 'react';
import {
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
  muted: '#A99CBD',
  purple: '#9B4DFF',
  green: '#58D865',
  blue: '#1487D3',
  card: '#27184D',
  line: '#4C3475',
};

function useLayout(width) {
  const scale = Math.min(PixelRatio.getFontScale(), Platform.OS === 'ios' ? 1.4 : 1.3);
  const fs = n => Math.round(n * scale);
  const pad = Math.max(20, Math.min(28, Math.round(width * 0.055)));
  return {fs, pad, scale};
}

function DetailRow({icon, label, value, accent, fs}) {
  return (
    <View style={s.detailRow}>
      <View style={s.detailIcon}>
        <Icon name={icon} size={24} color="#D8B8FF" />
      </View>
      <View style={s.detailCopy}>
        <Text style={[s.detailLabel, {fontSize: fs(14)}]}>{label}</Text>
        <Text style={[s.detailValue, accent && s.detailAccent, {fontSize: fs(18)}]}>{value}</Text>
      </View>
    </View>
  );
}

export default function BatchDetailScreen({navigation, route}) {
  const {session} = useAuth();
  const {width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = useLayout(width);
  const {batch, date} = route.params || {};

  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  if (!batch) {
    return (
      <View style={[s.screen, {paddingTop: insets.top + 20, alignItems: 'center'}]}>
        <Text style={{color: C.text}}>Session not found.</Text>
        <Pressable onPress={() => navigation.goBack()} style={{marginTop: 16}}>
          <Text style={{color: C.purple}}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const formattedDate = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {weekday: 'long', day: '2-digit', month: 'short'})
    : 'Today';

  const submit = () => {
    setBusy(true);
    setMessage('');
    api.bookBatch(session.token, {batch_id: batch.id, ...(date ? {booking_date: date} : {})})
      .then(result => setMessage(result.message || 'Your booking request has been submitted.'))
      .catch(error => setMessage(error.message))
      .finally(() => setBusy(false));
  };

  const title = `${batch.title} - ${batch.start_time}`;

  return (
    <View style={[s.screen, {paddingTop: insets.top + 8}]}>
      <View style={[s.topBar, {paddingHorizontal: layout.pad}]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={s.backBtn}>
          <Icon name="chevron-left" size={30} color={C.text} />
        </Pressable>
        <Text style={[s.topTitle, {fontSize: layout.fs(18)}]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, {paddingHorizontal: layout.pad, paddingBottom: insets.bottom + 100}]}
      >
        <View style={s.hero}>
          <Text style={[s.heroTitle, {fontSize: layout.fs(28), lineHeight: layout.fs(36)}]}>{title}</Text>
          <View style={s.heroMeta}>
            <View style={s.modeBadge}>
              <Icon name="map-marker-outline" size={15} color={C.text} />
              <Text style={s.modeText}>{batch.mode || 'N/A'}</Text>
            </View>
            <View style={s.slotPill}>
              <Icon name="account-group-outline" size={16} color={C.text} />
              <Text style={s.modeText}>{batch.available_slots ?? 0} Slots Left</Text>
            </View>
          </View>
          <Text style={[s.heroDesc, {fontSize: layout.fs(17)}]}>{batch.description || 'Live yoga class session'}</Text>
        </View>

        <View style={s.particulars}>
          <Text style={[s.particularsTitle, {fontSize: layout.fs(24)}]}>Class Particulars</Text>
          <DetailRow icon="calendar-check-outline" label="Booking Date" value={formattedDate} accent fs={n => layout.fs(n)} />
          <DetailRow icon="clock-outline" label="Class Time" value={`${batch.start_time} - ${batch.end_time}`} fs={n => layout.fs(n)} />
          <DetailRow
            icon="account-group-outline"
            label="Available Seats"
            value={`${batch.available_slots ?? 0} / ${batch.total_slots ?? 0}`}
            accent
            fs={n => layout.fs(n)}
          />
          <View style={s.divider} />
          <View style={s.note}>
            <Icon name="creation" size={24} color="#FFD21F" />
            <Text style={[s.noteText, {fontSize: layout.fs(14)}]}>
              Submitting a request sends it to admin for approval. You will be notified once confirmed or rejected.
            </Text>
          </View>
        </View>

        {message ? <Text style={s.message}>{message}</Text> : null}
      </ScrollView>

      <View style={[s.footer, {paddingBottom: Math.max(insets.bottom, 16), paddingHorizontal: layout.pad}]}>
        <Pressable onPress={submit} disabled={busy} style={[s.submitBtn, busy && s.submitDisabled]}>
          <Icon name="send-outline" size={22} color={C.text} />
          <Text style={[s.submitText, {fontSize: layout.fs(18)}]}>{busy ? 'Submitting...' : 'SUBMIT REQUEST'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = {
  screen: {flex: 1, backgroundColor: C.bg},
  topBar: {flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20},
  backBtn: {width: 46, height: 46, borderRadius: 23, backgroundColor: '#171035', alignItems: 'center', justifyContent: 'center', flexShrink: 0},
  topTitle: {color: C.text, fontWeight: '600', flex: 1},
  content: {paddingTop: 4},
  hero: {backgroundColor: '#372262', borderRadius: 27, minHeight: 220, padding: 24, justifyContent: 'flex-end', marginBottom: 22},
  heroTitle: {color: C.text, fontWeight: '600'},
  heroMeta: {flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16},
  modeBadge: {backgroundColor: '#8B2EEA', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 5},
  slotPill: {backgroundColor: '#3C2C5A', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 5},
  modeText: {color: C.text, fontSize: 13},
  heroDesc: {color: '#B9ADCC', marginTop: 20},
  particulars: {backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 28, padding: 22, marginBottom: 16},
  particularsTitle: {color: C.text, fontWeight: '600', marginBottom: 20},
  detailRow: {flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 18},
  detailIcon: {width: 54, height: 54, borderRadius: 16, backgroundColor: '#342160', alignItems: 'center', justifyContent: 'center'},
  detailCopy: {flex: 1, minWidth: 0},
  detailLabel: {color: C.muted, marginBottom: 3},
  detailValue: {color: C.text, fontWeight: '500'},
  detailAccent: {color: C.green},
  divider: {height: 1, backgroundColor: '#513A78', marginVertical: 12},
  note: {flexDirection: 'row', gap: 12, alignItems: 'flex-start'},
  noteText: {color: '#C7B8D8', fontStyle: 'italic', lineHeight: 22, flex: 1},
  message: {color: '#48BB78', textAlign: 'center', marginTop: 8, fontSize: 14},
  footer: {position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.bg, borderTopColor: '#2D2050', borderTopWidth: 1, paddingTop: 14},
  submitBtn: {minHeight: 58, borderRadius: 22, backgroundColor: C.blue, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12},
  submitDisabled: {opacity: 0.6},
  submitText: {color: C.text, fontWeight: '700', letterSpacing: 0.5},
};
