export type RootStackParamList = {
  LanguageSelection: undefined;
  WelcomeIntro: undefined;
  Register: undefined;
  Login: undefined;
  OtpVerification: { destination: string };
  EmailVerification: { email: string };
  ForgotPassword: undefined;
  ResetPassword: undefined;
  Onboarding: undefined;
  HomeDashboard: undefined;
  SchemeDiscovery: undefined;
  SchemeDetail: { schemeId: string };
  SavedSchemes: undefined;
  LanguageSettings: undefined;
};
