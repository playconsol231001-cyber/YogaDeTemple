import React from 'react';
import HealthIntakeWizard from '../healthIntake/HealthIntakeWizard';

export default function ProfileHealthIntakeEditScreen({onBack}) {
  return <HealthIntakeWizard editMode onComplete={onBack} onCancel={onBack} />;
}
