import React, {useState} from 'react';
import {Pressable, ScrollView, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {colors, styles} from '../theme';
import BrandLogo from '../components/BrandLogo';

export default function AuthScreen() {
  const {login, signup, busy, error} = useAuth();
  const [registering, setRegistering] = useState(false);
  const [values, setValues] = useState({name: '', email: '', mobile: '', password: '', country: 'Philippines'});
  const update = (key, value) => setValues(current => ({...current, [key]: value}));
  const submit = () => registering ? signup(values) : login(values.email, values.password);
  return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.content}>
    <BrandLogo />
    <View style={styles.panel}>
      <Text style={styles.title}>{registering ? 'Create Your Account' : 'Welcome Back'}</Text>
      <Text style={styles.subtitle}>{registering ? 'Begin your mindful movement journey' : 'Sign in to continue your journey'}</Text>
      {registering && <TextInput placeholder="Full Name" placeholderTextColor={colors.muted} style={styles.field} value={values.name} onChangeText={v => update('name', v)} />}
      <TextInput placeholder="Email Address" placeholderTextColor={colors.muted} autoCapitalize="none" keyboardType="email-address" style={styles.field} value={values.email} onChangeText={v => update('email', v)} />
      {registering && <TextInput placeholder="Mobile Number" placeholderTextColor={colors.muted} keyboardType="phone-pad" style={styles.field} value={values.mobile} onChangeText={v => update('mobile', v)} />}
      {registering && <TextInput placeholder="Country" placeholderTextColor={colors.muted} style={styles.field} value={values.country} onChangeText={v => update('country', v)} />}
      <TextInput placeholder="Password" placeholderTextColor={colors.muted} secureTextEntry style={styles.field} value={values.password} onChangeText={v => update('password', v)} />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={styles.button} onPress={submit} disabled={busy}><Text style={styles.buttonText}>{busy ? 'Please wait...' : registering ? 'Create Account' : 'Login'}</Text></Pressable>
      <Pressable onPress={() => setRegistering(value => !value)}><Text style={styles.link}>{registering ? 'Already a member? Login' : 'New here? Create Account'}</Text></Pressable>
    </View>
  </ScrollView></SafeAreaView>;
}