import React, {useCallback, useState} from 'react';
import {ActivityIndicator, RefreshControl, Text, View} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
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
  unread: '#9B4DFF',
  read: '#2A1F4A',
};

function formatTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) {
    return date.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'});
  }
  return date.toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
}

function iconForType(type) {
  const map = {
    'Video Purchase': 'play-circle-outline',
    'User Re-login': 'login',
    Booking: 'calendar-check-outline',
    default: 'bell-outline',
  };
  return map[type] || map.default;
}

function NotificationCard({item}) {
  const unread = Number(item.status) === 0;
  return (
    <View style={[s.card, unread && s.cardUnread]}>
      <View style={[s.iconWrap, unread && s.iconWrapUnread]}>
        <Icon name={iconForType(item.type)} size={22} color={unread ? C.text : C.muted} />
      </View>
      <View style={s.copy}>
        <View style={s.titleRow}>
          <Text style={[s.title, unread && s.titleUnread]} numberOfLines={1}>
            {item.title}
          </Text>
          {unread ? <View style={s.dot} /> : null}
        </View>
        <Text style={s.message}>{item.message}</Text>
        <Text style={s.time}>{formatTime(item.created_at)}</Text>
      </View>
    </View>
  );
}

export default function NotificationsScreen({onBack}) {
  const navigation = useNavigation();
  const {session} = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const handleBack = onBack || (() => navigation.navigate('Home'));

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const result = await api.getNotifications(session.token);
      setItems(result.data || []);
    } catch (e) {
      setError(e.message || 'Could not load notifications.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [session.token]);

  useFocusEffect(
    useCallback(() => {
      load(true);
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load(true);
    setRefreshing(false);
  };

  return (
    <DrawerScreenLayout
      title="Notifications"
      subtitle="Stay updated on bookings, purchases, and account activity."
      onBack={handleBack}
      showBack={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.purple} />}
    >
      {loading && items.length === 0 ? (
        <ActivityIndicator color={C.purple} style={{marginTop: 40}} />
      ) : (
        <>
          {error ? <Text style={s.error}>{error}</Text> : null}

          {items.length === 0 ? (
            <View style={s.empty}>
              <Icon name="bell-check-outline" size={48} color={C.muted} />
              <Text style={s.emptyTitle}>All caught up</Text>
              <Text style={s.emptyText}>You have no notifications right now.</Text>
            </View>
          ) : (
            items.map(item => <NotificationCard key={item.id} item={item} />)
          )}
        </>
      )}
    </DrawerScreenLayout>
  );
}

const s = {
  card: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: C.card,
    borderRadius: 20,
    borderColor: C.line,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  cardUnread: {borderColor: '#6B3FA8', backgroundColor: '#251845'},
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: C.read,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapUnread: {backgroundColor: C.unread},
  copy: {flex: 1, minWidth: 0},
  titleRow: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6},
  title: {color: C.muted, fontSize: 16, fontWeight: '600', flex: 1},
  titleUnread: {color: C.text},
  dot: {width: 8, height: 8, borderRadius: 4, backgroundColor: C.purple},
  message: {color: C.muted, fontSize: 14, lineHeight: 21, marginBottom: 8},
  time: {color: '#7A6F96', fontSize: 12},
  empty: {alignItems: 'center', paddingTop: 60, gap: 10},
  emptyTitle: {color: C.text, fontSize: 20, fontWeight: '700'},
  emptyText: {color: C.muted, fontSize: 15, textAlign: 'center'},
  error: {color: '#FF9DAB', textAlign: 'center', marginBottom: 16},
};
