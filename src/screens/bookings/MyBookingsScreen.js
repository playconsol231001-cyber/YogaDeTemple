import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DrawerScreenLayout from '../../components/DrawerScreenLayout';
import {useAuth} from '../../context/AuthContext';
import {api} from '../../services/api';

const C = {
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  line: '#38255E',
  card: '#211542',
  green: '#59D465',
  yellow: '#FFD324',
  red: '#FF7777',
};

function bookingDate(value) {
  return value ? String(value).slice(0, 10) : '';
}

function formatBookingDate(value) {
  if (!value || value === 'all') return 'All Bookings';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', {day: '2-digit', month: 'short', year: 'numeric'});
}

function upcomingDates() {
  return Array.from({length: 14}, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + index);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  });
}

function batchTimePassed(value) {
  const match = String(value || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return false;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hour += 12;
  const now = new Date();
  return now.getHours() > hour || (now.getHours() === hour && now.getMinutes() >= Number(match[2]));
}

function bookingExpired(booking) {
  const value = bookingDate(booking.booking_date);
  if (!value) return false;
  const now = new Date();
  const classDate = new Date(`${value}T00:00:00`);
  if (classDate < new Date(now.getFullYear(), now.getMonth(), now.getDate())) return true;
  return classDate.toDateString() === now.toDateString() && batchTimePassed(booking.batch?.end_time);
}

function statusMeta(status) {
  const code = Number(status);
  if (code === 1) return {label: 'Confirmed', short: 'OK', color: C.green};
  if (code === 2) return {label: 'Pending', short: 'Wait', color: C.yellow};
  if (code === 4) return {label: 'Rejected', short: 'No', color: C.red};
  if (code === 0) return {label: 'Cancelled', short: 'X', color: C.red};
  return {label: 'Paused', short: '—', color: C.muted};
}

function MetaItem({icon, text}) {
  return (
    <View style={s.metaItem}>
      <Icon name={icon} size={12} color={C.muted} />
      <Text style={s.metaText} numberOfLines={1}>{text}</Text>
    </View>
  );
}

function BookingCard({booking}) {
  const batch = booking.batch || {};
  const status = statusMeta(booking.status);
  const expired = bookingExpired(booking);

  return (
    <View style={[s.card, expired && s.cardExpired]}>
      <View style={s.cardTop}>
        <View style={s.cardMain}>
          <Text style={s.cardTitle} numberOfLines={2}>{batch.title || 'Yoga Session'}</Text>
          <Text style={s.cardTime}>{batch.start_time || 'TBA'} · {batch.mode || 'Online'}</Text>
        </View>
        <View style={[s.statusPill, {borderColor: expired ? C.red : status.color}]}>
          <Text style={[s.statusText, {color: expired ? C.red : status.color}]}>
            {expired ? 'Ended' : status.short}
          </Text>
        </View>
      </View>

      <View style={s.metaRow}>
        <MetaItem icon="calendar-outline" text={formatBookingDate(bookingDate(booking.booking_date))} />
        <MetaItem icon="clock-outline" text={`${batch.start_time || '—'} - ${batch.end_time || '—'}`} />
      </View>

      <Text style={s.cardNote} numberOfLines={2}>
        {expired
          ? 'This class has already ended.'
          : Number(booking.status) === 2
            ? 'Awaiting admin approval'
            : Number(booking.status) === 1
              ? 'Confirmed — see you in class'
              : booking.rejection_reason || status.label}
      </Text>
    </View>
  );
}

export default function MyBookingsScreen({onBack}) {
  const {session} = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [period, setPeriod] = useState('all');
  const [selectedDate, setSelectedDate] = useState('all');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const result = await api.getBookings(session.token);
      setBookings(result.data || []);
    } catch (e) {
      setError(e.message || 'Could not load bookings.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [session.token]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: bookings.length,
      pending: bookings.filter(item => Number(item.status) === 2).length,
      confirmed: bookings.filter(item => Number(item.status) === 1).length,
      rejected: bookings.filter(item => Number(item.status) === 4).length,
    }),
    [bookings],
  );

  const dates = useMemo(
    () => [...new Set([...bookings.map(item => bookingDate(item.booking_date)), ...upcomingDates()])].filter(Boolean).sort(),
    [bookings],
  );

  const visible = useMemo(
    () =>
      bookings.filter(item => {
        const statusMatch = filter === 'all' || Number(item.status) === {pending: 2, confirmed: 1, rejected: 4}[filter];
        const time = item.batch?.start_time || '';
        const periodMatch = period === 'all' || (period === 'morning' ? /am/i.test(time) : /pm/i.test(time));
        const dateMatch = selectedDate === 'all' || bookingDate(item.booking_date) === selectedDate;
        return statusMatch && periodMatch && dateMatch;
      }),
    [bookings, filter, period, selectedDate],
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load(true);
    setRefreshing(false);
  };

  return (
    <DrawerScreenLayout
      title="My Class Bookings"
      subtitle="Track pending, confirmed, and past requests."
      onBack={onBack}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.purple} />}
    >
      <Pressable onPress={() => setCalendarOpen(v => !v)} style={s.datePicker}>
        <Icon name="calendar-month-outline" size={16} color="#D1A6FF" />
        <Text style={s.datePickerText}>{formatBookingDate(selectedDate)}</Text>
        <Icon name={calendarOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#D1A6FF" />
      </Pressable>

      {calendarOpen ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.calendarRow}>
          <Pressable
            onPress={() => {
              setSelectedDate('all');
              setCalendarOpen(false);
            }}
            style={[s.chip, selectedDate === 'all' && s.chipActive]}
          >
            <Text style={s.chipText}>All</Text>
          </Pressable>
          {dates.map(date => (
            <Pressable
              key={date}
              onPress={() => {
                setSelectedDate(date);
                setCalendarOpen(false);
              }}
              style={[s.chip, selectedDate === date && s.chipActive]}
            >
              <Text style={s.chipText}>{formatBookingDate(date)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <View style={s.stats}>
        {[
          ['Total', counts.all, C.text],
          ['Pending', counts.pending, C.yellow],
          ['Confirmed', counts.confirmed, C.green],
          ['Rejected', counts.rejected, C.red],
        ].map(([label, value, color], index, arr) => (
          <View key={label} style={[s.stat, index === arr.length - 1 && s.statLast]}>
            <Text style={[s.statNumber, {color}]}>{value}</Text>
            <Text style={s.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
        {[
          ['all', 'All'],
          ['pending', 'Pending'],
          ['confirmed', 'Confirmed'],
          ['rejected', 'Rejected'],
        ].map(([key, label]) => (
          <Pressable key={key} onPress={() => setFilter(key)} style={[s.chip, filter === key && s.chipActive]}>
            <Text style={s.chipText}>{label}</Text>
            <Text style={s.chipBadge}>{counts[key]}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
        {[
          ['all', 'All'],
          ['morning', 'AM'],
          ['evening', 'PM'],
        ].map(([key, label]) => (
          <Pressable key={key} onPress={() => setPeriod(key)} style={[s.chip, period === key && s.chipActive]}>
            <Text style={s.chipText}>{label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {error ? <Text style={s.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator color={C.purple} style={s.loader} />
      ) : visible.length === 0 ? (
        <View style={s.empty}>
          <Icon name="calendar-remove-outline" size={36} color={C.muted} />
          <Text style={s.emptyTitle}>No bookings found</Text>
          <Text style={s.emptyText}>Adjust filters or book a class from Home.</Text>
        </View>
      ) : (
        visible.map(booking => <BookingCard key={booking.id} booking={booking} />)
      )}
    </DrawerScreenLayout>
  );
}

const s = {
  datePicker: {
    height: 44,
    borderRadius: 14,
    backgroundColor: '#241747',
    borderColor: C.line,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
  },
  datePickerText: {color: '#C8B8DE', fontSize: 12, fontWeight: '600', flex: 1, textAlign: 'center'},
  calendarRow: {gap: 8, paddingBottom: 12},
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 14,
    backgroundColor: '#211741',
    borderColor: '#382750',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  chipActive: {borderColor: '#C18CFF', backgroundColor: '#332054'},
  chipText: {color: '#D0C4DE', fontSize: 11, fontWeight: '600'},
  chipBadge: {color: '#F8F2FF', backgroundColor: '#6A3E9E', borderRadius: 10, minWidth: 18, textAlign: 'center', fontSize: 10, paddingHorizontal: 4},
  stats: {
    minHeight: 72,
    borderRadius: 16,
    backgroundColor: '#171035',
    borderColor: '#38245D',
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  stat: {flex: 1, alignItems: 'center', paddingVertical: 10, borderRightColor: '#38284F', borderRightWidth: 1},
  statLast: {borderRightWidth: 0},
  statNumber: {fontSize: 18, fontWeight: '700'},
  statLabel: {color: '#A99DBD', fontSize: 10, marginTop: 2},
  filterRow: {gap: 8, paddingBottom: 10},
  card: {
    backgroundColor: C.card,
    borderRadius: 16,
    borderColor: '#38245E',
    borderWidth: 1,
    marginBottom: 10,
    padding: 12,
  },
  cardExpired: {opacity: 0.62},
  cardTop: {flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: 8},
  cardMain: {flex: 1, minWidth: 0},
  cardTitle: {color: C.text, fontSize: 13, fontWeight: '700', marginBottom: 3},
  cardTime: {color: C.purple, fontSize: 11},
  statusPill: {borderRadius: 10, borderWidth: 1.5, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start'},
  statusText: {fontSize: 10, fontWeight: '800'},
  metaRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8},
  metaItem: {flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: '48%'},
  metaText: {color: C.muted, fontSize: 10, flexShrink: 1},
  cardNote: {color: '#8E84A8', fontSize: 10, lineHeight: 14},
  empty: {alignItems: 'center', paddingTop: 32, gap: 8},
  emptyTitle: {color: C.text, fontSize: 14, fontWeight: '700'},
  emptyText: {color: C.muted, fontSize: 11, textAlign: 'center'},
  error: {color: '#FF9DAB', textAlign: 'center', marginBottom: 10, fontSize: 11},
  loader: {marginTop: 24},
};
