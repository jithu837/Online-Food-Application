import React from 'react';
import { Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import {
  ChevronRight,
  CreditCard,
  Heart,
  Leaf,
  LogIn,
  LogOut,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import {
  selectActiveAddress,
  selectCartCount,
  useAppStore,
} from '@/store/useAppStore';
import { signOutUser } from '@/lib/firebase';
import { colors, fonts, layout, shadows } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

export default function ProfileScreen() {
  const router = useRouter();
  const restaurants = useAppStore((s) => s.restaurants);
  const vegMode = useAppStore((s) => s.vegMode);
  const toggleVegMode = useAppStore((s) => s.toggleVegMode);
  const activeAddress = useAppStore(selectActiveAddress);
  const openAddressSheet = useAppStore((s) => s.openAddressSheet);
  const openAuthSheet = useAppStore((s) => s.openAuthSheet);
  const authUser = useAppStore((s) => s.authUser);
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const showToast = useAppStore((s) => s.showToast);
  const favoriteRestaurantIds = useAppStore((s) => s.favoriteRestaurantIds);
  const ordersCount = useAppStore((s) => s.orders.length);
  const cartCount = useAppStore(selectCartCount);

  const favorites = restaurants.filter((r) => favoriteRestaurantIds.includes(r.id));

  const handleSignOut = async () => {
    haptics.medium();
    try {
      await signOutUser();
      setAuthUser(null);
      showToast({
        title: 'Signed out',
        subtitle: 'See you next time on CraveBite.',
        tone: 'espresso',
      });
      router.replace('/login');
    } catch {
      showToast({
        title: 'Could not sign out',
        subtitle: 'Please try again.',
        tone: 'bronze',
      });
    }
  };

  const webFrame =
    Platform.OS === 'web'
      ? ({ width: '100%', maxWidth: 680, alignSelf: 'center' } as const)
      : undefined;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom:
            cartCount > 0 ? layout.bottomClearanceWithCart : layout.bottomClearance,
        }}
      >
        <View style={webFrame}>
        {/* Editorial Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 18 }}>
          <Text
            style={{
              fontFamily: fonts.serifBold,
              fontSize: 34,
              lineHeight: 38,
              color: colors.textPrimary,
            }}
          >
            Profile
          </Text>
        </View>

        {/* Boutique Concierge Member Card */}
        <View style={{ paddingHorizontal: 20 }}>
          <View
            className="rounded-3xl"
            style={[
              shadows.card,
              {
                backgroundColor: colors.espresso,
                padding: 22,
                borderWidth: 1,
                borderColor: 'rgba(180,132,92,0.35)',
              },
            ]}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center" style={{ gap: 6 }}>
                <Sparkles size={13} color={colors.bronzeMuted} strokeWidth={1.9} />
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 10.5,
                    letterSpacing: 1.4,
                    color: colors.bronzeMuted,
                    textTransform: 'uppercase',
                  }}
                >
                  CraveBite Privé
                </Text>
              </View>
              {authUser ? (
                <Pressable
                  onPress={handleSignOut}
                  hitSlop={8}
                  className="flex-row items-center rounded-full active:opacity-75"
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    backgroundColor: 'rgba(250,248,245,0.1)',
                    gap: 5,
                  }}
                >
                  <LogOut size={11} color={colors.surface} strokeWidth={2} />
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 10.5,
                      color: colors.surface,
                    }}
                  >
                    Sign Out
                  </Text>
                </Pressable>
              ) : (
                <Text
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 11,
                    color: 'rgba(250,248,245,0.6)',
                  }}
                >
                  Guest Access
                </Text>
              )}
            </View>

            {authUser ? (
              <>
                <View className="flex-row items-center" style={{ marginTop: 16, gap: 13 }}>
                  {authUser.photoURL ? (
                    <Image
                      source={{ uri: authUser.photoURL }}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 24,
                        borderWidth: 1,
                        borderColor: colors.bronzeMuted,
                      }}
                    />
                  ) : (
                    <View
                      className="items-center justify-center rounded-full"
                      style={{
                        width: 48,
                        height: 48,
                        backgroundColor: 'rgba(180,132,92,0.22)',
                        borderWidth: 1,
                        borderColor: colors.bronzeMuted,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.serifBold,
                          fontSize: 22,
                          color: colors.bronzeMuted,
                        }}
                      >
                        {(authUser.displayName[0] || 'C').toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: fonts.serifBold,
                        fontSize: 28,
                        color: colors.surface,
                      }}
                    >
                      {authUser.displayName}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: fonts.sans,
                        fontSize: 12.5,
                        color: 'rgba(250,248,245,0.72)',
                        marginTop: 1,
                      }}
                    >
                      {authUser.email || authUser.phone}
                    </Text>
                  </View>
                </View>
              </>
            ) : (
              <>
                <Text
                  style={{
                    fontFamily: fonts.serifBold,
                    fontSize: 28,
                    lineHeight: 32,
                    color: colors.surface,
                    marginTop: 14,
                  }}
                >
                  Sign in to CraveBite
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 12.5,
                    lineHeight: 18,
                    color: 'rgba(250,248,245,0.72)',
                    marginTop: 4,
                  }}
                >
                  Save your favourite kitchens, track live orders, and enjoy effortless checkout.
                </Text>
                <View className="flex-row" style={{ marginTop: 16, gap: 10 }}>
                  <Pressable
                    onPress={() => {
                      haptics.light();
                      openAuthSheet('login');
                    }}
                    className="flex-1 flex-row items-center justify-center rounded-full active:opacity-85"
                    style={{
                      height: 42,
                      backgroundColor: colors.surface,
                      gap: 6,
                    }}
                  >
                    <LogIn size={14} color={colors.espresso} strokeWidth={2.1} />
                    <Text
                      style={{
                        fontFamily: fonts.sansSemiBold,
                        fontSize: 12.5,
                        color: colors.espresso,
                      }}
                    >
                      Sign In
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      haptics.light();
                      openAuthSheet('signup');
                    }}
                    className="flex-1 items-center justify-center rounded-full active:opacity-85"
                    style={{
                      height: 42,
                      backgroundColor: 'rgba(180,132,92,0.2)',
                      borderWidth: 1,
                      borderColor: colors.bronzeMuted,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.sansSemiBold,
                        fontSize: 12.5,
                        color: colors.surface,
                      }}
                    >
                      Create Account
                    </Text>
                  </Pressable>
                </View>
              </>
            )}

            <View
              className="flex-row"
              style={{
                marginTop: 20,
                paddingTop: 16,
                borderTopWidth: 1,
                borderTopColor: 'rgba(255,255,255,0.12)',
                gap: 28,
              }}
            >
              <View>
                <Text
                  style={{
                    fontFamily: fonts.serifBold,
                    fontSize: 24,
                    color: colors.surface,
                  }}
                >
                  {ordersCount}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 11,
                    color: 'rgba(250,248,245,0.62)',
                  }}
                >
                  Orders
                </Text>
              </View>
              <View>
                <Text
                  style={{
                    fontFamily: fonts.serifBold,
                    fontSize: 24,
                    color: colors.surface,
                  }}
                >
                  {favorites.length}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 11,
                    color: 'rgba(250,248,245,0.62)',
                  }}
                >
                  Saved Kitchens
                </Text>
              </View>
              <View>
                <Text
                  style={{
                    fontFamily: fonts.serifBold,
                    fontSize: 24,
                    color: colors.bronzeMuted,
                  }}
                >
                  Free
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 11,
                    color: 'rgba(250,248,245,0.62)',
                  }}
                >
                  Delivery Tier
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Saved Favorites */}
        {favorites.length > 0 ? (
          <View style={{ marginTop: 26 }}>
            <View
              className="flex-row items-center justify-between"
              style={{ paddingHorizontal: 20, marginBottom: 12 }}
            >
              <View className="flex-row items-center" style={{ gap: 6 }}>
                <Heart size={14} color={colors.bronze} fill={colors.bronze} strokeWidth={1.8} />
                <Text
                  style={{
                    fontFamily: fonts.serifBold,
                    fontSize: 22,
                    color: colors.textPrimary,
                  }}
                >
                  Saved Kitchens
                </Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
            >
              {favorites.map((r) => (
                <Pressable
                  key={r.id}
                  onPress={() => {
                    haptics.light();
                    router.push(`/restaurant/${r.id}`);
                  }}
                  className="overflow-hidden rounded-3xl active:opacity-90"
                  style={[
                    shadows.card,
                    {
                      width: 210,
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Image
                    source={{ uri: r.coverImage }}
                    style={{ width: '100%', height: 116 }}
                    contentFit="cover"
                  />
                  <View style={{ padding: 12 }}>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: fonts.serifBold,
                        fontSize: 19,
                        color: colors.textPrimary,
                      }}
                    >
                      {r.name}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: fonts.sans,
                        fontSize: 11.5,
                        color: colors.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      {r.cuisine} · {r.priceTier}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Preferences List */}
        <View style={{ paddingHorizontal: 20, marginTop: 26 }}>
          <Text
            style={{
              fontFamily: fonts.sansSemiBold,
              fontSize: 11,
              letterSpacing: 1.1,
              color: colors.textSecondary,
              textTransform: 'uppercase',
              marginBottom: 10,
            }}
          >
            Preferences
          </Text>

          <View
            className="overflow-hidden rounded-3xl"
            style={[
              shadows.card,
              {
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
              },
            ]}
          >
            {/* Veg Mode Toggle Row */}
            <View
              className="flex-row items-center justify-between"
              style={{
                paddingHorizontal: 16,
                paddingVertical: 15,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <View className="flex-row items-center flex-1" style={{ gap: 12 }}>
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 38,
                    height: 38,
                    backgroundColor: colors.sageSoft,
                  }}
                >
                  <Leaf size={17} color={colors.sage} strokeWidth={1.9} />
                </View>
                <View className="flex-1">
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 14,
                      color: colors.textPrimary,
                    }}
                  >
                    Pure Veg Mode
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 11.5,
                      color: colors.textSecondary,
                      marginTop: 1,
                    }}
                  >
                    Show only vegetarian kitchens & dishes
                  </Text>
                </View>
              </View>
              <Switch
                value={vegMode}
                onValueChange={() => {
                  haptics.selection();
                  toggleVegMode();
                }}
                trackColor={{ false: colors.border, true: colors.sage }}
                thumbColor={colors.surface}
              />
            </View>

            {/* Saved Addresses */}
            <Pressable
              onPress={() => {
                haptics.light();
                openAddressSheet();
              }}
              className="flex-row items-center justify-between active:opacity-80"
              style={{
                paddingHorizontal: 16,
                paddingVertical: 15,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <View className="flex-row items-center flex-1" style={{ gap: 12 }}>
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 38,
                    height: 38,
                    backgroundColor: colors.bronzeSoft,
                  }}
                >
                  <MapPin size={17} color={colors.bronze} strokeWidth={1.9} />
                </View>
                <View className="flex-1">
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 14,
                      color: colors.textPrimary,
                    }}
                  >
                    Delivery Addresses
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 11.5,
                      color: colors.textSecondary,
                      marginTop: 1,
                    }}
                  >
                    {activeAddress.label}
                  </Text>
                </View>
              </View>
              <ChevronRight size={17} color={colors.textTertiary} strokeWidth={1.8} />
            </Pressable>

            {/* Payment Methods */}
            <View
              className="flex-row items-center justify-between"
              style={{
                paddingHorizontal: 16,
                paddingVertical: 15,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <View className="flex-row items-center flex-1" style={{ gap: 12 }}>
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 38,
                    height: 38,
                    backgroundColor: colors.surfaceSubtle,
                  }}
                >
                  <CreditCard size={17} color={colors.espresso} strokeWidth={1.8} />
                </View>
                <View className="flex-1">
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 14,
                      color: colors.textPrimary,
                    }}
                  >
                    Payment Methods
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 11.5,
                      color: colors.textSecondary,
                      marginTop: 1,
                    }}
                  >
                    One-tap UPI & saved cards
                  </Text>
                </View>
              </View>
              <ChevronRight size={17} color={colors.textTertiary} strokeWidth={1.8} />
            </View>

            {/* Concierge Guarantee */}
            <View
              className="flex-row items-center justify-between"
              style={{
                paddingHorizontal: 16,
                paddingVertical: 15,
              }}
            >
              <View className="flex-row items-center flex-1" style={{ gap: 12 }}>
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 38,
                    height: 38,
                    backgroundColor: colors.surfaceSubtle,
                  }}
                >
                  <ShieldCheck size={17} color={colors.espresso} strokeWidth={1.8} />
                </View>
                <View className="flex-1">
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 14,
                      color: colors.textPrimary,
                    }}
                  >
                    Concierge Support
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 11.5,
                      color: colors.textSecondary,
                      marginTop: 1,
                    }}
                  >
                    Priority assistance · 07:00 – 00:00
                  </Text>
                </View>
              </View>
              <ChevronRight size={17} color={colors.textTertiary} strokeWidth={1.8} />
            </View>
          </View>
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
