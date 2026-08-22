import React from 'react';
import {Image, View} from 'react-native';

const logo = require('../assets/images/YogaLogoWhite.png');

export default function BrandLogo({compact = false}) {
  return <View style={[styles.frame, compact ? styles.compactFrame : styles.fullFrame]}>
    <Image source={logo} resizeMode="contain" style={styles.image} />
  </View>;
}

const styles = {
  frame: {alignItems: 'center', justifyContent: 'center'},
  fullFrame: {width: 142, height: 176, alignSelf: 'center', marginBottom: 8},
  compactFrame: {width: 116, height: 132, alignSelf: 'center', marginBottom: 8},
  image: {width: '100%', height: '100%'},
};