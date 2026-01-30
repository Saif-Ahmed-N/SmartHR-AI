import React, { createContext, useState, useContext, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const SmartHRContext = createContext();

const INITIAL_STATE = {
  recruitment: { formData: { title: '', location: '', experience: '' }, generatedJob: null, loading: false },
  ats: { jobs: [], selectedJobId: '', candidates: [], loading: false, emailPreview: null },
  comm: { recipient: '', topic: '', generatedEmail: '' },
  onboarding: { role: '', department: '', checklist: '' }
};

export const SmartHRProvider = ({ children }) => {
  const [recruitmentState, setRecruitmentState] = useState(INITIAL_STATE.recruitment);
  const [atsState, setAtsState] = useState(INITIAL_STATE.ats);
  const [commState, setCommState] = useState(INITIAL_STATE.comm);
  const [onboardingState, setOnboardingState] = useState(INITIAL_STATE.onboarding);

  const resetState = useCallback(() => {
    setRecruitmentState(INITIAL_STATE.recruitment);
    setAtsState(INITIAL_STATE.ats);
    setCommState(INITIAL_STATE.comm);
    setOnboardingState(INITIAL_STATE.onboarding);
  }, []);

  return (
    <SmartHRContext.Provider value={{
      recruitmentState, setRecruitmentState,
      atsState, setAtsState,
      commState, setCommState,
      onboardingState, setOnboardingState,
      resetState
    }}>
      {children}
    </SmartHRContext.Provider>
  );
};
export const useSmartHR = () => useContext(SmartHRContext);