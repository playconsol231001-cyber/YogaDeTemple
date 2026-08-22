import React from 'react';
import {useAuth} from '../../context/AuthContext';
import {HealthIntakeFormProvider, useHealthIntakeForm} from './HealthIntakeFormContext';
import Step1ParticipantScreen from './Step1ParticipantScreen';
import Step2HealthInfoScreen from './Step2HealthInfoScreen';
import Step3MedicalConditionsScreen from './Step3MedicalConditionsScreen';
import Step4WaiverScreen from './Step4WaiverScreen';
import Step5SubmitScreen from './Step5SubmitScreen';

function WizardSteps({editMode, onComplete, onCancel}) {
  const {step, setStep} = useHealthIntakeForm();
  const {skipHealthIntake} = useAuth();

  const goBack = () => {
    if (step > 1) setStep(step - 1);
    else if (editMode) onCancel?.();
    else skipHealthIntake();
  };

  const goNext = () => setStep(current => Math.min(5, current + 1));

  const handleCancel = () => {
    if (editMode) onCancel?.();
    else skipHealthIntake();
  };

  const handleComplete = () => {
    if (editMode) onComplete?.();
    // Initial flow: saveHealthIntake in step 5 already sets healthIntakeCompleted via AuthContext
  };

  switch (step) {
    case 1:
      return <Step1ParticipantScreen onBack={goBack} onNext={goNext} />;
    case 2:
      return <Step2HealthInfoScreen onBack={goBack} onNext={goNext} />;
    case 3:
      return <Step3MedicalConditionsScreen onBack={goBack} onNext={goNext} />;
    case 4:
      return <Step4WaiverScreen onBack={goBack} onNext={goNext} />;
    case 5:
      return (
        <Step5SubmitScreen
          onBack={goBack}
          onCancel={handleCancel}
          onComplete={handleComplete}
          editMode={editMode}
        />
      );
    default:
      return <Step1ParticipantScreen onBack={goBack} onNext={goNext} />;
  }
}

export default function HealthIntakeWizard({editMode = false, onComplete, onCancel}) {
  const {session} = useAuth();

  return (
    <HealthIntakeFormProvider session={session} editMode={editMode}>
      <WizardSteps editMode={editMode} onComplete={onComplete} onCancel={onCancel} />
    </HealthIntakeFormProvider>
  );
}
