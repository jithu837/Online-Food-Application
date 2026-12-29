import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Briefcase, Check, Home, MapPin, Plus, X } from 'lucide-react-native';
import { useAppStore } from '@/store/useAppStore';
import { colors, fonts } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';
import {
  LuxurySheet,
  LuxurySheetScrollView,
  LuxurySheetTextInput,
} from './LuxurySheet';

export function AddressSheet() {
  const addressSheetOpen = useAppStore((s) => s.addressSheetOpen);
  const closeAddressSheet = useAppStore((s) => s.closeAddressSheet);
  const addresses = useAppStore((s) => s.addresses);
  const selectedAddressId = useAppStore((s) => s.selectedAddressId);
  const selectAddress = useAppStore((s) => s.selectAddress);
  const addAddress = useAppStore((s) => s.addAddress);

  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [shortName, setShortName] = useState('');
  const [line1, setLine1] = useState('');

  const snapPoints = useMemo(() => ['62%', '84%'], []);

  const handleClose = () => {
    setAdding(false);
    closeAddressSheet();
  };

  const handleAddAddress = () => {
    if (!shortName.trim() || !line1.trim()) return;
    haptics.success();
    addAddress({
      label: label.trim() || `Saved — ${shortName.trim()}`,
      shortName: shortName.trim(),
      line1: line1.trim(),
      line2: 'Bengaluru',
      etaNote: '20–30 min avg.',
      type: 'other',
    });
    setLabel('');
    setShortName('');
    setLine1('');
    setAdding(false);
  };

  return (
    <LuxurySheet
      visible={addressSheetOpen}
      snapPoints={snapPoints}
      onDismiss={handleClose}
      backdropOpacity={0.38}
    >
      <LuxurySheetScrollView
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 36 }}
      >
        <View className="flex-row items-center justify-between" style={{ marginTop: 4, marginBottom: 18 }}>
          <View>
            <Text
              style={{
                fontFamily: fonts.serifBold,
                fontSize: 28,
                color: colors.textPrimary,
              }}
            >
              Delivery Address
            </Text>
            <Text
              style={{
                fontFamily: fonts.sans,
                fontSize: 12.5,
                color: colors.textSecondary,
                marginTop: 2,
              }}
            >
              Select where our concierge should arrive
            </Text>
          </View>

          <Pressable
            onPress={() => {
              haptics.light();
              closeAddressSheet();
            }}
            className="items-center justify-center rounded-full active:opacity-70"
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

        {/* Saved Addresses List */}
        <View style={{ gap: 12 }}>
          {addresses.map((addr) => {
            const isSelected = addr.id === selectedAddressId;
            const Icon =
              addr.type === 'home' ? Home : addr.type === 'work' ? Briefcase : MapPin;

            return (
              <Pressable
                key={addr.id}
                onPress={() => {
                  haptics.selection();
                  selectAddress(addr.id);
                }}
                className="flex-row items-start rounded-3xl active:opacity-85"
                style={{
                  padding: 16,
                  backgroundColor: isSelected ? colors.bronzeSoft : colors.surface,
                  borderWidth: 1,
                  borderColor: isSelected ? colors.bronze : colors.border,
                  gap: 14,
                }}
              >
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: isSelected ? colors.espresso : colors.surfaceSubtle,
                  }}
                >
                  <Icon
                    size={16}
                    color={isSelected ? colors.surface : colors.espresso}
                    strokeWidth={1.8}
                  />
                </View>

                <View className="flex-1">
                  <View className="flex-row items-center justify-between">
                    <Text
                      style={{
                        fontFamily: fonts.sansSemiBold,
                        fontSize: 14.5,
                        color: colors.textPrimary,
                      }}
                    >
                      {addr.label}
                    </Text>
                    {isSelected ? (
                      <View
                        className="items-center justify-center rounded-full"
                        style={{
                          width: 22,
                          height: 22,
                          backgroundColor: colors.espresso,
                        }}
                      >
                        <Check size={12} color={colors.surface} strokeWidth={2.5} />
                      </View>
                    ) : null}
                  </View>

                  <Text
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 12.5,
                      lineHeight: 18,
                      color: colors.textSecondary,
                      marginTop: 4,
                    }}
                  >
                    {addr.line1}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 12,
                      color: colors.textTertiary,
                      marginTop: 1,
                    }}
                  >
                    {addr.line2} · {addr.etaNote}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Add New Address */}
        {!adding ? (
          <Pressable
            onPress={() => {
              haptics.light();
              setAdding(true);
            }}
            className="flex-row items-center justify-center rounded-full active:opacity-80"
            style={{
              marginTop: 18,
              paddingVertical: 14,
              borderWidth: 1,
              borderStyle: 'dashed',
              borderColor: colors.bronze,
              backgroundColor: 'transparent',
              gap: 8,
            }}
          >
            <Plus size={16} color={colors.bronze} strokeWidth={2} />
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 13.5,
                color: colors.espresso,
              }}
            >
              Add a new residence or studio
            </Text>
          </Pressable>
        ) : (
          <View
            className="rounded-3xl"
            style={{
              marginTop: 18,
              padding: 18,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              gap: 12,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 13.5,
                color: colors.textPrimary,
              }}
            >
              New Delivery Location
            </Text>

            <LuxurySheetTextInput
              value={shortName}
              onChangeText={setShortName}
              placeholder="Neighbourhood (e.g., Ulsoor, Whitefield)"
              placeholderTextColor={colors.textTertiary}
              style={{
                fontFamily: fonts.sans,
                fontSize: 13.5,
                color: colors.textPrimary,
                backgroundColor: colors.background,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingVertical: 11,
              }}
            />

            <LuxurySheetTextInput
              value={label}
              onChangeText={setLabel}
              placeholder="Label (e.g., Penthouse, Gallery)"
              placeholderTextColor={colors.textTertiary}
              style={{
                fontFamily: fonts.sans,
                fontSize: 13.5,
                color: colors.textPrimary,
                backgroundColor: colors.background,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingVertical: 11,
              }}
            />

            <LuxurySheetTextInput
              value={line1}
              onChangeText={setLine1}
              placeholder="Street address & apartment number"
              placeholderTextColor={colors.textTertiary}
              style={{
                fontFamily: fonts.sans,
                fontSize: 13.5,
                color: colors.textPrimary,
                backgroundColor: colors.background,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingVertical: 11,
              }}
            />

            <View className="flex-row" style={{ gap: 10, marginTop: 4 }}>
              <Pressable
                onPress={() => setAdding(false)}
                className="flex-1 items-center justify-center rounded-full"
                style={{
                  paddingVertical: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.sansMedium,
                    fontSize: 13,
                    color: colors.textSecondary,
                  }}
                >
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={handleAddAddress}
                className="flex-1 items-center justify-center rounded-full active:opacity-85"
                style={{
                  paddingVertical: 12,
                  backgroundColor: colors.espresso,
                  opacity: shortName.trim() && line1.trim() ? 1 : 0.45,
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 13,
                    color: colors.surface,
                  }}
                >
                  Save Address
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </LuxurySheetScrollView>
    </LuxurySheet>
  );
}
