import React from 'react';
import {Image, Modal, Pressable, ScrollView, Text, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {API_BASE_URL} from '../services/api';
import {DRAWER_ITEMS} from './routes';
import {useDrawer} from './DrawerContext';

const C = {
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  line: '#49356E',
};

export default function AppDrawer({navigationRef}) {
  const {session, logout} = useAuth();
  const {visible, closeDrawer} = useDrawer();
  const insets = useSafeAreaInsets();

  const profileImage = session?.profile?.image
    ? session.profile.image.startsWith('http')
      ? session.profile.image
      : `${API_BASE_URL}/${session.profile.image}`
    : null;

  const navigateTo = item => {
    closeDrawer();
    if (!navigationRef.current) return;
    if (item.params) {
      navigationRef.current.navigate(item.screen, item.params);
    } else if (item.screen === 'MainTabs') {
      navigationRef.current.navigate('MainTabs');
    } else {
      navigationRef.current.navigate(item.screen);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={closeDrawer}>
      <View style={s.overlay}>
        <Pressable style={s.dismiss} onPress={closeDrawer} />
        <View style={[s.drawer, {paddingTop: insets.top + 12}]}>
          <ScrollView contentContainerStyle={s.drawerContent} showsVerticalScrollIndicator={false}>
            {profileImage ? (
              <Image source={{uri: profileImage}} style={s.avatarImage} />
            ) : (
              <View style={s.avatar}>
                <Text style={s.avatarInitial}>{(session?.profile?.name || 'Y')[0]}</Text>
              </View>
            )}
            <Text style={s.userName}>{session?.profile?.name || 'Yogi'}</Text>
            <Text style={s.email}>{session?.profile?.email || ''}</Text>
            <View style={s.rule} />
            {DRAWER_ITEMS.map(item => (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                style={s.drawerItem}
                onPress={() => navigateTo(item)}
              >
                <Icon name={item.icon} size={24} color="#D3BAFF" style={s.drawerIcon} />
                <Text style={s.drawerText}>{item.label}</Text>
              </Pressable>
            ))}
            <View style={s.spacer} />
            <Pressable accessibilityRole="button" accessibilityLabel="Exit Temple" style={s.exit} onPress={() => { closeDrawer(); logout(); }}>
              <Icon name="logout" size={24} color="#FF6969" />
              <Text style={s.exitText}>Exit Temple</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const s = {
  overlay: {flex: 1, backgroundColor: 'rgba(3, 1, 17, .72)'},
  dismiss: {position: 'absolute', top: 0, right: 0, bottom: 0, left: 0},
  drawer: {width: '73%', height: '100%', backgroundColor: '#0D052A', borderRightColor: C.line, borderRightWidth: 1},
  drawerContent: {padding: 24, flexGrow: 1},
  avatar: {width: 82, height: 82, borderRadius: 41, backgroundColor: C.purple, alignItems: 'center', justifyContent: 'center', marginBottom: 16},
  avatarImage: {width: 82, height: 82, borderRadius: 41, borderWidth: 2, borderColor: C.purple, marginBottom: 16},
  avatarInitial: {color: C.text, fontSize: 28, fontWeight: '700'},
  userName: {color: C.text, fontSize: 24, fontWeight: '700'},
  email: {color: C.muted, fontSize: 15, marginTop: 6},
  rule: {height: 1, backgroundColor: '#241543', marginVertical: 22},
  drawerItem: {minHeight: 54, borderRadius: 28, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 6},
  drawerIcon: {width: 36},
  drawerText: {color: C.muted, fontSize: 16},
  spacer: {flex: 1, minHeight: 20},
  exit: {borderTopColor: '#241543', borderTopWidth: 1, paddingTop: 20, flexDirection: 'row', alignItems: 'center', gap: 12},
  exitText: {color: '#FF6969', fontSize: 17, fontWeight: '700'},
};
