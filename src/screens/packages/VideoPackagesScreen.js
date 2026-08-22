import React, {useCallback, useState} from 'react';
import {ActivityIndicator, Image, Pressable, RefreshControl, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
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
};

export default function VideoPackagesScreen({onBack}) {
  const {session} = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const result = await api.getPackages();
      setItems(result.data || []);
    } catch (e) {
      setError(e.message || 'Could not load packages.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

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

  const purchase = async item => {
    setMessage('');
    setError('');
    try {
      const result = await api.purchasePackage(session.token, {amount: item.price, bucket_id: item.id});
      setMessage(result.message || 'Package order created successfully.');
    } catch (e) {
      setError(e.message || 'Could not purchase package.');
    }
  };

  return (
    <DrawerScreenLayout
      title="Video Packages"
      subtitle="Bundle exercises at special prices with multi-day access."
      onBack={onBack}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.purple} />}
    >
      {loading && items.length === 0 ? (
        <ActivityIndicator color={C.purple} style={{marginTop: 30}} />
      ) : error && items.length === 0 ? (
        <Text style={s.error}>{error}</Text>
      ) : items.length === 0 ? (
        <View style={s.empty}>
          <Icon name="package-variant-closed" size={44} color={C.muted} />
          <Text style={s.emptyTitle}>No packages available</Text>
        </View>
      ) : (
        items.map(item => (
          <View key={item.id} style={s.card}>
            {item.image ? <Image source={{uri: item.image}} style={s.image} /> : null}
            <View style={s.body}>
              <Text style={s.title}>{item.title}</Text>
              <Text style={s.desc}>{item.description || item.about || 'Full access package'}</Text>
              <View style={s.metaRow}>
                <Text style={s.price}>PHP {item.price}</Text>
                <Text style={s.valid}>{item.validated} days access</Text>
              </View>
              <Pressable onPress={() => purchase(item)} style={s.buyBtn}>
                <Icon name="cart-outline" size={18} color={C.text} />
                <Text style={s.buyText}>Get Package</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
      {message ? <Text style={s.success}>{message}</Text> : null}
      {error && items.length > 0 ? <Text style={s.error}>{error}</Text> : null}
    </DrawerScreenLayout>
  );
}

const s = {
  card: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, overflow: 'hidden', marginBottom: 14},
  image: {width: '100%', height: 150},
  body: {padding: 18},
  title: {color: C.text, fontSize: 20, fontWeight: '700', marginBottom: 8},
  desc: {color: C.muted, fontSize: 14, lineHeight: 22, marginBottom: 14},
  metaRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14},
  price: {color: C.purple, fontSize: 18, fontWeight: '700'},
  valid: {color: C.muted, fontSize: 13},
  buyBtn: {
    backgroundColor: C.purple,
    borderRadius: 16,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buyText: {color: C.text, fontSize: 15, fontWeight: '700'},
  empty: {alignItems: 'center', paddingTop: 40, gap: 10},
  emptyTitle: {color: C.text, fontSize: 18, fontWeight: '700'},
  success: {color: '#48BB78', textAlign: 'center', marginTop: 12},
  error: {color: '#FF9DAB', textAlign: 'center', marginTop: 12},
};
