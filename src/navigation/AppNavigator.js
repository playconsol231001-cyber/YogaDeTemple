import React, {useCallback, useRef, useState} from 'react';
import {Pressable, View} from 'react-native';
import {NavigationContainer, getFocusedRouteNameFromRoute} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {DrawerProvider, useDrawer} from './DrawerContext';
import AppDrawer from './AppDrawer';
import {getFocusedRouteName, FLOATING_DRAWER_SCREENS} from './routes';
import HomeDashboard from '../screens/HomeDashboard';
import BatchesScreen from '../screens/sessions/BatchesScreen';
import BatchDetailScreen from '../screens/sessions/BatchDetailScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ProfileHealthIntakeEditScreen from '../screens/profile/ProfileHealthIntakeEditScreen';
import ProfileRefineScreen from '../screens/profile/refine/ProfileRefineScreen';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';
import BMIScreen from '../screens/bmi/BMIScreen';
import MyBookingsScreen from '../screens/bookings/MyBookingsScreen';
import EmergencyContactsScreen from '../screens/contacts/EmergencyContactsScreen';
import YogaTipsScreen from '../screens/tips/YogaTipsScreen';
import SupportChatScreen from '../screens/chat/SupportChatScreen';
import VideoPackagesScreen from '../screens/packages/VideoPackagesScreen';
import FeedbackScreen from '../screens/feedback/FeedbackScreen';
import StaticContentScreen from '../screens/static/StaticContentScreen';
import {ExercisesView} from '../screens/FeatureScreens';

const C = {
  bg: '#0B0624',
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  tabBg: 'rgba(9, 4, 31, .98)',
  tabBorder: '#332254',
};

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const visibleTabBar = {
  backgroundColor: C.tabBg,
  borderTopColor: C.tabBorder,
  borderTopWidth: 1,
  minHeight: 76,
  paddingTop: 8,
};

const hiddenTabBar = {display: 'none'};

function HomeDashboardScreen() {
  const {openDrawer} = useDrawer();
  return <HomeDashboard onOpenMenu={openDrawer} />;
}

function ProfileMainScreen({navigation}) {
  return <ProfileScreen navigation={navigation} />;
}

function ProfileRefineScreenWrapper({navigation}) {
  return <ProfileRefineScreen onBack={() => navigation.goBack()} />;
}

function ProfileEditScreen({navigation}) {
  return <ProfileHealthIntakeEditScreen onBack={() => navigation.goBack()} />;
}

function BookingsScreen({navigation}) {
  return <MyBookingsScreen onBack={() => navigation.goBack()} />;
}

function ContactsScreen({navigation}) {
  return <EmergencyContactsScreen onBack={() => navigation.goBack()} />;
}

function TipsScreen({navigation}) {
  return <YogaTipsScreen onBack={() => navigation.goBack()} />;
}

function ChatScreen({navigation}) {
  return <SupportChatScreen onBack={() => navigation.goBack()} />;
}

function PackagesScreen({navigation}) {
  return <VideoPackagesScreen onBack={() => navigation.goBack()} />;
}

function FeedbackScreenWrapper({navigation}) {
  return <FeedbackScreen onBack={() => navigation.goBack()} />;
}

function AboutScreen({navigation, route}) {
  return (
    <StaticContentScreen
      title={route.params.title}
      text={route.params.text}
      onBack={() => navigation.goBack()}
    />
  );
}

function PrivacyScreen({navigation, route}) {
  return (
    <StaticContentScreen
      title={route.params.title}
      text={route.params.text}
      onBack={() => navigation.goBack()}
    />
  );
}

function TermsScreen({navigation, route}) {
  return (
    <StaticContentScreen
      title={route.params.title}
      text={route.params.text}
      onBack={() => navigation.goBack()}
    />
  );
}

function HomeStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false, animation: 'slide_from_right'}}>
      <Stack.Screen name="HomeMain" component={HomeDashboardScreen} />
      <Stack.Screen name="Batches" component={BatchesScreen} />
      <Stack.Screen name="BatchDetail" component={BatchDetailScreen} />
      <Stack.Screen name="Exercises" component={ExercisesView} />
    </Stack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false, animation: 'slide_from_right'}}>
      <Stack.Screen name="ProfileMain" component={ProfileMainScreen} />
      <Stack.Screen name="ProfileRefine" component={ProfileRefineScreenWrapper} />
      <Stack.Screen name="HealthIntakeEdit" component={ProfileEditScreen} />
    </Stack.Navigator>
  );
}

function TabNavigator() {
  const insets = useSafeAreaInsets();
  const tabStyle = {...visibleTabBar, paddingBottom: Math.max(insets.bottom, 8)};

  const stackTabOptions = route => {
    const focused = getFocusedRouteNameFromRoute(route);
    const show = !focused || focused === 'HomeMain' || focused === 'ProfileMain';
    return {tabBarStyle: show ? tabStyle : hiddenTabBar};
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.purple,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: tabStyle,
        tabBarLabelStyle: {fontSize: 11, marginTop: 3},
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={({route}) => ({
          ...stackTabOptions(route),
          tabBarIcon: ({color, size}) => <Icon name="home-variant-outline" size={size} color={color} />,
        })}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          tabBarIcon: ({color, size}) => <Icon name="bell-outline" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="BMI"
        component={BMIScreen}
        options={{
          tabBarIcon: ({color, size}) => <Icon name="chart-bell-curve-cumulative" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStackNavigator}
        options={({route}) => ({
          ...stackTabOptions(route),
          tabBarIcon: ({color, size}) => <Icon name="account-outline" size={size} color={color} />,
        })}
      />
    </Tab.Navigator>
  );
}

function RootStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false, animation: 'slide_from_right'}}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="Bookings" component={BookingsScreen} />
      <Stack.Screen name="Contacts" component={ContactsScreen} />
      <Stack.Screen name="Tips" component={TipsScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Packages" component={PackagesScreen} />
      <Stack.Screen name="Feedback" component={FeedbackScreenWrapper} />
      <Stack.Screen
        name="About"
        component={AboutScreen}
        initialParams={{title: 'About Us', text: 'Yoga De Temple helps you build a calmer, stronger daily practice through guided movement and mindful support.'}}
      />
      <Stack.Screen
        name="Privacy"
        component={PrivacyScreen}
        initialParams={{title: 'Privacy Policy', text: 'Your account and wellness data are handled through the Yoga De Temple API and used to provide your requested services.'}}
      />
      <Stack.Screen
        name="Terms"
        component={TermsScreen}
        initialParams={{title: 'Terms & Conditions', text: 'Use the Yoga De Temple service responsibly and follow instructor guidance during every session.'}}
      />
    </Stack.Navigator>
  );
}

function FloatingMenuButton({visible}) {
  const {openDrawer} = useDrawer();
  const insets = useSafeAreaInsets();
  if (!visible) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open menu"
      onPress={openDrawer}
      style={[s.menuButton, {top: insets.top + 10}]}
    >
      <Icon name="menu" size={28} color={C.text} />
    </Pressable>
  );
}

function NavigationRoot() {
  const navigationRef = useRef(null);
  const [navState, setNavState] = useState(null);

  const focused = getFocusedRouteName(navState);
  const showFloatingMenu = FLOATING_DRAWER_SCREENS.includes(focused);

  const onStateChange = useCallback(state => {
    setNavState(state);
  }, []);

  return (
    <>
      <NavigationContainer ref={navigationRef} onStateChange={onStateChange}>
        <RootStackNavigator />
      </NavigationContainer>
      <FloatingMenuButton visible={showFloatingMenu} />
      <AppDrawer navigationRef={navigationRef} />
    </>
  );
}

export default function AppNavigator() {
  return (
    <DrawerProvider>
      <View style={s.root}>
        <NavigationRoot />
      </View>
    </DrawerProvider>
  );
}

const s = {
  root: {flex: 1, backgroundColor: C.bg},
  menuButton: {
    position: 'absolute',
    left: 20,
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: '#2B2345',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    borderColor: '#51446D',
    borderWidth: 1,
  },
};
