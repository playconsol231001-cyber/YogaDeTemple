import React from 'react';
import {Text, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DrawerScreenLayout from '../../components/DrawerScreenLayout';

const C = {
  text: '#FFFFFF',
  muted: '#AAA2C2',
  line: '#38255E',
  card: '#211542',
};

export default function StaticContentScreen({title, text, onBack}) {
  return (
    <DrawerScreenLayout title={title} onBack={onBack}>
      <View style={s.card}>
        <View style={s.iconRow}>
          <Icon name="file-document-outline" size={24} color="#C084FC" />
          <Text style={s.cardTitle}>{title}</Text>
        </View>
        <Text style={s.body}>{text}</Text>
      </View>
    </DrawerScreenLayout>
  );
}

const s = {
  card: {backgroundColor: C.card, borderRadius: 22, borderColor: C.line, borderWidth: 1, padding: 22},
  iconRow: {flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16},
  cardTitle: {color: C.text, fontSize: 20, fontWeight: '700', flex: 1},
  body: {color: C.muted, fontSize: 16, lineHeight: 26},
};
