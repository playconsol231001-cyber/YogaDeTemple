import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, Pressable, Text, TextInput, View} from 'react-native';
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
  userBubble: '#3A176E',
  adminBubble: '#1A1235',
};

export default function SupportChatScreen({onBack}) {
  const {session} = useAuth();
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const result = await api.getChat(session.token);
      setItems(result.chats || []);
    } catch (e) {
      setError(e.message || 'Could not load chat.');
    } finally {
      setLoading(false);
    }
  }, [session.token]);

  useEffect(() => {
    load();
  }, [load]);

  const send = async () => {
    if (!message.trim()) return;
    setSending(true);
    setError('');
    try {
      await api.sendChat(session.token, message.trim());
      setMessage('');
      await load();
    } catch (e) {
      setError(e.message || 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <DrawerScreenLayout
      title="Support Chat"
      subtitle="Message our team for help with bookings, packages, or your account."
      onBack={onBack}
    >
      {loading ? (
        <ActivityIndicator color={C.purple} style={{marginTop: 30}} />
      ) : items.length === 0 ? (
        <View style={s.empty}>
          <Icon name="chat-outline" size={44} color={C.muted} />
          <Text style={s.emptyTitle}>Start a conversation</Text>
          <Text style={s.emptyText}>Send a message and our team will reply soon.</Text>
        </View>
      ) : (
        items.map(item => {
          const isUser = item.sender_type === 'User';
          return (
            <View key={item.id} style={[s.bubble, isUser ? s.userBubble : s.adminBubble]}>
              <Text style={s.bubbleText}>{item.message}</Text>
            </View>
          );
        })
      )}

      <View style={s.composer}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Write a message..."
          placeholderTextColor={C.muted}
          style={s.input}
          multiline
        />
        <Pressable onPress={send} disabled={sending} style={[s.sendBtn, sending && {opacity: 0.6}]}>
          <Icon name="send" size={22} color={C.text} />
        </Pressable>
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </DrawerScreenLayout>
  );
}

const s = {
  bubble: {
    maxWidth: '86%',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 10,
    borderColor: C.line,
    borderWidth: 1,
  },
  userBubble: {backgroundColor: C.userBubble, alignSelf: 'flex-end'},
  adminBubble: {backgroundColor: C.adminBubble, alignSelf: 'flex-start'},
  bubbleText: {color: C.text, fontSize: 15, lineHeight: 22},
  composer: {flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 20},
  input: {
    flex: 1,
    backgroundColor: C.field,
    borderRadius: 18,
    borderColor: C.line,
    borderWidth: 1,
    color: C.text,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: 110,
  },
  sendBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: C.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {alignItems: 'center', paddingTop: 40, gap: 10, marginBottom: 20},
  emptyTitle: {color: C.text, fontSize: 18, fontWeight: '700'},
  emptyText: {color: C.muted, fontSize: 14, textAlign: 'center'},
  error: {color: '#FF9DAB', textAlign: 'center', marginTop: 8},
};
