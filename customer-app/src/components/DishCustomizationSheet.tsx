import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Check, Clock, Flame, Minus, Plus, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/store/useAppStore';
import { AddOnOption, PortionOption } from '@/types';
import { colors, fonts, shadows } from '@/theme/tokens';
import { formatPrice } from '@/utils/format';
import { haptics } from '@/utils/haptics';
import { VegBadge } from './VegBadge';
import {
  LuxurySheet,
  LuxurySheetScrollView,
  LuxurySheetTextInput,
} from './LuxurySheet';

export function DishCustomizationSheet() {
  const insets = useSafeAreaInsets();

  const active = useAppStore((s) => s.activeCustomizationDish);
  const closeDishCustomization = useAppStore((s) => s.closeDishCustomization);
  const addCustomizedDish = useAppStore((s) => s.addCustomizedDish);

  const [selectedPortion, setSelectedPortion] = useState<PortionOption | undefined>();
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnOption[]>([]);
  const [chefNote, setChefNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  const snapPoints = useMemo(() => ['84%'], []);

  useEffect(() => {
    if (active) {
      setSelectedPortion(active.dish.portions?.[0]);
      setSelectedAddOns([]);
      setChefNote('');
      setQuantity(1);
    }
  }, [active]);

  const toggleAddOn = (addon: AddOnOption) => {
    haptics.selection();
    setSelectedAddOns((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const unitPrice = useMemo(() => {
    if (!active) return 0;
    const addOnTotal = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
    return active.dish.price + (selectedPortion?.priceDelta ?? 0) + addOnTotal;
  }, [active, selectedPortion, selectedAddOns]);

  const totalPrice = unitPrice * quantity;

  const handleConfirm = useCallback(() => {
    if (!active) return;
    haptics.success();
    addCustomizedDish({
      dish: active.dish,
      restaurantName: active.restaurantName,
      portion: selectedPortion,
      addOns: selectedAddOns,
      chefNote,
      quantity,
    });
    closeDishCustomization();
  }, [
    active,
    selectedPortion,
    selectedAddOns,
    chefNote,
    quantity,
    addCustomizedDish,
    closeDishCustomization,
  ]);

  const footerContent = active ? (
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
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
        },
      ]}
    >
      {/* Quantity Stepper */}
      <View
        className="flex-row items-center rounded-full"
        style={{
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.borderStrong,
          height: 50,
          paddingHorizontal: 6,
          gap: 6,
        }}
      >
        <Pressable
          onPress={() => {
            haptics.light();
            setQuantity((q) => Math.max(1, q - 1));
          }}
          hitSlop={8}
          className="items-center justify-center rounded-full"
          style={{ width: 34, height: 34 }}
        >
          <Minus size={15} color={colors.espresso} strokeWidth={2.2} />
        </Pressable>

        <Text
          selectable={false}
          style={{
            fontFamily: fonts.sansBold,
            fontSize: 15,
            color: colors.textPrimary,
            minWidth: 20,
            textAlign: 'center',
          }}
        >
          {quantity}
        </Text>

        <Pressable
          onPress={() => {
            haptics.light();
            setQuantity((q) => q + 1);
          }}
          hitSlop={8}
          className="items-center justify-center rounded-full"
          style={{ width: 34, height: 34 }}
        >
          <Plus size={15} color={colors.espresso} strokeWidth={2.2} />
        </Pressable>
      </View>

      {/* Primary Espresso CTA */}
      <Pressable
        onPress={handleConfirm}
        className="flex-1 flex-row items-center justify-between rounded-full active:opacity-90"
        style={{
          backgroundColor: colors.espresso,
          height: 50,
          paddingHorizontal: 22,
        }}
      >
        <Text
          style={{
            fontFamily: fonts.sansSemiBold,
            fontSize: 14,
            color: colors.surface,
            letterSpacing: 0.2,
          }}
        >
          Add to Bag
        </Text>
        <Text
          style={{
            fontFamily: fonts.sansSemiBold,
            fontSize: 14,
            color: colors.bronzeMuted,
          }}
        >
          {formatPrice(totalPrice)}
        </Text>
      </Pressable>
    </View>
  ) : undefined;

  const dish = active?.dish;

  return (
    <LuxurySheet
      visible={Boolean(active)}
      snapPoints={snapPoints}
      onDismiss={closeDishCustomization}
      footer={footerContent}
      backdropOpacity={0.42}
    >
      {dish ? (
        <LuxurySheetScrollView
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 32,
          }}
        >
          {/* Hero Dish Photo */}
          <View
            className="relative overflow-hidden rounded-3xl"
            style={{
              width: '100%',
              aspectRatio: 16 / 10,
              marginTop: 4,
              backgroundColor: colors.surfaceSubtle,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Image
              source={{ uri: dish.image }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={260}
            />
            <Pressable
              onPress={() => {
                haptics.light();
                closeDishCustomization();
              }}
              className="items-center justify-center rounded-full"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                width: 34,
                height: 34,
                backgroundColor: 'rgba(250,248,245,0.88)',
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <X size={16} color={colors.espresso} strokeWidth={1.9} />
            </Pressable>
          </View>

          {/* Editorial Title & Description */}
          <View style={{ marginTop: 18 }}>
            <View className="flex-row items-center justify-between">
              <VegBadge isVeg={dish.isVeg} size="md" showLabel />
              <Text
                style={{
                  fontFamily: fonts.sans,
                  fontSize: 12,
                  color: colors.textTertiary,
                }}
              >
                {active?.restaurantName}
              </Text>
            </View>

            <Text
              style={{
                fontFamily: fonts.serifBold,
                fontSize: 29,
                lineHeight: 33,
                color: colors.textPrimary,
                marginTop: 10,
              }}
            >
              {dish.name}
            </Text>

            <Text
              style={{
                fontFamily: fonts.sans,
                fontSize: 13.5,
                lineHeight: 20,
                color: colors.textSecondary,
                marginTop: 8,
              }}
            >
              {dish.description}
            </Text>

            {/* Subtle Metadata Row */}
            <View className="flex-row items-center" style={{ gap: 14, marginTop: 12 }}>
              {dish.prepTime ? (
                <View className="flex-row items-center" style={{ gap: 5 }}>
                  <Clock size={12.5} color={colors.bronze} strokeWidth={1.9} />
                  <Text
                    style={{
                      fontFamily: fonts.sansMedium,
                      fontSize: 12,
                      color: colors.textSecondary,
                    }}
                  >
                    {dish.prepTime}
                  </Text>
                </View>
              ) : null}
              {dish.calories ? (
                <View className="flex-row items-center" style={{ gap: 5 }}>
                  <Flame size={12.5} color={colors.bronze} strokeWidth={1.9} />
                  <Text
                    style={{
                      fontFamily: fonts.sansMedium,
                      fontSize: 12,
                      color: colors.textSecondary,
                    }}
                  >
                    {dish.calories}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Portion Selection */}
          {dish.portions && dish.portions.length > 0 ? (
            <View style={{ marginTop: 26 }}>
              <View className="flex-row items-center justify-between" style={{ marginBottom: 10 }}>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 11.5,
                    letterSpacing: 1,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                  }}
                >
                  Select Portion
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.sansMedium,
                    fontSize: 11,
                    color: colors.bronze,
                  }}
                >
                  Required
                </Text>
              </View>

              <View
                className="overflow-hidden rounded-3xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                {dish.portions.map((portion, idx) => {
                  const isSelected = selectedPortion?.id === portion.id;
                  return (
                    <Pressable
                      key={portion.id}
                      onPress={() => {
                        haptics.selection();
                        setSelectedPortion(portion);
                      }}
                      className="flex-row items-center justify-between active:opacity-80"
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                        borderBottomWidth: idx < dish.portions!.length - 1 ? 1 : 0,
                        borderBottomColor: colors.border,
                        backgroundColor: isSelected ? colors.bronzeSoft : colors.surface,
                      }}
                    >
                      <View className="flex-1" style={{ paddingRight: 10 }}>
                        <Text
                          style={{
                            fontFamily: isSelected ? fonts.sansSemiBold : fonts.sansMedium,
                            fontSize: 14,
                            color: colors.textPrimary,
                          }}
                        >
                          {portion.label}
                        </Text>
                        <Text
                          style={{
                            fontFamily: fonts.sans,
                            fontSize: 12,
                            color: colors.textSecondary,
                            marginTop: 2,
                          }}
                        >
                          {portion.serves}
                        </Text>
                      </View>

                      <View className="flex-row items-center" style={{ gap: 10 }}>
                        <Text
                          style={{
                            fontFamily: fonts.sansMedium,
                            fontSize: 13,
                            color: portion.priceDelta > 0 ? colors.textPrimary : colors.textTertiary,
                          }}
                        >
                          {portion.priceDelta > 0
                            ? `+${formatPrice(portion.priceDelta)}`
                            : 'Included'}
                        </Text>
                        <View
                          className="items-center justify-center rounded-full"
                          style={{
                            width: 20,
                            height: 20,
                            borderWidth: 1.5,
                            borderColor: isSelected ? colors.espresso : colors.borderStrong,
                            backgroundColor: isSelected ? colors.espresso : 'transparent',
                          }}
                        >
                          {isSelected ? (
                            <View
                              style={{
                                width: 6,
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: colors.surface,
                              }}
                            />
                          ) : null}
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Artisanal Add-Ons */}
          {dish.addOns && dish.addOns.length > 0 ? (
            <View style={{ marginTop: 24 }}>
              <View className="flex-row items-center justify-between" style={{ marginBottom: 10 }}>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 11.5,
                    letterSpacing: 1,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                  }}
                >
                  Artisanal Add-Ons
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 11,
                    color: colors.textTertiary,
                  }}
                >
                  Optional
                </Text>
              </View>

              <View
                className="overflow-hidden rounded-3xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                {dish.addOns.map((addon, idx) => {
                  const checked = selectedAddOns.some((a) => a.id === addon.id);
                  return (
                    <Pressable
                      key={addon.id}
                      onPress={() => toggleAddOn(addon)}
                      className="flex-row items-center justify-between active:opacity-80"
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                        borderBottomWidth: idx < dish.addOns!.length - 1 ? 1 : 0,
                        borderBottomColor: colors.border,
                        backgroundColor: checked ? colors.bronzeSoft : colors.surface,
                      }}
                    >
                      <View className="flex-row items-center flex-1" style={{ gap: 10, paddingRight: 10 }}>
                        <VegBadge isVeg={addon.isVeg} size="sm" />
                        <Text
                          style={{
                            fontFamily: checked ? fonts.sansSemiBold : fonts.sansMedium,
                            fontSize: 13.5,
                            color: colors.textPrimary,
                          }}
                        >
                          {addon.label}
                        </Text>
                      </View>

                      <View className="flex-row items-center" style={{ gap: 10 }}>
                        <Text
                          style={{
                            fontFamily: fonts.sansMedium,
                            fontSize: 13,
                            color: colors.textPrimary,
                          }}
                        >
                          +{formatPrice(addon.price)}
                        </Text>
                        <View
                          className="items-center justify-center rounded-md"
                          style={{
                            width: 20,
                            height: 20,
                            borderWidth: 1.5,
                            borderColor: checked ? colors.espresso : colors.borderStrong,
                            backgroundColor: checked ? colors.espresso : 'transparent',
                          }}
                        >
                          {checked ? (
                            <Check size={12} color={colors.surface} strokeWidth={2.6} />
                          ) : null}
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Chef's Notes */}
          <View style={{ marginTop: 24 }}>
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 11.5,
                letterSpacing: 1,
                color: colors.textSecondary,
                textTransform: 'uppercase',
                marginBottom: 10,
              }}
            >
              Chef’s Note
            </Text>
            <LuxurySheetTextInput
              value={chefNote}
              onChangeText={setChefNote}
              multiline
              maxLength={140}
              placeholder="Allergies, reduced spice, extra napkins, or plating notes…"
              placeholderTextColor={colors.textTertiary}
              style={{
                fontFamily: fonts.sans,
                fontSize: 13.5,
                color: colors.textPrimary,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 20,
                paddingHorizontal: 16,
                paddingTop: 14,
                paddingBottom: 14,
                minHeight: 84,
                textAlignVertical: 'top',
              }}
            />
          </View>
        </LuxurySheetScrollView>
      ) : null}
    </LuxurySheet>
  );
}
