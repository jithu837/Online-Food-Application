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
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import {
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  Leaf,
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

// Curated editorial cover hosted on Cloudinary (dyusdlcp8)
const HERO_FOOD_IMAGE =
  'https://res.cloudinary.com/dyusdlcp8/image/upload/f_auto,q_auto,w_1200,c_limit/v1798464839/foodexpress/menu/gxrs0zrae709ve5u7oqs.jpg';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { width } = useWindowDimensions();
  const isWide = Platform.OS === 'web' && width >= 900;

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

  const [focusedField, setFocusedField] = useState<string | null>(null);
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
      setError(
        err instanceof Error
          ? err.message
          : 'SMS OTP is temporarily unavailable. Please sign in with Email or Google.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await resendMobileOtp(phone.replace(/\D/g, ''));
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

  const fieldStyle = (key: string, dimmed = false) => ({
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: focusedField === key ? colors.bronze : colors.borderStrong,
    paddingHorizontal: 15,
    height: 52,
    borderRadius: 16,
    gap: 11,
    opacity: dimmed ? 0.65 : 1,
    ...(focusedField === key ? shadows.pill : {}),
  });

  const heading =
    mode === 'otp'
      ? otpSent
        ? 'Enter your code'
        : 'Welcome to CraveBite'
      : mode === 'signup'
        ? 'Create an account'
        : mode === 'reset'
          ? 'Reset password'
          : 'Welcome back';

  const subtitle =
    mode === 'otp'
      ? otpSent
        ? 'We sent a 6-digit passcode to your phone.'
        : 'Sign in effortlessly with your mobile number or email.'
      : mode === 'signup'
        ? 'Join CraveBite Privé for curated dining & saved favourites.'
        : mode === 'reset'
          ? 'Enter your email and we’ll send a reset link.'
          : 'Sign in to view your saved kitchens and live orders.';

  const primaryLabel =
    mode === 'otp'
      ? otpSent
        ? 'Verify & Continue'
        : 'Send One-Time Code'
      : mode === 'signup'
        ? 'Create Account'
        : mode === 'reset'
          ? 'Send Reset Link'
          : 'Sign In';

  const formContent = (
    <Animated.View
      entering={FadeInDown.duration(380)}
      style={{ width: '100%', maxWidth: 420, alignSelf: 'center' }}
    >
      {/* Compact Brand Mark (shown on non-wide mobile layout too) */}
      {isWide ? (
        <View className="flex-row items-center" style={{ gap: 7, marginBottom: 14 }}>
          <Sparkles size={13} color={colors.bronze} strokeWidth={1.9} />
          <Text
            style={{
              fontFamily: fonts.sansSemiBold,
              fontSize: 10.5,
              letterSpacing: 1.8,
              color: colors.bronze,
              textTransform: 'uppercase',
            }}
          >
            Member Access
          </Text>
        </View>
      ) : null}

      <Text
        style={{
          fontFamily: fonts.serifBold,
          fontSize: isWide ? 42 : 34,
          lineHeight: isWide ? 46 : 38,
          color: colors.textPrimary,
          letterSpacing: -0.4,
        }}
      >
        {heading}
      </Text>
      <Text
        style={{
          fontFamily: fonts.sans,
          fontSize: 14,
          lineHeight: 21,
          color: colors.textSecondary,
          marginTop: 8,
        }}
      >
        {subtitle}
      </Text>

      {/* Refined Editorial Underline Tabs */}
      {mode !== 'reset' ? (
        <View
          className="flex-row"
          style={{
            marginTop: 26,
            marginBottom: 24,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            gap: 24,
          }}
        >
          {(
            [
              { key: 'otp', label: 'Mobile OTP' },
              { key: 'login', label: 'Email' },
              { key: 'signup', label: 'Create Account' },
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
                style={{
                  paddingBottom: 11,
                  borderBottomWidth: 2,
                  borderBottomColor: active ? colors.espresso : 'transparent',
                  marginBottom: -1,
                }}
              >
                <Text
                  style={{
                    fontFamily: active ? fonts.sansSemiBold : fonts.sansMedium,
                    fontSize: 13.5,
                    color: active ? colors.textPrimary : colors.textTertiary,
                  }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={{ height: 22 }} />
      )}

      {/* Form Fields */}
      <View style={{ gap: 16 }}>
        {mode === 'otp' ? (
          <>
            <View>
              <View className="flex-row items-center justify-between" style={{ marginBottom: 7 }}>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 11.5,
                    letterSpacing: 0.4,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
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
                        fontFamily: fonts.sansSemiBold,
                        fontSize: 11.5,
                        color: colors.bronze,
                      }}
                    >
                      Change
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              <View className="flex-row items-center" style={fieldStyle('phone', otpSent)}>
                <Phone size={16} color={focusedField === 'phone' ? colors.bronze : colors.textTertiary} strokeWidth={1.8} />
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 14,
                    color: colors.textPrimary,
                    paddingRight: 10,
                    borderRightWidth: 1,
                    borderRightColor: colors.border,
                  }}
                >
                  +91
                </Text>
                <TextInput
                  value={phone}
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => setFocusedField(null)}
                  onChangeText={(t) => setPhone(t.replace(/[^\d\s]/g, '').slice(0, 12))}
                  placeholder="98765 43210"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="phone-pad"
                  editable={!otpSent}
                  onSubmitEditing={handleSubmit}
                  style={{
                    flex: 1,
                    fontFamily: fonts.sansMedium,
                    fontSize: 15,
                    color: colors.textPrimary,
                    letterSpacing: 0.7,
                  }}
                />
              </View>
            </View>

            {otpSent ? (
              <>
                <View>
                  <View className="flex-row items-center justify-between" style={{ marginBottom: 7 }}>
                    <Text
                      style={{
                        fontFamily: fonts.sansSemiBold,
                        fontSize: 11.5,
                        letterSpacing: 0.4,
                        color: colors.textSecondary,
                        textTransform: 'uppercase',
                      }}
                    >
                      Verification Code
                    </Text>
                    <Pressable
                      onPress={handleResendOtp}
                      disabled={resendCooldown > 0 || submitting}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.sansSemiBold,
                          fontSize: 11.5,
                          color: resendCooldown > 0 ? colors.textTertiary : colors.bronze,
                        }}
                      >
                        {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                      </Text>
                    </Pressable>
                  </View>
                  <View className="flex-row items-center" style={fieldStyle('otp')}>
                    <ShieldCheck size={17} color={colors.bronze} strokeWidth={1.9} />
                    <TextInput
                      value={otp}
                      onFocus={() => setFocusedField('otp')}
                      onBlur={() => setFocusedField(null)}
                      onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, 6))}
                      placeholder="•  •  •  •  •  •"
                      placeholderTextColor={colors.textTertiary}
                      keyboardType="number-pad"
                      autoFocus
                      onSubmitEditing={handleSubmit}
                      style={{
                        flex: 1,
                        fontFamily: fonts.sansBold,
                        fontSize: 19,
                        letterSpacing: 8,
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
                      letterSpacing: 0.4,
                      color: colors.textSecondary,
                      textTransform: 'uppercase',
                      marginBottom: 7,
                    }}
                  >
                    Full Name (optional)
                  </Text>
                  <View className="flex-row items-center" style={fieldStyle('name')}>
                    <User size={16} color={colors.textTertiary} strokeWidth={1.8} />
                    <TextInput
                      value={name}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                      onChangeText={setName}
                      placeholder="How should we greet you?"
                      placeholderTextColor={colors.textTertiary}
                      autoCapitalize="words"
                      style={{
                        flex: 1,
                        fontFamily: fonts.sans,
                        fontSize: 14.5,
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
                    letterSpacing: 0.4,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                    marginBottom: 7,
                  }}
                >
                  Full Name
                </Text>
                <View className="flex-row items-center" style={fieldStyle('name')}>
                  <User size={16} color={focusedField === 'name' ? colors.bronze : colors.textTertiary} strokeWidth={1.8} />
                  <TextInput
                    value={name}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    onChangeText={setName}
                    placeholder="Your full name"
                    placeholderTextColor={colors.textTertiary}
                    autoCapitalize="words"
                    style={{
                      flex: 1,
                      fontFamily: fonts.sans,
                      fontSize: 14.5,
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
                  letterSpacing: 0.4,
                  color: colors.textSecondary,
                  textTransform: 'uppercase',
                  marginBottom: 7,
                }}
              >
                Email Address
              </Text>
              <View className="flex-row items-center" style={fieldStyle('email')}>
                <Mail size={16} color={focusedField === 'email' ? colors.bronze : colors.textTertiary} strokeWidth={1.8} />
                <TextInput
                  value={email}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={{
                    flex: 1,
                    fontFamily: fonts.sans,
                    fontSize: 14.5,
                    color: colors.textPrimary,
                  }}
                />
              </View>
            </View>

            {mode !== 'reset' ? (
              <View>
                <View className="flex-row items-center justify-between" style={{ marginBottom: 7 }}>
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 11.5,
                      letterSpacing: 0.4,
                      color: colors.textSecondary,
                      textTransform: 'uppercase',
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
                          fontFamily: fonts.sansSemiBold,
                          fontSize: 11.5,
                          color: colors.bronze,
                        }}
                      >
                        Forgot?
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
                <View className="flex-row items-center" style={fieldStyle('password')}>
                  <Lock size={16} color={focusedField === 'password' ? colors.bronze : colors.textTertiary} strokeWidth={1.8} />
                  <TextInput
                    value={password}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    onChangeText={setPassword}
                    placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                    placeholderTextColor={colors.textTertiary}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onSubmitEditing={handleSubmit}
                    style={{
                      flex: 1,
                      fontFamily: fonts.sans,
                      fontSize: 14.5,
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

      {/* Inline Feedback Banners */}
      {error ? (
        <Animated.View
          entering={FadeIn.duration(200)}
          className="rounded-2xl"
          style={{
            marginTop: 14,
            backgroundColor: '#FAF2F2',
            borderWidth: 1,
            borderColor: 'rgba(158,62,62,0.24)',
            paddingHorizontal: 14,
            paddingVertical: 11,
          }}
        >
          <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12.5, lineHeight: 18, color: '#9E3E3E' }}>
            {error}
          </Text>
        </Animated.View>
      ) : null}

      {info ? (
        <Animated.View
          entering={FadeIn.duration(200)}
          className="rounded-2xl"
          style={{
            marginTop: 14,
            backgroundColor: colors.sageSoft,
            borderWidth: 1,
            borderColor: 'rgba(63, 98, 77, 0.25)',
            paddingHorizontal: 14,
            paddingVertical: 11,
          }}
        >
          <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12.5, lineHeight: 18, color: colors.sage }}>
            {info}
          </Text>
        </Animated.View>
      ) : null}

      {/* Primary Espresso CTA */}
      <Pressable
        onPress={handleSubmit}
        disabled={submitting || googlePending}
        className="flex-row items-center justify-center rounded-full active:opacity-90"
        style={[
          shadows.floating,
          {
            marginTop: 22,
            height: 54,
            backgroundColor: colors.espresso,
            gap: 8,
            opacity: submitting || googlePending ? 0.65 : 1,
          },
        ]}
      >
        {submitting ? (
          <ActivityIndicator color={colors.surface} />
        ) : (
          <>
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 14.5,
                color: colors.surface,
                letterSpacing: 0.3,
              }}
            >
              {primaryLabel}
            </Text>
            <ArrowRight size={16} color={colors.bronzeMuted} strokeWidth={2.2} />
          </>
        )}
      </Pressable>

      {/* Google Sign-In on Web */}
      {mode !== 'reset' && Platform.OS === 'web' ? (
        <>
          <View className="flex-row items-center" style={{ marginVertical: 18, gap: 12 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            <Text style={{ fontFamily: fonts.sans, fontSize: 11.5, color: colors.textTertiary }}>
              or
            </Text>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>

          <Pressable
            onPress={handleGoogle}
            disabled={submitting || googlePending}
            className="flex-row items-center justify-center rounded-full active:opacity-85"
            style={[
              shadows.pill,
              {
                height: 50,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.borderStrong,
                gap: 10,
                opacity: submitting || googlePending ? 0.65 : 1,
              },
            ]}
          >
            {googlePending ? (
              <ActivityIndicator color={colors.espresso} />
            ) : (
              <>
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 22,
                    height: 22,
                    backgroundColor: '#F5EDE4',
                    borderWidth: 1,
                    borderColor: colors.borderBronze,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.sansBold,
                      fontSize: 12,
                      color: colors.espresso,
                      lineHeight: 14,
                    }}
                  >
                    G
                  </Text>
                </View>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 13.5,
                    color: colors.textPrimary,
                  }}
                >
                  Continue with Google
                </Text>
              </>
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
          style={{ marginTop: 18, alignSelf: 'center' }}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.bronze }}>
            ← Back to Sign In
          </Text>
        </Pressable>
      ) : null}

      {/* Guest Escape Link */}
      <View
        className="flex-row items-center justify-center"
        style={{
          marginTop: 26,
          paddingTop: 20,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          gap: 6,
        }}
      >
        <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
          Just browsing menus?
        </Text>
        <Pressable onPress={handleGuest} hitSlop={8} className="active:opacity-70">
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.espresso }}>
            Continue as Guest →
          </Text>
        </Pressable>
      </View>
    </Animated.View>
  );

  // ==================== Wide Desktop Split-Panel Layout ====================
  if (isWide) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.background }}>
        {/* Left Atmospheric Editorial Panel */}
        <View
          style={{
            flex: 1.05,
            backgroundColor: colors.espresso,
            position: 'relative',
            overflow: 'hidden',
            justifyContent: 'space-between',
            padding: 48,
          }}
        >
          <Image
            source={{ uri: HERO_FOOD_IMAGE }}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.42 } as any}
            contentFit="cover"
          />
          <LinearGradient
            colors={['rgba(28,25,23,0.72)', 'rgba(28,25,23,0.38)', 'rgba(28,25,23,0.92)']}
            style={{ position: 'absolute', inset: 0 } as any}
          />

          {/* Top Wordmark */}
          <View className="flex-row items-center" style={{ gap: 12, zIndex: 2 }}>
            <View
              className="items-center justify-center"
              style={{
                width: 42,
                height: 42,
                borderRadius: 13,
                backgroundColor: 'rgba(180,132,92,0.18)',
                borderWidth: 1,
                borderColor: 'rgba(180,132,92,0.58)',
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.serifItalic,
                  fontSize: 26,
                  lineHeight: 28,
                  color: colors.bronzeMuted,
                }}
              >
                C
              </Text>
            </View>
            <View>
              <Text style={{ fontFamily: fonts.serifBold, fontSize: 24, lineHeight: 26, color: '#FAF8F5' }}>
                CraveBite
              </Text>
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 9.5,
                  letterSpacing: 1.8,
                  color: colors.bronzeMuted,
                  textTransform: 'uppercase',
                }}
              >
                Privé Concierge
              </Text>
            </View>
          </View>

          {/* Bottom Editorial Statement */}
          <View style={{ zIndex: 2, maxWidth: 460 }}>
            <Text
              style={{
                fontFamily: fonts.serifItalic,
                fontSize: 48,
                lineHeight: 52,
                color: '#FAF8F5',
              }}
            >
              Curated tables,{'\n'}quietly delivered.
            </Text>
            <Text
              style={{
                fontFamily: fonts.sans,
                fontSize: 15,
                lineHeight: 23,
                color: 'rgba(250,248,245,0.78)',
                marginTop: 14,
              }}
            >
              Handpicked Bengaluru kitchens — from artisanal wood-fired trattorias to authentic North Karnataka rotti meals.
            </Text>

            <View className="flex-row flex-wrap" style={{ marginTop: 26, gap: 10 }}>
              {[
                { Icon: Sparkles, text: '6 curated kitchens' },
                { Icon: Clock, text: 'Live tracking' },
                { Icon: Leaf, text: 'Pure Veg mode' },
              ].map(({ Icon, text }) => (
                <View
                  key={text}
                  className="flex-row items-center rounded-full"
                  style={{
                    paddingHorizontal: 13,
                    paddingVertical: 7,
                    backgroundColor: 'rgba(250,248,245,0.1)',
                    borderWidth: 1,
                    borderColor: 'rgba(250,248,245,0.18)',
                    gap: 6,
                  }}
                >
                  <Icon size={12} color={colors.bronzeMuted} strokeWidth={2} />
                  <Text style={{ fontFamily: fonts.sansMedium, fontSize: 11.5, color: '#FAF8F5' }}>
                    {text}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Right Clean Alabaster Auth Panel */}
        <ScrollView
          style={{ flex: 1, backgroundColor: colors.background }}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: 56,
            paddingVertical: 40,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {formContent}
        </ScrollView>
      </View>
    );
  }

  // ==================== Mobile Editorial Hero + Curved Sheet Layout ====================
  return (
    <View style={{ flex: 1, backgroundColor: colors.espresso }}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top Atmospheric Strip */}
        <View style={{ height: 220, position: 'relative', overflow: 'hidden', justifyContent: 'space-between' }}>
          <Image
            source={{ uri: HERO_FOOD_IMAGE }}
            style={{ position: 'absolute', width: '100%', height: '100%', opacity: 0.45 }}
            contentFit="cover"
          />
          <LinearGradient
            colors={['rgba(28,25,23,0.6)', 'rgba(28,25,23,0.88)']}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <SafeAreaView edges={['top']} style={{ paddingHorizontal: 22, paddingTop: 14, flex: 1, justifyContent: 'space-between', paddingBottom: 38 }}>
            <View className="flex-row items-center" style={{ gap: 10 }}>
              <View
                className="items-center justify-center"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 11,
                  backgroundColor: 'rgba(180,132,92,0.2)',
                  borderWidth: 1,
                  borderColor: 'rgba(180,132,92,0.55)',
                }}
              >
                <Text style={{ fontFamily: fonts.serifItalic, fontSize: 22, color: colors.bronzeMuted }}>
                  C
                </Text>
              </View>
              <Text style={{ fontFamily: fonts.serifBold, fontSize: 22, color: '#FAF8F5' }}>
                CraveBite Privé
              </Text>
            </View>

            <Text style={{ fontFamily: fonts.serifItalic, fontSize: 26, lineHeight: 30, color: '#FAF8F5' }}>
              Curated tables, quietly delivered.
            </Text>
          </SafeAreaView>
        </View>

        {/* Curved Alabaster Form Surface */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{
            flex: 1,
            backgroundColor: colors.background,
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            marginTop: -26,
            paddingHorizontal: 22,
            paddingTop: 28,
            paddingBottom: 38,
          }}
        >
          {formContent}
        </KeyboardAvoidingView>
      </ScrollView>
    </View>
  );
}
