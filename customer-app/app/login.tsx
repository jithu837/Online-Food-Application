import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react-native';
import { resendMobileOtp, sendMobileOtp, verifyMobileOtp } from '@/lib/api';
import {
  friendlyAuthError,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  trackEvent,
} from '@/lib/firebase';
import { useAppStore } from '@/store/useAppStore';
import { colors, fonts, shadows } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

type AuthMode = 'otp' | 'login' | 'signup' | 'reset';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();

  const authUser = useAppStore((s) => s.authUser);
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const continueAsGuest = useAppStore((s) => s.continueAsGuest);
  const showToast = useAppStore((s) => s.showToast);

  const [mode, setMode] = useState<AuthMode>(
    params.mode === 'signup'
      ? 'signup'
      : params.mode === 'login'
        ? 'login'
        : 'otp'
  );

  // Email / password state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // MSG91 Mobile OTP state
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (authUser) {
      router.replace('/(tabs)');
    }
  }, [authUser, router]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handleSendOtp = async () => {
    setError('');
    setInfo('');
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await sendMobileOtp(digits);
      haptics.success();
      setOtpSent(true);
      setResendCooldown(30);
      setInfo(`6-digit OTP sent to +${res.mobile}.`);
      trackEvent('otp_sent', { method: 'msg91' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send OTP right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError('');
    setInfo('');
    const digits = phone.replace(/\D/g, '');
    setSubmitting(true);
    try {
      await resendMobileOtp(digits);
      haptics.success();
      setResendCooldown(30);
      setInfo('A new OTP has been sent to your mobile number.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    setInfo('');
    const cleanOtp = otp.replace(/\D/g, '');
    if (cleanOtp.length < 4 || cleanOtp.length > 8) {
      setError('Please enter the 6-digit OTP sent to your phone.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await verifyMobileOtp(phone.replace(/\D/g, ''), cleanOtp, name.trim());
      haptics.success();
      const profile = {
        uid: res.user.uid,
        email: res.user.email || '',
        displayName: res.user.name,
        phone: res.user.phone,
        authProvider: 'msg91' as const,
      };
      setAuthUser(profile);
      trackEvent('login', { method: 'mobile_otp' });
      showToast({
        title: `Welcome, ${profile.displayName}`,
        subtitle: `Verified ${profile.phone}`,
        tone: 'sage',
      });
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (mode === 'otp') {
      if (otpSent) await handleVerifyOtp();
      else await handleSendOtp();
      return;
    }

    setError('');
    setInfo('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'reset') {
      setSubmitting(true);
      try {
        await sendPasswordReset(trimmedEmail);
        haptics.success();
        setInfo('Password reset link sent. Please check your inbox.');
      } catch (err) {
        setError(friendlyAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const user =
        mode === 'signup'
          ? await signUpWithEmail(name, trimmedEmail, password)
          : await signInWithEmail(trimmedEmail, password);
      haptics.success();
      setAuthUser({ ...user, authProvider: 'firebase' });
      showToast({
        title:
          mode === 'signup'
            ? `Welcome to CraveBite, ${user.displayName}`
            : `Welcome back, ${user.displayName}`,
        subtitle: user.email,
        tone: 'sage',
      });
      router.replace('/(tabs)');
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    setGooglePending(true);
    try {
      const user = await signInWithGoogle();
      haptics.success();
      setAuthUser({ ...user, authProvider: 'firebase' });
      showToast({
        title: `Welcome, ${user.displayName}`,
        subtitle: 'Signed in with Google',
        tone: 'sage',
      });
      router.replace('/(tabs)');
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setGooglePending(false);
    }
  };

  const handleGuest = () => {
    haptics.light();
    continueAsGuest();
    router.replace('/(tabs)');
  };

  const heading =
    mode === 'otp'
      ? otpSent
        ? 'Verify your number'
        : 'Sign in with mobile'
      : mode === 'signup'
        ? 'Create your account'
        : mode === 'reset'
          ? 'Reset password'
          : 'Welcome back';

  const subtitle =
    mode === 'otp'
      ? otpSent
        ? 'Enter the 6-digit verification code sent via SMS.'
        : 'We’ll send a one-time passcode to verify your phone.'
      : mode === 'signup'
        ? 'Join CraveBite Privé for faster checkout & synced orders.'
        : mode === 'reset'
          ? 'Enter your email and we’ll send a reset link.'
          : 'Sign in to explore curated kitchens & live order tracking.';

  const primaryLabel =
    mode === 'otp'
      ? otpSent
        ? 'Verify & Sign In'
        : 'Send OTP'
      : mode === 'signup'
        ? 'Create Account'
        : mode === 'reset'
          ? 'Send Reset Link'
          : 'Sign In';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: 22,
            paddingVertical: 28,
            alignItems: 'center',
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            entering={FadeInDown.duration(360)}
            style={{ width: '100%', maxWidth: 440 }}
          >
            {/* Brand Header */}
            <View className="items-center" style={{ marginBottom: 24 }}>
              <View
                className="items-center justify-center"
                style={[
                  shadows.card,
                  {
                    width: 60,
                    height: 60,
                    borderRadius: 20,
                    backgroundColor: colors.espresso,
                    borderWidth: 1,
                    borderColor: colors.bronzeMuted,
                    marginBottom: 14,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.serifItalic,
                    fontSize: 36,
                    lineHeight: 40,
                    color: colors.bronzeMuted,
                  }}
                >
                  C
                </Text>
              </View>

              <View className="flex-row items-center" style={{ gap: 6 }}>
                <Sparkles size={12} color={colors.bronze} strokeWidth={1.9} />
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 10.5,
                    letterSpacing: 1.8,
                    color: colors.bronze,
                    textTransform: 'uppercase',
                  }}
                >
                  CraveBite Privé
                </Text>
              </View>

              <Text
                style={{
                  fontFamily: fonts.serifBold,
                  fontSize: 38,
                  lineHeight: 42,
                  color: colors.textPrimary,
                  marginTop: 6,
                  textAlign: 'center',
                }}
              >
                {heading}
              </Text>
              <Text
                style={{
                  fontFamily: fonts.sans,
                  fontSize: 13.5,
                  lineHeight: 20,
                  color: colors.textSecondary,
                  marginTop: 6,
                  textAlign: 'center',
                  maxWidth: 340,
                }}
              >
                {subtitle}
              </Text>
            </View>

            {/* Luxury Auth Card */}
            <View
              className="rounded-3xl"
              style={[
                shadows.card,
                {
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  padding: 22,
                },
              ]}
            >
              {/* Mode Switcher */}
              {mode !== 'reset' ? (
                <View
                  className="flex-row rounded-full"
                  style={{
                    backgroundColor: colors.surfaceSubtle,
                    padding: 4,
                    borderWidth: 1,
                    borderColor: colors.border,
                    marginBottom: 18,
                  }}
                >
                  {(
                    [
                      { key: 'otp', label: 'Mobile OTP' },
                      { key: 'login', label: 'Email' },
                      { key: 'signup', label: 'Sign Up' },
                    ] as const
                  ).map((tab) => {
                    const active = mode === tab.key;
                    return (
                      <Pressable
                        key={tab.key}
                        onPress={() => {
                          haptics.selection();
                          setError('');
                          setInfo('');
                          setMode(tab.key);
                        }}
                        className="flex-1 items-center justify-center rounded-full"
                        style={{
                          height: 36,
                          backgroundColor: active ? colors.surface : 'transparent',
                          ...(active ? shadows.pill : {}),
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: active ? fonts.sansSemiBold : fonts.sansMedium,
                            fontSize: 12,
                            color: active ? colors.textPrimary : colors.textSecondary,
                          }}
                        >
                          {tab.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              {/* Inputs */}
              <View style={{ gap: 14 }}>
                {mode === 'otp' ? (
                  <>
                    <View>
                      <View className="flex-row items-center justify-between" style={{ marginBottom: 6 }}>
                        <Text
                          style={{
                            fontFamily: fonts.sansSemiBold,
                            fontSize: 11.5,
                            color: colors.textPrimary,
                          }}
                        >
                          Mobile Number
                        </Text>
                        {otpSent ? (
                          <Pressable
                            onPress={() => {
                              setOtpSent(false);
                              setOtp('');
                              setInfo('');
                              setError('');
                            }}
                          >
                            <Text
                              style={{
                                fontFamily: fonts.sansMedium,
                                fontSize: 11.5,
                                color: colors.bronze,
                              }}
                            >
                              Change number
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>
                      <View
                        className="flex-row items-center rounded-2xl"
                        style={{
                          backgroundColor: colors.background,
                          borderWidth: 1,
                          borderColor: colors.borderStrong,
                          paddingHorizontal: 14,
                          height: 48,
                          gap: 10,
                          opacity: otpSent ? 0.65 : 1,
                        }}
                      >
                        <Phone size={16} color={colors.textTertiary} strokeWidth={1.8} />
                        <Text
                          style={{
                            fontFamily: fonts.sansSemiBold,
                            fontSize: 13.5,
                            color: colors.textPrimary,
                            paddingRight: 8,
                            borderRightWidth: 1,
                            borderRightColor: colors.borderStrong,
                          }}
                        >
                          +91
                        </Text>
                        <TextInput
                          value={phone}
                          onChangeText={(t) => setPhone(t.replace(/[^\d\s]/g, '').slice(0, 12))}
                          placeholder="98765 43210"
                          placeholderTextColor={colors.textTertiary}
                          keyboardType="phone-pad"
                          editable={!otpSent}
                          onSubmitEditing={handleSubmit}
                          style={{
                            flex: 1,
                            fontFamily: fonts.sans,
                            fontSize: 14,
                            color: colors.textPrimary,
                            letterSpacing: 0.6,
                          }}
                        />
                      </View>
                    </View>

                    {otpSent ? (
                      <>
                        <View>
                          <View className="flex-row items-center justify-between" style={{ marginBottom: 6 }}>
                            <Text
                              style={{
                                fontFamily: fonts.sansSemiBold,
                                fontSize: 11.5,
                                color: colors.textPrimary,
                              }}
                            >
                              6-Digit OTP
                            </Text>
                            <Pressable
                              onPress={handleResendOtp}
                              disabled={resendCooldown > 0 || submitting}
                            >
                              <Text
                                style={{
                                  fontFamily: fonts.sansMedium,
                                  fontSize: 11.5,
                                  color: resendCooldown > 0 ? colors.textTertiary : colors.bronze,
                                }}
                              >
                                {resendCooldown > 0
                                  ? `Resend in ${resendCooldown}s`
                                  : 'Resend OTP'}
                              </Text>
                            </Pressable>
                          </View>
                          <View
                            className="flex-row items-center rounded-2xl"
                            style={{
                              backgroundColor: colors.background,
                              borderWidth: 1,
                              borderColor: colors.borderBronze,
                              paddingHorizontal: 14,
                              height: 48,
                              gap: 10,
                            }}
                          >
                            <ShieldCheck size={16} color={colors.bronze} strokeWidth={1.9} />
                            <TextInput
                              value={otp}
                              onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, 6))}
                              placeholder="• • • • • •"
                              placeholderTextColor={colors.textTertiary}
                              keyboardType="number-pad"
                              autoFocus
                              onSubmitEditing={handleSubmit}
                              style={{
                                flex: 1,
                                fontFamily: fonts.sansBold,
                                fontSize: 18,
                                letterSpacing: 6,
                                color: colors.textPrimary,
                              }}
                            />
                          </View>
                        </View>

                        <View>
                          <Text
                            style={{
                              fontFamily: fonts.sansSemiBold,
                              fontSize: 11.5,
                              color: colors.textPrimary,
                              marginBottom: 6,
                            }}
                          >
                            Your Name (optional for new accounts)
                          </Text>
                          <View
                            className="flex-row items-center rounded-2xl"
                            style={{
                              backgroundColor: colors.background,
                              borderWidth: 1,
                              borderColor: colors.borderStrong,
                              paddingHorizontal: 14,
                              height: 48,
                              gap: 10,
                            }}
                          >
                            <User size={16} color={colors.textTertiary} strokeWidth={1.8} />
                            <TextInput
                              value={name}
                              onChangeText={setName}
                              placeholder="Your full name"
                              placeholderTextColor={colors.textTertiary}
                              autoCapitalize="words"
                              style={{
                                flex: 1,
                                fontFamily: fonts.sans,
                                fontSize: 14,
                                color: colors.textPrimary,
                              }}
                            />
                          </View>
                        </View>
                      </>
                    ) : null}
                  </>
                ) : (
                  <>
                    {mode === 'signup' ? (
                      <View>
                        <Text
                          style={{
                            fontFamily: fonts.sansSemiBold,
                            fontSize: 11.5,
                            color: colors.textPrimary,
                            marginBottom: 6,
                          }}
                        >
                          Full Name
                        </Text>
                        <View
                          className="flex-row items-center rounded-2xl"
                          style={{
                            backgroundColor: colors.background,
                            borderWidth: 1,
                            borderColor: colors.borderStrong,
                            paddingHorizontal: 14,
                            height: 48,
                            gap: 10,
                          }}
                        >
                          <User size={16} color={colors.textTertiary} strokeWidth={1.8} />
                          <TextInput
                            value={name}
                            onChangeText={setName}
                            placeholder="Your full name"
                            placeholderTextColor={colors.textTertiary}
                            autoCapitalize="words"
                            style={{
                              flex: 1,
                              fontFamily: fonts.sans,
                              fontSize: 14,
                              color: colors.textPrimary,
                            }}
                          />
                        </View>
                      </View>
                    ) : null}

                    <View>
                      <Text
                        style={{
                          fontFamily: fonts.sansSemiBold,
                          fontSize: 11.5,
                          color: colors.textPrimary,
                          marginBottom: 6,
                        }}
                      >
                        Email Address
                      </Text>
                      <View
                        className="flex-row items-center rounded-2xl"
                        style={{
                          backgroundColor: colors.background,
                          borderWidth: 1,
                          borderColor: colors.borderStrong,
                          paddingHorizontal: 14,
                          height: 48,
                          gap: 10,
                        }}
                      >
                        <Mail size={16} color={colors.textTertiary} strokeWidth={1.8} />
                        <TextInput
                          value={email}
                          onChangeText={setEmail}
                          placeholder="you@example.com"
                          placeholderTextColor={colors.textTertiary}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                          style={{
                            flex: 1,
                            fontFamily: fonts.sans,
                            fontSize: 14,
                            color: colors.textPrimary,
                          }}
                        />
                      </View>
                    </View>

                    {mode !== 'reset' ? (
                      <View>
                        <View
                          className="flex-row items-center justify-between"
                          style={{ marginBottom: 6 }}
                        >
                          <Text
                            style={{
                              fontFamily: fonts.sansSemiBold,
                              fontSize: 11.5,
                              color: colors.textPrimary,
                            }}
                          >
                            Password
                          </Text>
                          {mode === 'login' ? (
                            <Pressable
                              onPress={() => {
                                haptics.selection();
                                setError('');
                                setInfo('');
                                setMode('reset');
                              }}
                            >
                              <Text
                                style={{
                                  fontFamily: fonts.sansMedium,
                                  fontSize: 11.5,
                                  color: colors.bronze,
                                }}
                              >
                                Forgot password?
                              </Text>
                            </Pressable>
                          ) : null}
                        </View>
                        <View
                          className="flex-row items-center rounded-2xl"
                          style={{
                            backgroundColor: colors.background,
                            borderWidth: 1,
                            borderColor: colors.borderStrong,
                            paddingHorizontal: 14,
                            height: 48,
                            gap: 10,
                          }}
                        >
                          <Lock size={16} color={colors.textTertiary} strokeWidth={1.8} />
                          <TextInput
                            value={password}
                            onChangeText={setPassword}
                            placeholder={
                              mode === 'signup' ? 'Minimum 6 characters' : 'Enter your password'
                            }
                            placeholderTextColor={colors.textTertiary}
                            secureTextEntry={!showPassword}
                            autoCapitalize="none"
                            autoCorrect={false}
                            onSubmitEditing={handleSubmit}
                            style={{
                              flex: 1,
                              fontFamily: fonts.sans,
                              fontSize: 14,
                              color: colors.textPrimary,
                            }}
                          />
                          <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                            {showPassword ? (
                              <EyeOff size={16} color={colors.textTertiary} strokeWidth={1.8} />
                            ) : (
                              <Eye size={16} color={colors.textTertiary} strokeWidth={1.8} />
                            )}
                          </Pressable>
                        </View>
                      </View>
                    ) : null}
                  </>
                )}
              </View>

              {/* Feedback Banners */}
              {error ? (
                <View
                  className="rounded-2xl"
                  style={{
                    marginTop: 14,
                    backgroundColor: '#FAF2F2',
                    borderWidth: 1,
                    borderColor: 'rgba(158,62,62,0.28)',
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.sansMedium,
                      fontSize: 12,
                      color: '#9E3E3E',
                    }}
                  >
                    {error}
                  </Text>
                </View>
              ) : null}

              {info ? (
                <View
                  className="rounded-2xl"
                  style={{
                    marginTop: 14,
                    backgroundColor: colors.sageSoft,
                    borderWidth: 1,
                    borderColor: 'rgba(63, 98, 77, 0.28)',
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.sansMedium,
                      fontSize: 12,
                      color: colors.sage,
                    }}
                  >
                    {info}
                  </Text>
                </View>
              ) : null}

              {/* Submit Button */}
              <Pressable
                onPress={handleSubmit}
                disabled={submitting || googlePending}
                className="items-center justify-center rounded-full active:opacity-85"
                style={[
                  shadows.floating,
                  {
                    marginTop: 20,
                    height: 50,
                    backgroundColor: colors.espresso,
                    opacity: submitting || googlePending ? 0.65 : 1,
                  },
                ]}
              >
                {submitting ? (
                  <ActivityIndicator color={colors.surface} />
                ) : (
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 14,
                      color: colors.surface,
                      letterSpacing: 0.3,
                    }}
                  >
                    {primaryLabel}
                  </Text>
                )}
              </Pressable>

              {/* Google Sign-In on Web */}
              {mode !== 'reset' && Platform.OS === 'web' ? (
                <>
                  <View
                    className="flex-row items-center"
                    style={{ marginVertical: 16, gap: 10 }}
                  >
                    <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
                    <Text
                      style={{
                        fontFamily: fonts.sans,
                        fontSize: 11,
                        color: colors.textTertiary,
                      }}
                    >
                      or continue with
                    </Text>
                    <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
                  </View>

                  <Pressable
                    onPress={handleGoogle}
                    disabled={submitting || googlePending}
                    className="flex-row items-center justify-center rounded-full active:opacity-85"
                    style={{
                      height: 46,
                      backgroundColor: colors.background,
                      borderWidth: 1,
                      borderColor: colors.borderStrong,
                      gap: 8,
                      opacity: submitting || googlePending ? 0.65 : 1,
                    }}
                  >
                    {googlePending ? (
                      <ActivityIndicator color={colors.espresso} />
                    ) : (
                      <Text
                        style={{
                          fontFamily: fonts.sansSemiBold,
                          fontSize: 13.5,
                          color: colors.textPrimary,
                        }}
                      >
                        Continue with Google
                      </Text>
                    )}
                  </Pressable>
                </>
              ) : null}

              {mode === 'reset' ? (
                <Pressable
                  onPress={() => {
                    setError('');
                    setInfo('');
                    setMode('login');
                  }}
                  style={{ marginTop: 16, alignSelf: 'center' }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 12.5,
                      color: colors.bronze,
                    }}
                  >
                    ← Back to Sign In
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {/* Guest Escape Hatch */}
            <Pressable
              onPress={handleGuest}
              className="flex-row items-center justify-center active:opacity-70"
              style={{ marginTop: 20, gap: 6 }}
            >
              <Text
                style={{
                  fontFamily: fonts.sansMedium,
                  fontSize: 13,
                  color: colors.textSecondary,
                }}
              >
                Continue as Guest
              </Text>
              <ArrowRight size={14} color={colors.bronze} strokeWidth={2} />
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
