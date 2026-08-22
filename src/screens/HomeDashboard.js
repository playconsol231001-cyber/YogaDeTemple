import React, {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  PixelRatio,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../context/AuthContext';
import {api, API_BASE_URL} from '../services/api';

const C = {
  bg: '#0B0624',
  text: '#FFFFFF',
  muted: '#AAA2C2',
  purple: '#9B4DFF',
  line: '#51446D',
};

const fallbackBanner = require('../assets/images/Bnner1.png');
const imageUrl = value => (value ? (value.startsWith('http') ? value : `${API_BASE_URL}/${value}`) : null);

function useResponsiveLayout(width) {
  const fontScale = PixelRatio.getFontScale();
  const cappedScale = Math.min(fontScale, Platform.OS === 'ios' ? 1.45 : 1.35);
  const fs = size => Math.round(size * cappedScale);
  const pad = Math.max(20, Math.min(32, Math.round(width * 0.055)));
  const contentWidth = width - pad * 2;
  const menuSize = Math.max(50, Math.min(58, Math.round(width * 0.145)));
  const actionSize = Math.max(50, Math.min(58, Math.round(width * 0.145)));
  const bannerHeight = Math.max(190, Math.min(280, Math.round(contentWidth * 0.54)));
  const exerciseWidth = Math.max(168, Math.min(230, Math.round(contentWidth * 0.62)));
  return {fs, pad, contentWidth, menuSize, actionSize, bannerHeight, exerciseWidth, cappedScale};
}

export default function HomeDashboard({onOpenMenu}) {
  const navigation = useNavigation();
  const {session} = useAuth();
  const {width} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const layout = useResponsiveLayout(width);

  const [home, setHome] = useState(null);
  const [dailyTip, setDailyTip] = useState(null);
  const [batches, setBatches] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.allSettled([api.getHomeData(), api.getTipOfDay(), api.getBatches(session.token), api.getExercises()])
      .then(([homeResult, tipResult, batchResult, exerciseResult]) => {
        if (!active) return;

        const homeData = homeResult.status === 'fulfilled' ? homeResult.value.data || {} : {};
        setHome(homeData);
        setDailyTip(
          tipResult.status === 'fulfilled'
            ? tipResult.value.data || homeData.tip_of_day || null
            : homeData.tip_of_day || null,
        );
        setBatches(batchResult.status === 'fulfilled' ? batchResult.value.data || [] : []);
        setExercises(
          exerciseResult.status === 'fulfilled'
            ? (exerciseResult.value.data || []).flatMap(category => category.excersises || []).slice(0, 10)
            : [],
        );

        const failedRequest = [homeResult, tipResult, batchResult, exerciseResult].find(r => r.status === 'rejected');
        if (failedRequest) setError(failedRequest.reason?.message || 'Some home content could not be loaded');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [session.token]);

  const filteredExercises = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? exercises.filter(item => item.name?.toLowerCase().includes(query)) : exercises;
  }, [exercises, search]);

  const tip = dailyTip;
  const currentDay = new Intl.DateTimeFormat('en-US', {weekday: 'long'}).format(new Date());
  const banner = home?.carousels?.[0];
  const avatar = session?.profile?.image ? imageUrl(session.profile.image) : null;
  const userName = session?.profile?.name || 'Yogi';
  const upcomingBatch = batches[0];

  const bannerTitle = banner?.title || upcomingBatch?.title || 'Start your online yoga journey today';
  const bannerDescription = banner?.description || upcomingBatch?.description || 'Experience guided online yoga classes';
  const bannerImage = banner?.image ? imageUrl(banner.image) : null;

  if (loading && !home && !error) {
    return (
      <View style={s.loading}>
        <ActivityIndicator size="large" color={C.purple} />
      </View>
    );
  }

  return (
    <ScrollView
      style={s.screen}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[s.content, {paddingHorizontal: layout.pad, paddingTop: Math.max(insets.top + 8, 12), paddingBottom: 28 + insets.bottom}]}
    >
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open menu"
          onPress={onOpenMenu}
          style={[s.menuButton, {width: layout.menuSize, height: layout.menuSize, borderRadius: Math.round(layout.menuSize * 0.32)}]}
        >
          <Icon name="menu" size={Math.round(26 * layout.cappedScale)} color={C.text} />
        </Pressable>

        <View style={s.headerCopy}>
          <Text style={[s.welcome, {fontSize: layout.fs(15)}]} allowFontScaling maxFontSizeMultiplier={1.45}>
            Welcome Back,
          </Text>
          <Text
            style={[s.name, {fontSize: layout.fs(28)}]}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            allowFontScaling
            maxFontSizeMultiplier={1.45}
          >
            {userName}
          </Text>
        </View>

        <View style={s.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            onPress={() => navigation.navigate('Notifications')}
            style={[s.actionButton, {width: layout.actionSize, height: layout.actionSize, borderRadius: Math.round(layout.actionSize * 0.32)}]}
          >
            <Icon name="bell-outline" size={Math.round(25 * layout.cappedScale)} color={C.text} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={() => navigation.navigate('Profile')}>
            {avatar ? (
              <Image
                source={{uri: avatar}}
                style={[s.profileImage, {width: layout.actionSize, height: layout.actionSize, borderRadius: Math.round(layout.actionSize * 0.32)}]}
              />
            ) : (
              <View style={[s.profileFallback, {width: layout.actionSize, height: layout.actionSize, borderRadius: Math.round(layout.actionSize * 0.32)}]}>
                <Text style={[s.profileInitial, {fontSize: layout.fs(22)}]}>{userName[0]?.toUpperCase()}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      <View style={[s.searchBox, {minHeight: Math.max(56, layout.fs(58))}]}>
        <Icon name="magnify" size={Math.round(26 * layout.cappedScale)} color={C.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search for zen, yoga or poses..."
          placeholderTextColor={C.muted}
          style={[s.searchInput, {fontSize: layout.fs(16)}]}
          allowFontScaling
          maxFontSizeMultiplier={1.4}
        />
        <Icon name="creation" size={Math.round(24 * layout.cappedScale)} color="#C59AFF" />
      </View>

      <View style={[s.tipCard, {minHeight: Math.max(200, layout.fs(210))}]}>
        <View style={s.tipHeading}>
          <View style={[s.spark, {width: layout.fs(54), height: layout.fs(54), borderRadius: layout.fs(27)}]}>
            <Icon name="creation" size={Math.round(28 * layout.cappedScale)} color={C.text} />
          </View>
          <Text style={[s.tipDay, {fontSize: layout.fs(24)}]} numberOfLines={1} allowFontScaling maxFontSizeMultiplier={1.4}>
            {tip?.name || currentDay}
          </Text>
        </View>
        <Text style={[s.tipText, {fontSize: layout.fs(17), lineHeight: layout.fs(27)}]} allowFontScaling maxFontSizeMultiplier={1.4}>
          {tip?.content || 'Take a mindful moment to connect with your breath today.'}
        </Text>
        <View pointerEvents="none" style={s.tipDecoration}>
          <View style={s.dotLarge} />
          <View style={s.dotSmall} />
        </View>
      </View>

      <View style={s.sectionHeader}>
        <Text style={[s.sectionTitle, {fontSize: layout.fs(22)}]} allowFontScaling maxFontSizeMultiplier={1.4}>
          Upcoming Sessions
        </Text>
        <Pressable onPress={() => navigation.navigate('Batches')}>
          <Text style={[s.viewAll, {fontSize: layout.fs(15)}]} allowFontScaling maxFontSizeMultiplier={1.4}>
            View All
          </Text>
        </Pressable>
      </View>

      <Pressable style={[s.bannerCard, {height: layout.bannerHeight}]} onPress={() => navigation.navigate('Batches')}>
        <Image source={bannerImage ? {uri: bannerImage} : fallbackBanner} style={s.bannerImage} resizeMode="cover" />
        <View style={s.bannerShade} />
        <View style={s.bannerCopy}>
          <Text style={[s.bannerTitle, {fontSize: layout.fs(16), lineHeight: layout.fs(22)}]} numberOfLines={3} allowFontScaling maxFontSizeMultiplier={1.35}>
            {bannerTitle}
          </Text>
          <Text style={[s.bannerDescription, {fontSize: layout.fs(12)}]} numberOfLines={2} allowFontScaling maxFontSizeMultiplier={1.35}>
            {bannerDescription}
          </Text>
        </View>
        <View style={s.joinButton}>
          <Text style={[s.joinText, {fontSize: layout.fs(15)}]} allowFontScaling maxFontSizeMultiplier={1.3}>
            Join Now
          </Text>
        </View>
      </Pressable>

      <View style={s.sectionHeader}>
        <Text style={[s.sectionTitle, {fontSize: layout.fs(22)}]} allowFontScaling maxFontSizeMultiplier={1.4}>
          Popular Exercises
        </Text>
        <Pressable onPress={() => navigation.navigate('Exercises')}>
          <Text style={[s.viewAll, {fontSize: layout.fs(15)}]} allowFontScaling maxFontSizeMultiplier={1.4}>
            View All
          </Text>
        </Pressable>
      </View>

      {error ? <Text style={[s.error, {fontSize: layout.fs(14)}]}>{error}</Text> : null}

      {filteredExercises.length === 0 ? (
        <Text style={[s.emptyText, {fontSize: layout.fs(15)}]}>No exercises available right now.</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.exerciseRow}>
          {filteredExercises.map((exercise, index) => {
            const imageHeight = Math.round(layout.exerciseWidth * 0.68);
            return (
              <Pressable
                key={exercise.id || index}
                style={[s.exerciseCard, {width: layout.exerciseWidth}]}
                onPress={() => navigation.navigate('Exercises')}
              >
                <Image
                  source={imageUrl(exercise.image) ? {uri: imageUrl(exercise.image)} : fallbackBanner}
                  style={[s.exerciseImage, {height: imageHeight}]}
                  resizeMode="cover"
                />
                <View style={[s.playButton, {top: imageHeight - 56}]}>
                  <Icon name="play" size={Math.round(20 * layout.cappedScale)} color={C.text} />
                </View>
                <Text numberOfLines={1} style={[s.exerciseName, {fontSize: layout.fs(15)}]} allowFontScaling maxFontSizeMultiplier={1.35}>
                  {exercise.name || 'Yoga practice'}
                </Text>
                <Text numberOfLines={1} style={[s.exerciseMeta, {fontSize: layout.fs(12)}]} allowFontScaling maxFontSizeMultiplier={1.35}>
                  {exercise.instructor || 'Yoga De Temple'}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </ScrollView>
  );
}

const s = {
  screen: {flex: 1, backgroundColor: C.bg},
  loading: {flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center'},
  content: {flexGrow: 1},
  header: {flexDirection: 'row', alignItems: 'center', marginBottom: 26, gap: 12},
  menuButton: {backgroundColor: '#2B2345', borderColor: C.line, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0},
  headerCopy: {flex: 1, minWidth: 0, paddingRight: 4},
  welcome: {color: C.muted, marginBottom: 2},
  name: {color: C.text, fontWeight: '700'},
  headerActions: {flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 0},
  actionButton: {backgroundColor: '#2B2345', borderColor: C.line, borderWidth: 1, alignItems: 'center', justifyContent: 'center'},
  profileImage: {borderWidth: 1, borderColor: C.line},
  profileFallback: {backgroundColor: C.purple, alignItems: 'center', justifyContent: 'center'},
  profileInitial: {color: C.text, fontWeight: '700'},
  searchBox: {borderRadius: 22, backgroundColor: '#30264A', borderColor: '#62567D', borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 38, gap: 8},
  searchInput: {flex: 1, color: C.text, minWidth: 0, paddingVertical: Platform.OS === 'ios' ? 12 : 8},
  tipCard: {borderRadius: 24, padding: 22, paddingBottom: 26, backgroundColor: '#7C43C9', overflow: 'hidden', marginBottom: 40},
  tipHeading: {flexDirection: 'row', alignItems: 'center', gap: 12},
  spark: {backgroundColor: '#FFB900', alignItems: 'center', justifyContent: 'center', flexShrink: 0},
  tipDay: {color: C.text, fontWeight: '700', flexShrink: 1},
  tipText: {color: C.text, fontStyle: 'italic', marginTop: 16, paddingRight: 8},
  tipDecoration: {position: 'absolute', right: -10, top: 18, width: 92, height: 160},
  dotLarge: {position: 'absolute', right: 10, bottom: 0, width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255, 182, 44, .22)'},
  dotSmall: {position: 'absolute', right: 18, top: 10, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255, 190, 0, .8)'},
  sectionHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, gap: 12},
  sectionTitle: {color: C.text, fontWeight: '700', flex: 1},
  viewAll: {color: '#C193FF', fontWeight: '600'},
  bannerCard: {borderRadius: 23, overflow: 'hidden', borderColor: '#4E3A72', borderWidth: 1, marginBottom: 40},
  bannerImage: {width: '100%', height: '100%'},
  bannerShade: {position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(26, 10, 67, .43)'},
  bannerCopy: {position: 'absolute', top: 28, right: 16, left: '42%', maxWidth: '56%'},
  bannerTitle: {color: C.text, fontWeight: '700', textTransform: 'uppercase'},
  bannerDescription: {color: '#D5C2F7', marginTop: 8},
  joinButton: {position: 'absolute', left: 24, bottom: 20, backgroundColor: '#1766D8', borderRadius: 18, paddingHorizontal: 20, paddingVertical: 12},
  joinText: {color: C.text, fontWeight: '700'},
  exerciseRow: {gap: 14, paddingBottom: 12},
  exerciseCard: {borderRadius: 20, overflow: 'hidden', backgroundColor: '#241744', paddingBottom: 12},
  exerciseImage: {width: '100%'},
  playButton: {position: 'absolute', right: 12, width: 44, height: 44, borderRadius: 14, backgroundColor: '#8A3FE0', alignItems: 'center', justifyContent: 'center'},
  exerciseName: {color: C.text, fontWeight: '700', marginHorizontal: 12, marginTop: 10},
  exerciseMeta: {color: C.muted, marginHorizontal: 12, marginTop: 4},
  error: {color: '#FF9DAB', marginBottom: 16},
  emptyText: {color: C.muted, marginBottom: 20},
};
