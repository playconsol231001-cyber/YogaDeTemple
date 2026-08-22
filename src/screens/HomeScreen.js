import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Pressable, ScrollView, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {api} from '../services/api';
import {useAuth} from '../context/AuthContext';
import {colors, styles} from '../theme';

export default function HomeScreen() {
  const {session} = useAuth(); const [data, setData] = useState(null); const [error, setError] = useState('');
  useEffect(() => { api.getHomeData().then(result => setData(result.data || {})).catch(e => setError(e.message)); }, []);
  if (!data && !error) return <SafeAreaView style={[styles.screen, {justifyContent: 'center'}]}><ActivityIndicator color={colors.purple} /></SafeAreaView>;
  const tip = data?.tip_of_day;
  return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.content}><Text style={styles.brand}>YOGA DE TEMPLE</Text><Text style={{color: colors.muted, fontSize: 17}}>Welcome back,</Text><Text style={{color: colors.text, fontSize: 34, fontWeight: '700', marginBottom: 24}}>{session.profile.name || 'Yogi'}</Text><View style={styles.panel}><Text style={{color: colors.purple, fontSize: 18, fontWeight: '700'}}>{tip?.name || 'Daily practice'}</Text><Text style={{color: colors.text, fontSize: 20, lineHeight: 29, marginTop: 12}}>{tip?.content || 'Take a mindful moment to connect with your breath today.'}</Text></View><Text style={{color: colors.text, fontSize: 26, fontWeight: '700', marginTop: 30, marginBottom: 16}}>Explore your practice</Text>{error ? <Text style={styles.error}>{error}</Text> : (data.goals || []).map(goal => <View key={goal.id} style={[styles.field, {justifyContent: 'center'}]}><Text style={{color: colors.text, fontSize: 17}}>{goal.name}</Text></View>)}<Pressable style={[styles.button, {marginTop: 28}]}><Text style={styles.buttonText}>View Exercises</Text></Pressable></ScrollView></SafeAreaView>;
}