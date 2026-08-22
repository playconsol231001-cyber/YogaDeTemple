import React from 'react';
import {Text} from 'react-native';

export default function MaterialCommunityIcons({name, size = 24, color = '#FFFFFF', style}) {
  return <Text accessibilityLabel={name} style={[{fontSize: size, color}, style]}>+</Text>;
}