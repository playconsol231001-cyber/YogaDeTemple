import React, {useMemo, useState} from 'react';
import {FlatList, Modal, Pressable, Text, TextInput, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const C = {
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  line: '#38255E',
  card: '#211542',
  field: '#342653',
  bg: '#0B0624',
};

export default function SelectModal({visible, title, options, value, onSelect, onClose, searchable = false}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!searchable || !query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter(item => String(item.label).toLowerCase().includes(q));
  }, [options, query, searchable]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <Pressable style={s.dismiss} onPress={onClose} />
        <View style={s.sheet}>
          <View style={s.head}>
            <Text style={s.title}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close">
              <Icon name="close" size={24} color={C.text} />
            </Pressable>
          </View>

          {searchable ? (
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search..."
              placeholderTextColor={C.muted}
              style={s.search}
            />
          ) : null}

          <FlatList
            data={filtered}
            keyExtractor={item => String(item.value)}
            keyboardShouldPersistTaps="handled"
            renderItem={({item}) => {
              const active = item.value === value;
              return (
                <Pressable
                  onPress={() => {
                    onSelect(item);
                    onClose();
                    setQuery('');
                  }}
                  style={[s.option, active && s.optionActive]}
                >
                  <Text style={[s.optionText, active && s.optionTextActive]}>{item.label}</Text>
                  {active ? <Icon name="check" size={18} color={C.purple} /> : null}
                </Pressable>
              );
            }}
            ListEmptyComponent={<Text style={s.empty}>No options found</Text>}
          />
        </View>
      </View>
    </Modal>
  );
}

const s = {
  overlay: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(3,1,17,.72)'},
  dismiss: {flex: 1},
  sheet: {
    maxHeight: '72%',
    backgroundColor: C.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderColor: C.line,
    borderWidth: 1,
    paddingBottom: 24,
  },
  head: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingBottom: 12},
  title: {color: C.text, fontSize: 18, fontWeight: '700'},
  search: {
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: C.field,
    borderRadius: 14,
    borderColor: C.line,
    borderWidth: 1,
    color: C.text,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomColor: C.line,
    borderBottomWidth: 1,
  },
  optionActive: {backgroundColor: '#251845'},
  optionText: {color: C.muted, fontSize: 15, flex: 1, paddingRight: 12},
  optionTextActive: {color: C.text, fontWeight: '600'},
  empty: {color: C.muted, textAlign: 'center', padding: 24},
};
