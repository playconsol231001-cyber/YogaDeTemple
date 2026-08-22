import React, {useEffect, useMemo, useState} from 'react';
import {ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAuth} from '../context/AuthContext';
import {api, API_BASE_URL} from '../services/api';
import {colors} from '../theme';

const fallbackBanner = require('../assets/images/Bnner1.png');

const imageUrl = value => value ? (value.startsWith('http') ? value : `${API_BASE_URL}/${value}`) : null;

export default function HomeDashboard({navigate}) {
  const {session} = useAuth();
  const {width} = useWindowDimensions();
  const horizontalPadding = Math.max(24, Math.min(40, Math.round(width * 0.095)));
  const contentWidth = width - (horizontalPadding * 2);
  const bannerHeight = Math.max(178, Math.min(260, Math.round(contentWidth * 0.52)));
  const exerciseWidth = Math.max(178, Math.min(224, Math.round(contentWidth * 0.66)));
  const [home, setHome] = useState(null);
  const [dailyTip, setDailyTip] = useState(null);
  const [batches, setBatches] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.allSettled([api.getHomeData(), api.getTipOfDay(), api.getBatches(session.token), api.getExercises()])
      .then(([homeResult, tipResult, batchResult, exerciseResult]) => {
        const homeData = homeResult.status === 'fulfilled' ? homeResult.value.data || {} : {};
        setHome(homeData);
        setDailyTip(tipResult.status === 'fulfilled' ? tipResult.value.data || homeData.tip_of_day || null : homeData.tip_of_day || null);
        setBatches(batchResult.status === 'fulfilled' ? batchResult.value.data || [] : []);
        setExercises(exerciseResult.status === 'fulfilled' ? (exerciseResult.value.data || []).flatMap(category => category.excersises || []).slice(0, 8) : []);
        const failedRequest = [homeResult, tipResult, batchResult, exerciseResult].find(result => result.status === 'rejected');
        if (failedRequest) setError(failedRequest.reason?.message || 'Some home content could not be loaded');
      });
  }, [session.token]);

  const filteredExercises = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? exercises.filter(item => item.name?.toLowerCase().includes(query)) : exercises;
  }, [exercises, search]);

  if (!home && !error) return <View style={styles.loading}><ActivityIndicator size="large" color={colors.purple} /></View>;

  const tip = dailyTip;
  const currentDay = new Intl.DateTimeFormat('en-US', {weekday: 'long'}).format(new Date());
  const banner = home?.carousels?.[0];
  const avatar = session.profile.image ? imageUrl(session.profile.image) : null;

  return <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, {paddingHorizontal: horizontalPadding}]}>
    <View style={styles.header}>
      <View style={styles.headerCopy}><Text style={styles.welcome}>Welcome Back,</Text><Text style={styles.name}>{session.profile.name || 'Yogi'}</Text></View>
      <View style={styles.headerActions}><Pressable accessibilityLabel="Notifications" onPress={() => navigate('notifications')} style={styles.circleButton}><Icon name="bell-outline" size={27} color={colors.text} /></Pressable>{avatar ? <Image source={{uri: avatar}} style={styles.profileImage} /> : <View style={styles.profileFallback}><Text style={styles.profileInitial}>{(session.profile.name || 'Y')[0]}</Text></View>}</View>
    </View>

    <View style={styles.searchBox}><Icon name="magnify" size={29} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Search for zen, yoga or poses..." placeholderTextColor={colors.muted} style={styles.searchInput} /><Icon name="creation" size={26} color="#C59AFF" /></View>

    <View style={styles.tipCard}><View style={styles.tipHeading}><View style={styles.spark}><Icon name="creation" size={29} color={colors.text} /></View><Text style={styles.tipDay}>{tip?.name || currentDay}</Text></View><Text style={styles.tipText}>{tip?.content || 'Take a mindful moment to connect with your breath today.'}</Text><View pointerEvents="none" style={styles.tipDecoration}><View style={styles.dotLarge} /><View style={styles.dotSmall} /></View></View>

    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Upcoming Sessions</Text><Pressable onPress={() => navigate('batches')}><Text style={styles.viewAll}>View All</Text></Pressable></View>
    <Pressable style={[styles.bannerCard, {height: bannerHeight}]} onPress={() => navigate('batches')}><Image source={imageUrl(banner?.image) ? {uri: imageUrl(banner.image)} : fallbackBanner} style={styles.bannerImage} /><View style={styles.bannerShade} /><View style={styles.bannerCopy}><Text style={styles.bannerTitle}>{banner?.title || batches[0]?.title || 'Start your online yoga journey today'}</Text><Text style={styles.bannerDescription}>{banner?.description || 'Experience guided online yoga classes'}</Text></View><View style={styles.joinButton}><Text style={styles.joinText}>Join Now</Text></View></Pressable>

    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Popular Exercises</Text><Pressable onPress={() => navigate('exercises')}><Text style={styles.viewAll}>View All</Text></Pressable></View>
    {error ? <Text style={styles.error}>{error}</Text> : <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.exerciseRow}>{filteredExercises.map((exercise, index) => <Pressable key={exercise.id || index} style={[styles.exerciseCard, {width: exerciseWidth}]} onPress={() => navigate('exercises')}><Image source={imageUrl(exercise.image) ? {uri: imageUrl(exercise.image)} : fallbackBanner} style={[styles.exerciseImage, {height: Math.round(exerciseWidth * 0.68)}]} /><View style={[styles.playButton, {top: Math.round(exerciseWidth * 0.68) - 63}]}><Icon name="play" size={22} color={colors.text} /></View><Text numberOfLines={1} style={styles.exerciseName}>{exercise.name || 'Yoga practice'}</Text><Text numberOfLines={1} style={styles.exerciseMeta}>{exercise.instructor || 'Yoga De Temple'}</Text></Pressable>)}</ScrollView>}
  </ScrollView>;
}

const styles = {
  loading: {flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center'},
  content: {paddingTop: 64, paddingBottom: 34},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 29},
  headerCopy: {flex: 1, minWidth: 0}, welcome: {color: colors.muted, fontSize: 15, marginBottom: 3}, name: {color: colors.text, fontSize: 28, fontWeight: '700'},
  headerActions: {flexDirection: 'row', alignItems: 'center', gap: 18}, circleButton: {width: 58, height: 58, borderRadius: 19, backgroundColor: '#2B2345', borderColor: '#51446D', borderWidth: 1, alignItems: 'center', justifyContent: 'center'}, profileImage: {width: 58, height: 58, borderRadius: 20}, profileFallback: {width: 58, height: 58, borderRadius: 20, backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center'}, profileInitial: {color: colors.text, fontSize: 24, fontWeight: '700'},
  searchBox: {minHeight: 60, borderRadius: 22, backgroundColor: '#30264A', borderColor: '#62567D', borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 17, marginBottom: 42}, searchInput: {flex: 1, color: colors.text, fontSize: 16, marginHorizontal: 9, minWidth: 0},
  tipCard: {minHeight: 210, borderRadius: 24, padding: 22, paddingBottom: 27, backgroundColor: '#7C43C9', overflow: 'hidden', marginBottom: 45}, tipHeading: {flexDirection: 'row', alignItems: 'center'}, spark: {width: 54, height: 54, borderRadius: 27, backgroundColor: '#FFB900', alignItems: 'center', justifyContent: 'center', marginRight: 12}, tipDay: {color: colors.text, fontSize: 24, fontWeight: '700', flexShrink: 1}, tipText: {color: colors.text, fontSize: 17, fontStyle: 'italic', lineHeight: 27, marginTop: 18, paddingRight: 4}, tipDecoration: {position: 'absolute', right: -10, top: 18, width: 92, height: 160}, dotLarge: {position: 'absolute', right: 10, bottom: 0, width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255, 182, 44, .22)'}, dotSmall: {position: 'absolute', right: 18, top: 10, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255, 190, 0, .8)'},
  sectionHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18}, sectionTitle: {color: colors.text, fontSize: 22, fontWeight: '700'}, viewAll: {color: '#C193FF', fontSize: 15},
  bannerCard: {height: 240, borderRadius: 23, overflow: 'hidden', borderColor: '#4E3A72', borderWidth: 1, marginBottom: 45}, bannerImage: {width: '100%', height: '100%'}, bannerShade: {position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(26, 10, 67, .43)'}, bannerCopy: {position: 'absolute', top: 39, right: 18, width: '58%'}, bannerTitle: {color: colors.text, fontSize: 17, fontWeight: '700', lineHeight: 23, textTransform: 'uppercase'}, bannerDescription: {color: '#D5C2F7', fontSize: 12, marginTop: 8}, joinButton: {position: 'absolute', left: 28, bottom: 22, backgroundColor: '#1766D8', borderRadius: 18, paddingHorizontal: 21, paddingVertical: 13}, joinText: {color: colors.text, fontSize: 15, fontWeight: '700'},
  exerciseRow: {gap: 14, paddingBottom: 16}, exerciseCard: {borderRadius: 20, overflow: 'hidden', backgroundColor: '#241744', paddingBottom: 13}, exerciseImage: {width: '100%'}, playButton: {position: 'absolute', right: 13, width: 44, height: 44, borderRadius: 14, backgroundColor: '#8A3FE0', alignItems: 'center', justifyContent: 'center'}, exerciseName: {color: colors.text, fontSize: 15, fontWeight: '700', marginHorizontal: 13, marginTop: 11}, exerciseMeta: {color: colors.muted, fontSize: 12, marginHorizontal: 13, marginTop: 4}, error: {color: '#FF9DAB', marginBottom: 20},
};