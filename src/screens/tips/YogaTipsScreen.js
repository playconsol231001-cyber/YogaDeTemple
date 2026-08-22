import React, {useCallback, useState} from 'react';
import {ActivityIndicator, Image, RefreshControl, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DrawerScreenLayout from '../../components/DrawerScreenLayout';
import {api, API_BASE_URL} from '../../services/api';

const C = {
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  line: '#38255E',
  card: '#211542',
};

const imageUrl = value => (value ? (value.startsWith('http') ? value : `${API_BASE_URL}/${value}`) : null);

export default function YogaTipsScreen({onBack}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const result = await api.getHomeData();
      setItems(result.data?.tips || []);
    } catch (e) {
      setError(e.message || 'Could not load tips.');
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

  return (
    <DrawerScreenLayout
      title="Yoga Tips"
      subtitle="Evergreen guidance to support your daily practice."
      onBack={onBack}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.purple} />}
    >
      {loading && items.length === 0 ? (
        <ActivityIndicator color={C.purple} style={{marginTop: 30}} />
      ) : error ? (
        <Text style={s.error}>{error}</Text>
      ) : items.length === 0 ? (
        <View style={s.empty}>
          <Icon name="lightbulb-outline" size={44} color={C.muted} />
          <Text style={s.emptyTitle}>No tips yet</Text>
          <Text style={s.emptyText}>Check back soon for new wellness tips.</Text>
        </View>
      ) : (
        items.map(item => {
          const uri = imageUrl(item.image);
          return (
            <View key={item.id} style={s.card}>
              {uri ? <Image source={{uri}} style={s.image} /> : null}
              <View style={s.cardBody}>
                <Text style={s.title}>{item.name}</Text>
                <Text style={s.content}>{item.content}</Text>
              </View>
            </View>
          );
        })
      )}
    </DrawerScreenLayout>
  );
}

const s = {
  card: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, overflow: 'hidden', marginBottom: 14},
  image: {width: '100%', height: 140},
  cardBody: {padding: 18},
  title: {color: C.text, fontSize: 18, fontWeight: '700', marginBottom: 8},
  content: {color: C.muted, fontSize: 15, lineHeight: 23},
  empty: {alignItems: 'center', paddingTop: 40, gap: 10},
  emptyTitle: {color: C.text, fontSize: 18, fontWeight: '700'},
  emptyText: {color: C.muted, fontSize: 14, textAlign: 'center'},
  error: {color: '#FF9DAB', textAlign: 'center'},
};
