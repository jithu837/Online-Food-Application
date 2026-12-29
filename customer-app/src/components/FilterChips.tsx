import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SlidersHorizontal } from 'lucide-react-native';
import { FILTER_CHIPS } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { colors, fonts } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

export function FilterChips() {
  const activeFilters = useAppStore((s) => s.activeFilters);
  const sortBy = useAppStore((s) => s.sortBy);
  const toggleFilter = useAppStore((s) => s.toggleFilter);
  const openFiltersSheet = useAppStore((s) => s.openFiltersSheet);

  const hasSheetFilters = activeFilters.length > 0 || sortBy !== 'curated';

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingVertical: 2,
        gap: 8,
        alignItems: 'center',
      }}
    >
      {/* Refine trigger opening bottom sheet */}
      <Pressable
        onPress={() => {
          haptics.light();
          openFiltersSheet();
        }}
        className="flex-row items-center rounded-full active:opacity-80"
        style={{
          paddingHorizontal: 13,
          paddingVertical: 7.5,
          gap: 6,
          backgroundColor: hasSheetFilters ? colors.espresso : colors.surface,
          borderWidth: 1,
          borderColor: hasSheetFilters ? colors.espresso : colors.border,
        }}
      >
        <SlidersHorizontal
          size={13}
          color={hasSheetFilters ? colors.surface : colors.espresso}
          strokeWidth={1.8}
        />
        <Text
          style={{
            fontFamily: fonts.sansMedium,
            fontSize: 12,
            color: hasSheetFilters ? colors.surface : colors.espresso,
          }}
        >
          Refine
        </Text>
      </Pressable>

      <View
        style={{
          width: 1,
          height: 16,
          backgroundColor: colors.border,
          marginHorizontal: 2,
        }}
      />

      {FILTER_CHIPS.map((chip) => {
        const isActive = activeFilters.includes(chip.key);
        const isVegChip = chip.key === 'pureVeg';

        return (
          <Pressable
            key={chip.key}
            onPress={() => {
              haptics.selection();
              toggleFilter(chip.key);
            }}
            className="flex-row items-center rounded-full active:opacity-80"
            style={{
              paddingHorizontal: 13,
              paddingVertical: 7.5,
              gap: 6,
              backgroundColor: isActive
                ? isVegChip
                  ? colors.sageSoft
                  : colors.espresso
                : 'transparent',
              borderWidth: 1,
              borderColor: isActive
                ? isVegChip
                  ? colors.sage
                  : colors.espresso
                : colors.border,
            }}
          >
            {isVegChip ? (
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: colors.sage,
                }}
              />
            ) : null}
            <Text
              style={{
                fontFamily: isActive ? fonts.sansSemiBold : fonts.sansMedium,
                fontSize: 12,
                color: isActive
                  ? isVegChip
                    ? colors.sage
                    : colors.surface
                  : colors.textSecondary,
              }}
            >
              {chip.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
