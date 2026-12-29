import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { FILTER_CHIPS } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { SortKey } from '@/types';
import { colors, fonts } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';
import { LuxurySheet, LuxurySheetScrollView } from './LuxurySheet';

const SORT_OPTIONS: { key: SortKey; label: string; subtitle: string }[] = [
  { key: 'curated', label: 'Concierge Curated', subtitle: 'Our editors’ seasonal ordering' },
  { key: 'rating', label: 'Highest Rated', subtitle: '4.5+ Michelin-inspired picks first' },
  { key: 'eta', label: 'Fastest Arrival', subtitle: 'Shortest kitchen-to-door time' },
  { key: 'priceLow', label: 'Cost: Low to High', subtitle: 'Starting with everyday boutiques' },
  { key: 'priceHigh', label: 'Cost: High to Low', subtitle: 'Fine-dining tasting menus first' },
];

export function FiltersSheet() {
  const filtersSheetOpen = useAppStore((s) => s.filtersSheetOpen);
  const closeFiltersSheet = useAppStore((s) => s.closeFiltersSheet);
  const activeFilters = useAppStore((s) => s.activeFilters);
  const sortBy = useAppStore((s) => s.sortBy);
  const toggleFilter = useAppStore((s) => s.toggleFilter);
  const setSortBy = useAppStore((s) => s.setSortBy);
  const clearFilters = useAppStore((s) => s.clearFilters);

  const snapPoints = useMemo(() => ['68%'], []);

  return (
    <LuxurySheet
      visible={filtersSheetOpen}
      snapPoints={snapPoints}
      onDismiss={closeFiltersSheet}
      backdropOpacity={0.38}
    >
      <LuxurySheetScrollView
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 34 }}
      >
        <View className="flex-row items-center justify-between" style={{ marginTop: 4, marginBottom: 20 }}>
          <Text
            style={{
              fontFamily: fonts.serifBold,
              fontSize: 28,
              color: colors.textPrimary,
            }}
          >
            Refine Selection
          </Text>

          <Pressable
            onPress={() => {
              haptics.light();
              closeFiltersSheet();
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

        {/* Sort By */}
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
          Order By
        </Text>

        <View
          className="overflow-hidden rounded-3xl"
          style={{
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 24,
          }}
        >
          {SORT_OPTIONS.map((option, idx) => {
            const isSelected = sortBy === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => {
                  haptics.selection();
                  setSortBy(option.key);
                }}
                className="flex-row items-center justify-between active:opacity-80"
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderBottomWidth: idx < SORT_OPTIONS.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                  backgroundColor: isSelected ? colors.bronzeSoft : colors.surface,
                }}
              >
                <View className="flex-1" style={{ paddingRight: 12 }}>
                  <Text
                    style={{
                      fontFamily: isSelected ? fonts.sansSemiBold : fonts.sansMedium,
                      fontSize: 14,
                      color: colors.textPrimary,
                    }}
                  >
                    {option.label}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 11.5,
                      color: colors.textSecondary,
                      marginTop: 2,
                    }}
                  >
                    {option.subtitle}
                  </Text>
                </View>

                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 22,
                    height: 22,
                    borderWidth: 1.5,
                    borderColor: isSelected ? colors.espresso : colors.borderStrong,
                    backgroundColor: isSelected ? colors.espresso : 'transparent',
                  }}
                >
                  {isSelected ? <Check size={12} color={colors.surface} strokeWidth={2.5} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Preferences */}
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
          Dietary & Curations
        </Text>

        <View className="flex-row flex-wrap" style={{ gap: 9, marginBottom: 28 }}>
          {FILTER_CHIPS.map((chip) => {
            const isActive = activeFilters.includes(chip.key);
            return (
              <Pressable
                key={chip.key}
                onPress={() => {
                  haptics.selection();
                  toggleFilter(chip.key);
                }}
                className="rounded-full"
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  backgroundColor: isActive ? colors.espresso : colors.surface,
                  borderWidth: 1,
                  borderColor: isActive ? colors.espresso : colors.border,
                }}
              >
                <Text
                  style={{
                    fontFamily: isActive ? fonts.sansSemiBold : fonts.sansMedium,
                    fontSize: 13,
                    color: isActive ? colors.surface : colors.textPrimary,
                  }}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Action Row */}
        <View className="flex-row items-center" style={{ gap: 12 }}>
          <Pressable
            onPress={() => {
              haptics.light();
              clearFilters();
            }}
            className="items-center justify-center rounded-full active:opacity-75"
            style={{
              paddingHorizontal: 22,
              paddingVertical: 15,
              borderWidth: 1,
              borderColor: colors.borderStrong,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 13.5,
                color: colors.textPrimary,
              }}
            >
              Reset
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              haptics.medium();
              closeFiltersSheet();
            }}
            className="flex-1 items-center justify-center rounded-full active:opacity-85"
            style={{
              paddingVertical: 15,
              backgroundColor: colors.espresso,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 13.5,
                color: colors.surface,
                letterSpacing: 0.25,
              }}
            >
              Apply Preferences
            </Text>
          </Pressable>
        </View>
      </LuxurySheetScrollView>
    </LuxurySheet>
  );
}
