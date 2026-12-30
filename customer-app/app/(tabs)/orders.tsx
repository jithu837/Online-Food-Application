import React, { useCallback, useState } from 'react';
import { Platform, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { MotiView } from 'moti';
import { Check, ReceiptText, RotateCcw } from 'lucide-react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { selectCartCount, useAppStore } from '@/store/useAppStore';
import { OrderStatus } from '@/types';
import { colors, fonts, layout, shadows } from '@/theme/tokens';
import { formatPrice, formatShortOrderDate } from '@/utils/format';
import { haptics } from '@/utils/haptics';
import { EmptyState } from '@/components/EmptyState';

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'confirmed', label: 'Received' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'quality_check', label: 'Plated' },
  { key: 'on_the_way', label: 'En Route' },
];

const STATUS_INDEX: Record<OrderStatus, number> = {
  confirmed: 0,
  preparing: 1,
  quality_check: 2,
  on_the_way: 3,
  delivered: 4,
};

export default function OrdersScreen() {
  const router = useRouter();
  const orders = useAppStore((s) => s.orders);
  const cartCount = useAppStore(selectCartCount);
  const reorderPastOrder = useAppStore((s) => s.reorderPastOrder);
  const refreshOrders = useAppStore((s) => s.refreshOrders);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshOrders();
    }, [refreshOrders])
  );

  const onRefresh = async () => {
    haptics.light();
    setRefreshing(true);
    await refreshOrders();
    setRefreshing(false);
  };

  const activeOrders = orders.filter((o) => o.status !== 'delivered');
  const pastOrders = orders.filter((o) => o.status === 'delivered');

  const webFrame =
    Platform.OS === 'web'
      ? ({ width: '100%', maxWidth: 680, alignSelf: 'center' } as const)
      : undefined;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[{ flex: 1 }, webFrame]}>
      <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14 }}>
        <Text
          style={{
            fontFamily: fonts.serifBold,
            fontSize: 34,
            lineHeight: 38,
            color: colors.textPrimary,
          }}
        >
          Your Orders
        </Text>
        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 13,
            color: colors.textSecondary,
            marginTop: 2,
          }}
        >
          Live concierge tracking & past favourites
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.bronze}
            colors={[colors.bronze]}
          />
        }
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom:
            cartCount > 0 ? layout.bottomClearanceWithCart : layout.bottomClearance,
          gap: 24,
        }}
      >
        {orders.length === 0 ? (
          <EmptyState
            icon={<ReceiptText size={24} color={colors.bronze} strokeWidth={1.7} />}
            title="No orders yet"
            subtitle="When you place your first curated order, live updates and receipts will appear here."
            ctaLabel="Explore Kitchens"
            onCtaPress={() => router.push('/(tabs)')}
          />
        ) : null}

        {/* Active Live Orders */}
        {activeOrders.length > 0 ? (
          <View style={{ gap: 14 }}>
            <View className="flex-row items-center" style={{ gap: 8 }}>
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors.sage,
                }}
              />
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 11,
                  letterSpacing: 1.1,
                  color: colors.sage,
                  textTransform: 'uppercase',
                }}
              >
                In Progress
              </Text>
            </View>

            {activeOrders.map((order) => {
              const stepIndex = STATUS_INDEX[order.status];
              return (
                <MotiView
                  key={order.id}
                  from={{ opacity: 0, translateY: 12 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: 'timing', duration: 360 }}
                  className="rounded-3xl"
                  style={[
                    shadows.card,
                    {
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.borderBronze,
                      padding: 18,
                    },
                  ]}
                >
                  <View className="flex-row items-center" style={{ gap: 12 }}>
                    <Image
                      source={{ uri: order.restaurantImage }}
                      style={{ width: 54, height: 54, borderRadius: 14 }}
                      contentFit="cover"
                    />
                    <View className="flex-1">
                      <Text
                        style={{
                          fontFamily: fonts.serifBold,
                          fontSize: 22,
                          color: colors.textPrimary,
                        }}
                      >
                        {order.restaurantName}
                      </Text>
                      <Text
                        style={{
                          fontFamily: fonts.sansMedium,
                          fontSize: 12,
                          color: colors.sage,
                          marginTop: 1,
                        }}
                      >
                        {order.etaLabel} · {order.orderNumber}
                      </Text>
                    </View>
                  </View>

                  {/* Minimalist Progress Stepper */}
                  <View
                    className="flex-row items-center justify-between"
                    style={{ marginTop: 20, marginBottom: 16 }}
                  >
                    {STEPS.map((step, idx) => {
                      const done = idx <= stepIndex;
                      return (
                        <View key={step.key} className="items-center flex-1">
                          <View className="flex-row items-center w-full justify-center">
                            {idx > 0 ? (
                              <View
                                style={{
                                  flex: 1,
                                  height: 1.5,
                                  backgroundColor:
                                    idx <= stepIndex ? colors.sage : colors.border,
                                }}
                              />
                            ) : (
                              <View style={{ flex: 1 }} />
                            )}
                            <View
                              className="items-center justify-center rounded-full"
                              style={{
                                width: 22,
                                height: 22,
                                backgroundColor: done ? colors.sage : colors.surfaceSubtle,
                                borderWidth: 1,
                                borderColor: done ? colors.sage : colors.border,
                              }}
                            >
                              {done ? (
                                <Check size={12} color={colors.surface} strokeWidth={2.5} />
                              ) : null}
                            </View>
                            {idx < STEPS.length - 1 ? (
                              <View
                                style={{
                                  flex: 1,
                                  height: 1.5,
                                  backgroundColor:
                                    idx < stepIndex ? colors.sage : colors.border,
                                }}
                              />
                            ) : (
                              <View style={{ flex: 1 }} />
                            )}
                          </View>
                          <Text
                            style={{
                              fontFamily: done ? fonts.sansSemiBold : fonts.sans,
                              fontSize: 10.5,
                              color: done ? colors.textPrimary : colors.textTertiary,
                              marginTop: 6,
                            }}
                          >
                            {step.label}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* Summary footer */}
                  <View
                    style={{
                      borderTopWidth: 1,
                      borderTopColor: colors.border,
                      paddingTop: 12,
                      gap: 4,
                    }}
                  >
                    <Text
                      numberOfLines={2}
                      style={{
                        fontFamily: fonts.sans,
                        fontSize: 12.5,
                        color: colors.textSecondary,
                      }}
                    >
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(' · ')}
                    </Text>
                    <View className="flex-row items-center justify-between" style={{ marginTop: 4 }}>
                      <Text
                        style={{
                          fontFamily: fonts.sans,
                          fontSize: 11.5,
                          color: colors.textTertiary,
                        }}
                      >
                        Delivering to {order.addressShort}
                      </Text>
                      <Text
                        style={{
                          fontFamily: fonts.sansBold,
                          fontSize: 13.5,
                          color: colors.textPrimary,
                        }}
                      >
                        {formatPrice(order.total)}
                      </Text>
                    </View>
                  </View>
                </MotiView>
              );
            })}
          </View>
        ) : null}

        {/* Past Orders */}
        {pastOrders.length > 0 ? (
          <View style={{ gap: 14 }}>
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 11,
                letterSpacing: 1.1,
                color: colors.textSecondary,
                textTransform: 'uppercase',
              }}
            >
              Past Orders
            </Text>

            {pastOrders.map((order) => (
              <View
                key={order.id}
                className="rounded-3xl"
                style={[
                  shadows.card,
                  {
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                    padding: 16,
                  },
                ]}
              >
                <View className="flex-row items-center" style={{ gap: 12 }}>
                  <Image
                    source={{ uri: order.restaurantImage }}
                    style={{ width: 52, height: 52, borderRadius: 14 }}
                    contentFit="cover"
                  />
                  <View className="flex-1">
                    <Text
                      style={{
                        fontFamily: fonts.serifBold,
                        fontSize: 21,
                        color: colors.textPrimary,
                      }}
                    >
                      {order.restaurantName}
                    </Text>
                    <Text
                      style={{
                        fontFamily: fonts.sans,
                        fontSize: 11.5,
                        color: colors.textTertiary,
                        marginTop: 2,
                      }}
                    >
                      {formatShortOrderDate(order.placedAt)} · {order.addressShort}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 13.5,
                      color: colors.textPrimary,
                    }}
                  >
                    {formatPrice(order.total)}
                  </Text>
                </View>

                <Text
                  numberOfLines={2}
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 12.5,
                    color: colors.textSecondary,
                    marginTop: 12,
                  }}
                >
                  {order.items.map((i) => `${i.quantity}× ${i.name}`).join(' · ')}
                </Text>

                <View
                  className="flex-row items-center justify-between"
                  style={{
                    marginTop: 14,
                    paddingTop: 12,
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.sansMedium,
                      fontSize: 11.5,
                      color: colors.textTertiary,
                    }}
                  >
                    {order.orderNumber} · Delivered
                  </Text>

                  <Pressable
                    onPress={() => {
                      haptics.medium();
                      reorderPastOrder(order);
                    }}
                    className="flex-row items-center rounded-full active:opacity-80"
                    style={{
                      backgroundColor: colors.bronzeSoft,
                      borderWidth: 1,
                      borderColor: colors.borderBronze,
                      paddingHorizontal: 14,
                      paddingVertical: 7,
                      gap: 6,
                    }}
                  >
                    <RotateCcw size={12.5} color={colors.bronze} strokeWidth={2} />
                    <Text
                      style={{
                        fontFamily: fonts.sansSemiBold,
                        fontSize: 12,
                        color: colors.espresso,
                      }}
                    >
                      Reorder
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
      </View>
    </SafeAreaView>
  );
}
