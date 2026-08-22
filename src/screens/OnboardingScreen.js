import React, {useState} from 'react';
import {Pressable, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {colors, styles} from '../theme';
import BrandLogo from '../components/BrandLogo';

const config = {
  gender: {title: 'Tell us about yourself', label: 'Choose your gender', field: 'gender', options: ['male', 'female', 'other'], next: 'age'},
  age: {title: 'How old are you?', label: 'Age', field: 'age', next: 'height'},
  height: {title: 'What is your height?', label: 'Height in cm', field: 'height', next: 'weight'},
  weight: {title: 'What is your weight?', label: 'Weight in kg', field: 'weight', next: null},
};

export default function OnboardingScreen({step}) {
  const {saveOnboarding, busy, error} = useAuth();
  const item = config[step]; const [value, setValue] = useState('');
  const submit = selected => saveOnboarding(item.field, selected || value, item.next);
  return <SafeAreaView style={styles.screen}><View style={[styles.content, {flex: 1, justifyContent: 'center'}]}>
    <BrandLogo compact /><Text style={styles.title}>{item.title}</Text><Text style={styles.subtitle}>{item.label}</Text>
    {item.options ? <View>{item.options.map(option => <Pressable key={option} style={[styles.field, {justifyContent: 'center'}]} onPress={() => submit(option)}><Text style={{color: colors.text, fontSize: 17, textTransform: 'capitalize'}}>{option}</Text></Pressable>)}</View> : <TextInput autoFocus keyboardType="numeric" placeholder={item.label} placeholderTextColor={colors.muted} value={value} onChangeText={setValue} style={styles.field} />}
    {!!error && <Text style={styles.error}>{error}</Text>}
    {!item.options && <Pressable style={styles.button} onPress={() => submit()} disabled={busy}><Text style={styles.buttonText}>{busy ? 'Saving...' : 'Continue'}</Text></Pressable>}
    <Text style={styles.link}>Step {['gender', 'age', 'height', 'weight'].indexOf(step) + 1} of 4</Text>
  </View></SafeAreaView>;
}