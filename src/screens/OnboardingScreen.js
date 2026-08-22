import React from 'react';
import GenderScreen from './onboarding/GenderScreen';
import AgeScreen from './onboarding/AgeScreen';
import HeightScreen from './onboarding/HeightScreen';
import WeightScreen from './onboarding/WeightScreen';

export default function OnboardingScreen({step}) {
  switch (step) {
    case 'gender':
      return <GenderScreen />;
    case 'age':
      return <AgeScreen />;
    case 'height':
      return <HeightScreen />;
    case 'weight':
      return <WeightScreen />;
    default:
      return <GenderScreen />;
  }
}
