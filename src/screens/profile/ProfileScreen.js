import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Alert, RefreshControl, ScrollView, Text, View, useWindowDimensions} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {useAuth} from '../../context/AuthContext';
import {api} from '../../services/api';
import ProfileOverviewScreen from './ProfileOverviewScreen';
import ProfileLocationHealthScreen from './ProfileLocationHealthScreen';
import ProfileIntakeDetailScreen from './ProfileIntakeDetailScreen';
import ProfileWaiverScreen from './ProfileWaiverScreen';

const C = {
  bg: '#0B0624',
  purple: '#9B4DFF',
  error: '#FF9DAB',
  muted: '#AAA2C2',
};

export default function ProfileScreen({navigate}) {
  const {session, refreshProfile, logout} = useAuth();
  const {width} = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(session?.profile || {});

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setError('');
      try {
        const updated = await refreshProfile();
        if (active && updated) setProfile(updated);
      } catch (e) {
        if (active) {
          setError(e.message || 'Could not load profile data.');
          setProfile(session?.profile || {});
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [session?.token]);

  const onRefresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      const updated = await refreshProfile();
      if (updated) setProfile(updated);
    } catch (e) {
      setError(e.message || 'Could not load profile data.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleEditPhoto = () => {
    launchImageLibrary({mediaType: 'photo', quality: 0.8}, async response => {
      if (response.didCancel || response.errorCode) return;
      const asset = response.assets?.[0];
      if (!asset?.uri || !session?.token) return;
      try {
        setLoading(true);
        await api.updateUser(session.token, {
          image: {
            uri: asset.uri,
            type: asset.type || 'image/jpeg',
            name: asset.fileName || 'profile.jpg',
          },
        });
        const updated = await refreshProfile();
        if (updated) setProfile(updated);
      } catch (e) {
        Alert.alert('Upload failed', e.message || 'Could not update profile photo.');
      } finally {
        setLoading(false);
      }
    });
  };

  const handleEditProfile = () => {
    if (navigate) navigate('health-intake-edit');
  };

  const handleEditForm = () => {
    if (navigate) navigate('health-intake-edit');
  };

  const handleExitSession = () => {
    Alert.alert('Exit Session', 'Are you sure you want to log out?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Exit', style: 'destructive', onPress: logout},
    ]);
  };

  if (loading && !profile?.name) {
    return (
      <View style={s.loadingWrap}>
        <ActivityIndicator size="large" color={C.purple} />
        <Text style={s.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={[s.content, {maxWidth: Math.min(width, 560), alignSelf: 'center', width: '100%'}]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.purple} colors={[C.purple]} />}
    >
      {error ? <Text style={s.error}>{error}</Text> : null}

      <ProfileOverviewScreen profile={profile} onEditPhoto={handleEditPhoto} onEditProfile={handleEditProfile} />
      <ProfileLocationHealthScreen profile={profile} />
      <ProfileIntakeDetailScreen profile={profile} />
      <ProfileWaiverScreen profile={profile} onEditForm={handleEditForm} onExitSession={handleExitSession} />
    </ScrollView>
  );
}

const s = {
  screen: {flex: 1, backgroundColor: C.bg},
  content: {paddingBottom: 40},
  loadingWrap: {flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 14},
  loadingText: {color: C.muted, fontSize: 15},
  error: {color: C.error, textAlign: 'center', marginHorizontal: 24, marginTop: 58, marginBottom: 8, fontSize: 14},
};
