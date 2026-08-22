import React from 'react';
import {useAuth} from '../context/AuthContext';
import HealthIntakeWizard from './healthIntake/HealthIntakeWizard';

export default function HealthIntakeScreen() {
  const {skipHealthIntake} = useAuth();
  return <HealthIntakeWizard editMode={false} onCancel={skipHealthIntake} />;
}
