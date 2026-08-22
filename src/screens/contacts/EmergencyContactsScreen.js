import React, {useCallback, useState} from 'react';
import {ActivityIndicator, Pressable, RefreshControl, Text, TextInput, View} from 'react-native';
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
  field: '#342653',
};

export default function EmergencyContactsScreen({onBack}) {
  const {session} = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({contact_type: 'Primary', name: '', relationship: '', phone_number: '', email: ''});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const result = await api.getContacts(session.token);
      setItems(result.data || []);
    } catch (e) {
      setError(e.message || 'Could not load contacts.');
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

  const update = (key, value) => setForm(current => ({...current, [key]: value}));

  const save = async () => {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await api.addContact(session.token, form);
      setMessage('Emergency contact saved successfully.');
      setForm({contact_type: 'Primary', name: '', relationship: '', phone_number: '', email: ''});
      await load(true);
    } catch (e) {
      setError(e.message || 'Could not save contact.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DrawerScreenLayout
      title="Emergency Contacts"
      subtitle="Add people we can reach in case of an emergency during class."
      onBack={onBack}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.purple} />}
    >
      {loading && items.length === 0 ? (
        <ActivityIndicator color={C.purple} style={{marginTop: 30}} />
      ) : (
        <>
          {items.map(item => (
            <View key={item.id} style={s.card}>
              <View style={s.cardHead}>
                <View style={s.iconWrap}>
                  <Icon name="account-heart-outline" size={22} color={C.text} />
                </View>
                <View style={s.cardCopy}>
                  <Text style={s.cardTitle}>{item.name}</Text>
                  <Text style={s.cardMeta}>{item.relationship} · {item.contact_type}</Text>
                </View>
              </View>
              <Text style={s.cardLine}><Icon name="phone-outline" size={14} color={C.muted} /> {item.phone_number}</Text>
              {item.email ? <Text style={s.cardLine}><Icon name="email-outline" size={14} color={C.muted} /> {item.email}</Text> : null}
            </View>
          ))}

          <View style={s.formCard}>
            <Text style={s.formTitle}>Add New Contact</Text>
            {[['name', 'Full name'], ['relationship', 'Relationship'], ['phone_number', 'Phone number'], ['email', 'Email (optional)']].map(
              ([key, placeholder]) => (
                <TextInput
                  key={key}
                  value={form[key]}
                  onChangeText={v => update(key, v)}
                  placeholder={placeholder}
                  placeholderTextColor={C.muted}
                  keyboardType={key.includes('phone') ? 'phone-pad' : key === 'email' ? 'email-address' : 'default'}
                  style={s.input}
                />
              ),
            )}
            <Pressable onPress={save} disabled={saving} style={[s.saveBtn, saving && {opacity: 0.6}]}>
              <Icon name="plus-circle-outline" size={20} color={C.text} />
              <Text style={s.saveText}>{saving ? 'Saving...' : 'Add Contact'}</Text>
            </Pressable>
            {message ? <Text style={s.success}>{message}</Text> : null}
            {error ? <Text style={s.error}>{error}</Text> : null}
          </View>
        </>
      )}
    </DrawerScreenLayout>
  );
}

const s = {
  card: {backgroundColor: C.card, borderRadius: 20, borderColor: C.line, borderWidth: 1, padding: 18, marginBottom: 12},
  cardHead: {flexDirection: 'row', gap: 12, marginBottom: 10},
  iconWrap: {width: 44, height: 44, borderRadius: 14, backgroundColor: '#342160', alignItems: 'center', justifyContent: 'center'},
  cardCopy: {flex: 1},
  cardTitle: {color: C.text, fontSize: 17, fontWeight: '700'},
  cardMeta: {color: C.muted, fontSize: 13, marginTop: 4},
  cardLine: {color: C.muted, fontSize: 14, marginTop: 6},
  formCard: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, padding: 20, marginTop: 8},
  formTitle: {color: C.text, fontSize: 18, fontWeight: '700', marginBottom: 16},
  input: {
    backgroundColor: C.field,
    borderRadius: 14,
    borderColor: C.line,
    borderWidth: 1,
    color: C.text,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: C.purple,
    borderRadius: 18,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  saveText: {color: C.text, fontSize: 16, fontWeight: '700'},
  success: {color: '#48BB78', textAlign: 'center', marginTop: 12},
  error: {color: '#FF9DAB', textAlign: 'center', marginTop: 12},
};
