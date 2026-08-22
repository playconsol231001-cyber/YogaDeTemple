import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {api} from '../../services/api';
import {buildInitialForm} from './constants';

const HealthIntakeFormContext = createContext(null);

export function HealthIntakeFormProvider({session, editMode = false, children}) {
  const [form, setForm] = useState(() => buildInitialForm(session, session?.profile?.health_intake_form || {}));
  const [step, setStep] = useState(1);
  const [ready, setReady] = useState(!editMode);

  useEffect(() => {
    if (!editMode || !session?.token) {
      setReady(true);
      return;
    }

    let active = true;
    Promise.allSettled([api.getHealthIntake(session.token), api.getUser(session.token)])
      .then(([healthResult, userResult]) => {
        if (!active) return;
        const healthData =
          healthResult.status === 'fulfilled' && healthResult.value?.data
            ? healthResult.value.data
            : userResult.status === 'fulfilled'
              ? userResult.value?.data?.health_intake_form
              : null;
        const latestSession = {
          ...session,
          profile: userResult.status === 'fulfilled' ? userResult.value?.data || session.profile : session.profile,
        };
        setForm(buildInitialForm(latestSession, healthData || {}));
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, [editMode, session?.token]);

  const updateField = (key, value) => setForm(current => ({...current, [key]: value}));
  const toggleCondition = key =>
    setForm(current => ({
      ...current,
      conditions: {...current.conditions, [key]: !current.conditions[key]},
    }));

  const value = useMemo(
    () => ({form, setForm, updateField, toggleCondition, step, setStep, ready}),
    [form, step, ready],
  );

  if (!ready) return null;

  return <HealthIntakeFormContext.Provider value={value}>{children}</HealthIntakeFormContext.Provider>;
}

export function useHealthIntakeForm() {
  const ctx = useContext(HealthIntakeFormContext);
  if (!ctx) throw new Error('useHealthIntakeForm must be used within HealthIntakeFormProvider');
  return ctx;
}
