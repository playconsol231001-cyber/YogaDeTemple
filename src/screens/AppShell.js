import React, {useState} from 'react';
import {Image, Modal, Pressable, ScrollView, Text, View} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../context/AuthContext';
import {colors, styles} from '../theme';
import {API_BASE_URL} from '../services/api';
import HomeDashboard from './HomeDashboard';
import ProfileScreen from './profile/ProfileScreen';
import ProfileHealthIntakeEditScreen from './profile/ProfileHealthIntakeEditScreen';
import {BatchDetailView, BatchesView, BmiView, ChatView, ContactsView, ExercisesView, FeedbackView, MyBookingsView, NotificationsView, PackagesView, StaticView, TipsView} from './FeatureScreens';

const drawerItems = [
  ['view-dashboard-outline', 'Dashboard', 'home'], ['account-alert-outline', 'Emergency Contacts', 'contacts'], ['calendar-check-outline', 'My Class Bookings', 'bookings'], ['lightbulb-outline', 'Yoga Tips', 'tips'], ['chat-outline', 'Support Chat', 'chat'], ['package-variant-closed', 'Video Packages', 'packages'], ['information-outline', 'About Us', 'about'], ['shield-lock-outline', 'Privacy Policy', 'privacy'], ['file-document-outline', 'Terms & Conditions', 'terms'],
];

function Drawer({visible, close, navigate}) {
  const {session, logout} = useAuth();
  const profileImage = session?.profile.image ? (session.profile.image.startsWith('http') ? session.profile.image : `${API_BASE_URL}/${session.profile.image}`) : null;
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={close}><View style={shell.overlay}><Pressable style={shell.dismiss} onPress={close} /><View style={shell.drawer}><ScrollView contentContainerStyle={{padding: 24, flexGrow: 1}}>{profileImage ? <Image source={{uri: profileImage}} style={shell.avatarImage} /> : <View style={shell.avatar}><Text style={{color: colors.text, fontSize: 28}}>{(session?.profile.name || 'Y')[0]}</Text></View>}<Text style={shell.userName}>{session?.profile.name || 'Yogi'}</Text><Text style={shell.email}>{session?.profile.email || ''}</Text><View style={shell.rule} />{drawerItems.map(([icon, label, screen]) => <Pressable key={screen} accessibilityRole="button" accessibilityLabel={label} style={[shell.drawerItem, screen === 'home' && shell.activeItem]} onPress={() => {navigate(screen); close();}}><Icon name={icon} size={25} color={screen === 'home' ? colors.purple : '#D3BAFF'} style={shell.drawerIcon} /><Text style={shell.drawerText}>{label}</Text></Pressable>)}<View style={{flex: 1}} /><Pressable accessibilityRole="button" accessibilityLabel="Exit Temple" style={shell.exit} onPress={logout}><Icon name="logout" size={25} color="#FF6969" /><Text style={shell.exitText}>Exit Temple</Text></Pressable></ScrollView></View></View></Modal>;
}

export default function AppShell() {
  const insets = useSafeAreaInsets();
  const [route, setRoute] = useState({name: 'home', params: null});
  const [drawer, setDrawer] = useState(false);
  const navigate = value => setRoute(typeof value === 'string' ? {name: value, params: null} : value);
  const openBatch = selection => selection ? setRoute({name: 'batch-detail', params: selection}) : setRoute({name: 'batches', params: null});
  const openMenu = () => setDrawer(true);
  const showFloatingMenu = route.name !== 'home';
  const current = {
    home: <HomeDashboard navigate={navigate} onOpenMenu={openMenu} />,
    exercises: <ExercisesView />,
    batches: <BatchesView onSelect={openBatch} />,
    'batch-detail': <BatchDetailView selection={route.params} onBack={() => setRoute({name: 'batches', params: null})} />,
    bookings: <MyBookingsView onBack={() => setRoute({name: 'home', params: null})} />,
    notifications: <NotificationsView />,
    bmi: <BmiView />,
    profile: <ProfileScreen navigate={navigate} />,
    'health-intake-edit': <ProfileHealthIntakeEditScreen onBack={() => setRoute({name: 'profile', params: null})} />,
    contacts: <ContactsView />,
    tips: <TipsView />,
    chat: <ChatView />,
    packages: <PackagesView />,
    feedback: <FeedbackView />,
    about: <StaticView title="About Us" text="Yoga De Temple helps you build a calmer, stronger daily practice through guided movement and mindful support." />,
    privacy: <StaticView title="Privacy Policy" text="Your account and wellness data are handled through the Yoga De Temple API and used to provide your requested services." />,
    terms: <StaticView title="Terms & Conditions" text="Use the Yoga De Temple service responsibly and follow instructor guidance during every session." />,
  };

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right']}>
      <View style={shell.main}>{current[route.name] || current.home}</View>
      <View style={[shell.tabs, {paddingBottom: Math.max(insets.bottom, 8)}]}>
        {[['home', 'Home', 'home-variant-outline'], ['notifications', 'Notifications', 'bell-outline'], ['bmi', 'BMI', 'chart-bell-curve-cumulative'], ['profile', 'Profile', 'account-outline']].map(([key, label, icon]) => (
          <Pressable key={key} accessibilityRole="tab" accessibilityLabel={label} style={shell.tab} onPress={() => navigate(key)}>
            <Icon name={icon} size={26} color={route.name === key ? colors.purple : colors.muted} />
            <Text style={[shell.tabText, route.name === key && shell.tabTextActive]} allowFontScaling maxFontSizeMultiplier={1.3}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      {showFloatingMenu ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open menu"
          style={[shell.menuButton, {top: insets.top + 10}]}
          onPress={openMenu}
        >
          <Icon name="menu" size={29} color={colors.text} />
        </Pressable>
      ) : null}
      <Drawer visible={drawer} close={() => setDrawer(false)} navigate={navigate} />
    </SafeAreaView>
  );
}

const shell = {
  main: {flex: 1},
  overlay: {flex: 1, backgroundColor: 'rgba(3, 1, 17, .72)'},
  dismiss: {position: 'absolute', top: 0, right: 0, bottom: 0, left: 0},
  drawer: {width: '73%', height: '100%', backgroundColor: '#0D052A', borderRightColor: colors.line, borderRightWidth: 1},
  avatar: {width: 82, height: 82, borderRadius: 41, backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center', marginTop: 12, marginBottom: 16},
  avatarImage: {width: 82, height: 82, borderRadius: 41, borderWidth: 2, borderColor: colors.purple, marginTop: 12, marginBottom: 16},
  userName: {color: colors.text, fontSize: 25, fontWeight: '700'},
  email: {color: colors.muted, fontSize: 15, marginTop: 6},
  rule: {height: 1, backgroundColor: '#241543', marginVertical: 24},
  drawerItem: {height: 58, borderRadius: 28, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 6},
  activeItem: {backgroundColor: '#230657'},
  drawerIcon: {width: 38},
  drawerText: {color: colors.muted, fontSize: 16},
  exit: {borderTopColor: '#241543', borderTopWidth: 1, paddingTop: 22, flexDirection: 'row', alignItems: 'center', gap: 12},
  exitText: {color: '#FF6969', fontSize: 17, fontWeight: '700'},
  tabs: {minHeight: 76, backgroundColor: 'rgba(9, 4, 31, .98)', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopColor: '#332254', borderTopWidth: 1, paddingTop: 8},
  tab: {alignItems: 'center', width: '25%'},
  tabText: {color: colors.muted, fontSize: 11, marginTop: 3},
  tabTextActive: {color: colors.purple},
  menuButton: {position: 'absolute', left: 20, width: 54, height: 54, borderRadius: 17, backgroundColor: '#2B2345', alignItems: 'center', justifyContent: 'center', zIndex: 20},
};