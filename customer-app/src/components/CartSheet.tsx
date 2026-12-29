import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MotiView } from 'moti';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  selectActiveAddress,
  selectCartSubtotal,
  useAppStore,
} from '@/store/useAppStore';
import { Order } from '@/types';
import { colors, fonts, shadows } from '@/theme/tokens';
import { formatPrice } from '@/utils/format';
import { haptics } from '@/utils/haptics';
import { VegBadge } from './VegBadge';
import {
  LuxurySheet,
  LuxurySheetScrollView,
  LuxurySheetTextInput,
} from './LuxurySheet';

const TIP_OPTIONS = [0, 50, 100, 150];

export function CartSheet() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const cartSheetOpen = useAppStore((s) => s.cartSheetOpen);
  const closeCartSheet = useAppStore((s) => s.closeCartSheet);
  const cartItems = useAppStore((s) => s.cartItems);
  const subtotal = useAppStore(selectCartSubtotal);
  const activeAddress = useAppStore(selectActiveAddress);
  const tipAmount = useAppStore((s) => s.tipAmount);
  const conciergeNote = useAppStore((s) => s.conciergeNote);
  const setTipAmount = useAppStore((s) => s.setTipAmount);
  const setConciergeNote = useAppStore((s) => s.setConciergeNote);
  const incrementCartItem = useAppStore((s) => s.incrementCartItem);
  const decrementCartItem = useAppStore((s) => s.decrementCartItem);
  const clearCart = useAppStore((s) => s.clearCart);
  const openAddressSheet = useAppStore((s) => s.openAddressSheet);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const isPlacingOrder = useAppStore((s) => s.isPlacingOrder);

  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [orderSynced, setOrderSynced] = useState<boolean>(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  const snapPoints = useMemo(() => ['84%'], []);

  useEffect(() => {
    if (cartSheetOpen) {
      setConfirmedOrder(null);
      setOrderSynced(true);
      setSyncError(null);
    }
  }, [cartSheetOpen]);

  const deliveryFee = cartItems.length === 0 ? 0 : subtotal >= 1000 ? 0 : 65;
  const packagingFee = cartItems.length === 0 ? 0 : 45;
  const taxes = cartItems.length === 0 ? 0 : Math.round((subtotal + packagingFee) * 0.05);
  const total = subtotal + deliveryFee + packagingFee + taxes + tipAmount;

  const handleCheckout = useCallback(async () => {
    if (isPlacingOrder) return;
    haptics.success();
    const { order, synced, error } = await placeOrder();
    if (order) {
      setConfirmedOrder(order);
      setOrderSynced(synced);
      setSyncError(error ?? null);
    }
  }, [isPlacingOrder, placeOrder]);

  const footerContent =
    !confirmedOrder && cartItems.length > 0 ? (
      <View
        style={[
          shadows.sheet,
          {
            backgroundColor: colors.background,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingHorizontal: 20,
            paddingTop: 14,
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
      >
        <Pressable
          onPress={handleCheckout}
          disabled={isPlacingOrder}
          className="flex-row items-center justify-between rounded-full active:opacity-90"
          style={{
            backgroundColor: colors.espresso,
            height: 54,
            paddingHorizontal: 24,
            opacity: isPlacingOrder ? 0.8 : 1,
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 14.5,
                color: colors.surface,
              }}
            >
              {isPlacingOrder ? 'Sending to Kitchen…' : 'Confirm Concierge Order'}
            </Text>
            <Text
              style={{
                fontFamily: fonts.sans,
                fontSize: 11,
                color: 'rgba(250,248,245,0.68)',
              }}
            >
              {isPlacingOrder
                ? 'Syncing live with admin dashboard'
                : 'One-tap payment · Apple / UPI'}
            </Text>
          </View>
          <View className="flex-row items-center" style={{ gap: 8 }}>
            {isPlacingOrder ? (
              <ActivityIndicator size="small" color={colors.bronzeMuted} />
            ) : (
              <>
                <Text
                  style={{
                    fontFamily: fonts.sansBold,
                    fontSize: 15,
                    color: colors.bronzeMuted,
                  }}
                >
                  {formatPrice(total)}
                </Text>
                <ArrowRight size={16} color={colors.surface} strokeWidth={2.2} />
              </>
            )}
          </View>
        </Pressable>
      </View>
    ) : undefined;

  return (
    <LuxurySheet
      visible={cartSheetOpen}
      snapPoints={snapPoints}
      onDismiss={closeCartSheet}
      footer={footerContent}
      backdropOpacity={0.42}
    >
      <LuxurySheetScrollView
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingBottom: confirmedOrder ? 40 : 32,
        }}
      >
        {/* Header */}
        <View
          className="flex-row items-center justify-between"
          style={{ marginTop: 4, marginBottom: 18 }}
        >
          <View>
            <Text
              style={{
                fontFamily: fonts.serifBold,
                fontSize: 29,
                color: colors.textPrimary,
              }}
            >
              {confirmedOrder ? 'Order Confirmed' : 'Your Bag'}
            </Text>
            {!confirmedOrder && cartItems.length > 0 ? (
              <Text
                style={{
                  fontFamily: fonts.sans,
                  fontSize: 12.5,
                  color: colors.textSecondary,
                  marginTop: 2,
                }}
              >
                From {cartItems[0].restaurantName}
              </Text>
            ) : null}
          </View>

          <View className="flex-row items-center" style={{ gap: 8 }}>
            {!confirmedOrder && cartItems.length > 0 ? (
              <Pressable
                onPress={() => {
                  haptics.warning();
                  clearCart();
                }}
                className="items-center justify-center rounded-full"
                style={{
                  width: 36,
                  height: 36,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Trash2 size={15} color={colors.textSecondary} strokeWidth={1.8} />
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => {
                haptics.light();
                closeCartSheet();
              }}
              className="items-center justify-center rounded-full"
              style={{
                width: 36,
                height: 36,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <X size={16} color={colors.espresso} strokeWidth={1.8} />
            </Pressable>
          </View>
        </View>

        {/* Order Confirmation State */}
        {confirmedOrder ? (
          <MotiView
            from={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 16 }}
            className="items-center"
            style={{ paddingVertical: 28 }}
          >
            <View
              className="items-center justify-center rounded-full"
              style={{
                width: 82,
                height: 82,
                backgroundColor: colors.sageSoft,
                borderWidth: 1,
                borderColor: 'rgba(63,98,77,0.3)',
                marginBottom: 20,
              }}
            >
              <CheckCircle2 size={38} color={colors.sage} strokeWidth={1.8} />
            </View>

            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 11.5,
                letterSpacing: 1.2,
                color: colors.bronze,
                textTransform: 'uppercase',
              }}
            >
              Order {confirmedOrder.orderNumber}
            </Text>

            <Text
              style={{
                fontFamily: fonts.serifBold,
                fontSize: 30,
                color: colors.textPrimary,
                textAlign: 'center',
                marginTop: 6,
              }}
            >
              Curating your table
            </Text>

            <Text
              style={{
                fontFamily: fonts.sans,
                fontSize: 13.5,
                lineHeight: 20,
                color: colors.textSecondary,
                textAlign: 'center',
                marginTop: 8,
                maxWidth: 290,
              }}
            >
              {confirmedOrder.restaurantName} has received your order and will prepare it
              fresh for {confirmedOrder.addressShort}.
            </Text>

            <View
              className="w-full rounded-3xl"
              style={{
                marginTop: 26,
                padding: 18,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                gap: 10,
              }}
            >
              <View className="flex-row items-center justify-between">
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
                  Estimated arrival
                </Text>
                <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.sage }}>
                  {confirmedOrder.etaLabel}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
                  Total paid
                </Text>
                <Text style={{ fontFamily: fonts.sansBold, fontSize: 14, color: colors.textPrimary }}>
                  {formatPrice(confirmedOrder.total)}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
                  Admin Dashboard
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 12.5,
                    color: orderSynced ? colors.sage : colors.crimson,
                  }}
                >
                  {orderSynced ? 'Synced live' : 'Saved locally (offline)'}
                </Text>
              </View>
              {!orderSynced && syncError ? (
                <Text
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 11.5,
                    color: colors.textSecondary,
                    marginTop: 2,
                  }}
                >
                  {syncError}
                </Text>
              ) : null}
            </View>

            <Pressable
              onPress={() => {
                haptics.light();
                closeCartSheet();
                router.push('/(tabs)/orders');
              }}
              className="w-full items-center justify-center rounded-full active:opacity-85"
              style={{
                marginTop: 24,
                backgroundColor: colors.espresso,
                paddingVertical: 15,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 14,
                  color: colors.surface,
                }}
              >
                Track Live Order
              </Text>
            </Pressable>
          </MotiView>
        ) : cartItems.length === 0 ? (
          /* Empty Bag State */
          <View className="items-center justify-center" style={{ paddingVertical: 64 }}>
            <View
              className="items-center justify-center rounded-full"
              style={{
                width: 72,
                height: 72,
                backgroundColor: colors.bronzeSoft,
                borderWidth: 1,
                borderColor: colors.borderBronze,
                marginBottom: 18,
              }}
            >
              <ShoppingBag size={26} color={colors.bronze} strokeWidth={1.7} />
            </View>
            <Text
              style={{
                fontFamily: fonts.serifBold,
                fontSize: 24,
                color: colors.textPrimary,
              }}
            >
              Your bag is empty
            </Text>
            <Text
              style={{
                fontFamily: fonts.sans,
                fontSize: 13.5,
                lineHeight: 20,
                color: colors.textSecondary,
                textAlign: 'center',
                marginTop: 8,
                maxWidth: 260,
              }}
            >
              Explore our curated kitchens and add dishes crafted fresh to order.
            </Text>
            <Pressable
              onPress={() => {
                haptics.light();
                closeCartSheet();
              }}
              className="rounded-full"
              style={{
                marginTop: 22,
                backgroundColor: colors.espresso,
                paddingHorizontal: 24,
                paddingVertical: 12,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 13,
                  color: colors.surface,
                }}
              >
                Continue Exploring
              </Text>
            </Pressable>
          </View>
        ) : (
          /* Active Bag Contents */
          <View style={{ gap: 18 }}>
            {/* Delivery Address Summary */}
            <Pressable
              onPress={() => {
                haptics.light();
                closeCartSheet();
                setTimeout(() => openAddressSheet(), 260);
              }}
              className="flex-row items-center justify-between rounded-3xl active:opacity-80"
              style={{
                padding: 15,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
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
                  <MapPin size={16} color={colors.bronze} strokeWidth={1.9} />
                </View>
                <View className="flex-1">
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 13.5,
                      color: colors.textPrimary,
                    }}
                  >
                    {activeAddress.label}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 12,
                      color: colors.textSecondary,
                      marginTop: 1,
                    }}
                  >
                    {activeAddress.line1}
                  </Text>
                </View>
              </View>
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 12,
                  color: colors.bronze,
                  marginLeft: 8,
                }}
              >
                Change
              </Text>
            </Pressable>

            {/* Line Items Card */}
            <View
              className="rounded-3xl"
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                paddingHorizontal: 16,
              }}
            >
              {cartItems.map((item, idx) => (
                <View
                  key={item.cartKey}
                  style={{
                    paddingVertical: 15,
                    borderBottomWidth: idx < cartItems.length - 1 ? 1 : 0,
                    borderBottomColor: colors.border,
                    flexDirection: 'row',
                    gap: 12,
                  }}
                >
                  <Image
                    source={{ uri: item.dish.image }}
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 14,
                      backgroundColor: colors.surfaceSubtle,
                    }}
                    contentFit="cover"
                  />

                  <View className="flex-1">
                    <View className="flex-row items-center" style={{ gap: 6 }}>
                      <VegBadge isVeg={item.dish.isVeg} size="sm" />
                      <Text
                        numberOfLines={1}
                        className="flex-1"
                        style={{
                          fontFamily: fonts.sansSemiBold,
                          fontSize: 13.5,
                          color: colors.textPrimary,
                        }}
                      >
                        {item.dish.name}
                      </Text>
                    </View>

                    {item.portion ? (
                      <Text
                        style={{
                          fontFamily: fonts.sans,
                          fontSize: 11.5,
                          color: colors.textSecondary,
                          marginTop: 3,
                        }}
                      >
                        {item.portion.label}
                        {item.addOns.length > 0
                          ? ` · ${item.addOns.map((a) => a.label).join(', ')}`
                          : ''}
                      </Text>
                    ) : null}

                    {item.chefNote ? (
                      <Text
                        numberOfLines={1}
                        style={{
                          fontFamily: fonts.serifItalic,
                          fontSize: 13,
                          color: colors.bronze,
                          marginTop: 2,
                        }}
                      >
                        “{item.chefNote}”
                      </Text>
                    ) : null}

                    <View
                      className="flex-row items-center justify-between"
                      style={{ marginTop: 9 }}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.sansSemiBold,
                          fontSize: 13.5,
                          color: colors.textPrimary,
                        }}
                      >
                        {formatPrice(item.unitPrice * item.quantity)}
                      </Text>

                      {/* Quantity Stepper */}
                      <View
                        className="flex-row items-center rounded-full"
                        style={{
                          backgroundColor: colors.background,
                          borderWidth: 1,
                          borderColor: colors.borderStrong,
                          height: 30,
                          paddingHorizontal: 4,
                          gap: 6,
                        }}
                      >
                        <Pressable
                          onPress={() => {
                            haptics.light();
                            decrementCartItem(item.cartKey);
                          }}
                          hitSlop={6}
                          className="items-center justify-center rounded-full"
                          style={{ width: 22, height: 22 }}
                        >
                          <Minus size={12} color={colors.espresso} strokeWidth={2.2} />
                        </Pressable>

                        <Text
                          style={{
                            fontFamily: fonts.sansBold,
                            fontSize: 12,
                            color: colors.espresso,
                            minWidth: 14,
                            textAlign: 'center',
                          }}
                        >
                          {item.quantity}
                        </Text>

                        <Pressable
                          onPress={() => {
                            haptics.light();
                            incrementCartItem(item.cartKey);
                          }}
                          hitSlop={6}
                          className="items-center justify-center rounded-full"
                          style={{ width: 22, height: 22 }}
                        >
                          <Plus size={12} color={colors.espresso} strokeWidth={2.2} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>

            {/* Concierge Note */}
            <View>
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 11.5,
                  letterSpacing: 1,
                  color: colors.textSecondary,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Delivery Instructions
              </Text>
              <LuxurySheetTextInput
                value={conciergeNote}
                onChangeText={setConciergeNote}
                placeholder="Ring softly, leave with concierge, or request eco cutlery…"
                placeholderTextColor={colors.textTertiary}
                style={{
                  fontFamily: fonts.sans,
                  fontSize: 13,
                  color: colors.textPrimary,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 18,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                }}
              />
            </View>

            {/* Courier Appreciation */}
            <View>
              <View className="flex-row items-center justify-between" style={{ marginBottom: 9 }}>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 11.5,
                    letterSpacing: 1,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                  }}
                >
                  Courier Appreciation
                </Text>
                <Sparkles size={13} color={colors.bronze} strokeWidth={1.8} />
              </View>
              <View className="flex-row" style={{ gap: 9 }}>
                {TIP_OPTIONS.map((amt) => {
                  const active = tipAmount === amt;
                  return (
                    <Pressable
                      key={amt}
                      onPress={() => {
                        haptics.selection();
                        setTipAmount(amt);
                      }}
                      className="flex-1 items-center justify-center rounded-full"
                      style={{
                        paddingVertical: 10,
                        backgroundColor: active ? colors.bronzeSoft : colors.surface,
                        borderWidth: 1,
                        borderColor: active ? colors.bronze : colors.border,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: active ? fonts.sansSemiBold : fonts.sansMedium,
                          fontSize: 12.5,
                          color: colors.textPrimary,
                        }}
                      >
                        {amt === 0 ? 'None' : formatPrice(amt)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Refined Bill Summary */}
            <View
              className="rounded-3xl"
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 18,
                gap: 10,
              }}
            >
              <View className="flex-row justify-between">
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
                  Item Subtotal
                </Text>
                <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary }}>
                  {formatPrice(subtotal)}
                </Text>
              </View>

              <View className="flex-row justify-between">
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
                  White-Glove Delivery
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.sansMedium,
                    fontSize: 13,
                    color: deliveryFee === 0 ? colors.sage : colors.textPrimary,
                  }}
                >
                  {deliveryFee === 0 ? 'Complimentary' : formatPrice(deliveryFee)}
                </Text>
              </View>

              <View className="flex-row justify-between">
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
                  Insulated Packaging
                </Text>
                <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary }}>
                  {formatPrice(packagingFee)}
                </Text>
              </View>

              <View className="flex-row justify-between">
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
                  GST & Taxes
                </Text>
                <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary }}>
                  {formatPrice(taxes)}
                </Text>
              </View>

              {tipAmount > 0 ? (
                <View className="flex-row justify-between">
                  <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
                    Courier Appreciation
                  </Text>
                  <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary }}>
                    {formatPrice(tipAmount)}
                  </Text>
                </View>
              ) : null}

              <View
                style={{
                  borderTopWidth: 1,
                  borderTopColor: colors.border,
                  paddingTop: 12,
                  marginTop: 2,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 14.5,
                    color: colors.textPrimary,
                  }}
                >
                  To Pay
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.serifBold,
                    fontSize: 24,
                    color: colors.textPrimary,
                  }}
                >
                  {formatPrice(total)}
                </Text>
              </View>
            </View>
          </View>
        )}
      </LuxurySheetScrollView>
    </LuxurySheet>
  );
}
