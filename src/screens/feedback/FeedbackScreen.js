import React, {useState} from 'react';
import {Pressable, Text, TextInput, View} from 'react-native';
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

export default function FeedbackScreen({onBack}) {
  const {session} = useAuth();
  const [form, setForm] = useState({title: '', description: '', rating: '5'});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => setForm(current => ({...current, [key]: value}));

  const submit = async () => {
    setSubmitting(true);
    setMessage('');
    setError('');
    try {
      await api.submitFeedback(session.token, form);
      setMessage('Feedback submitted successfully. Thank you!');
      setForm({title: '', description: '', rating: '5'});
    } catch (e) {
      setError(e.message || 'Could not submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DrawerScreenLayout
      title="Feedback"
      subtitle="Share your experience and help us improve Yoga De Temple."
      onBack={onBack}
    >
      <View style={s.card}>
        <Text style={s.label}>Title *</Text>
        <TextInput
          value={form.title}
          onChangeText={v => update('title', v)}
          placeholder="Give your feedback a title"
          placeholderTextColor={C.muted}
          style={s.input}
        />

        <Text style={s.label}>Description *</Text>
        <TextInput
          value={form.description}
          onChangeText={v => update('description', v)}
          placeholder="Tell us what you think..."
          placeholderTextColor={C.muted}
          multiline
          style={[s.input, s.textArea]}
        />

        <Text style={s.label}>Rating (1–5) *</Text>
        <TextInput
          value={form.rating}
          onChangeText={v => update('rating', v)}
          placeholder="5"
          placeholderTextColor={C.muted}
          keyboardType="decimal-pad"
          style={s.input}
        />

        <Pressable onPress={submit} disabled={submitting} style={[s.submitBtn, submitting && {opacity: 0.6}]}>
          <Icon name="star-outline" size={20} color={C.text} />
          <Text style={s.submitText}>{submitting ? 'Submitting...' : 'Submit Feedback'}</Text>
        </Pressable>

        {message ? <Text style={s.success}>{message}</Text> : null}
        {error ? <Text style={s.error}>{error}</Text> : null}
      </View>
    </DrawerScreenLayout>
  );
}

const s = {
  card: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, padding: 20},
  label: {color: C.muted, fontSize: 14, marginBottom: 8, fontWeight: '500'},
  input: {
    backgroundColor: C.field,
    borderRadius: 14,
    borderColor: C.line,
    borderWidth: 1,
    color: C.text,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  textArea: {minHeight: 120, textAlignVertical: 'top'},
  submitBtn: {
    backgroundColor: C.purple,
    borderRadius: 18,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  submitText: {color: C.text, fontSize: 16, fontWeight: '700'},
  success: {color: '#48BB78', textAlign: 'center', marginTop: 14},
  error: {color: '#FF9DAB', textAlign: 'center', marginTop: 14},
};
