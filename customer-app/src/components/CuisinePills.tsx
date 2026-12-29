import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { CUISINE_ITEMS } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { colors, fonts, shadows } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

export function CuisinePills() {
  const selectedCuisine = useAppStore((s) => s.selectedCuisine);
  const setSelectedCuisine = useAppStore((s) => s.setSelectedCuisine);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingVertical: 4,
        gap: 9,
      }}
    >
      {CUISINE_ITEMS.map((item) => {
        const isActive = selectedCuisine === item.key;
        return (
          <Pressable
            key={item.key}
            onPress={() => {
              haptics.selection();
              setSelectedCuisine(item.key);
            }}
            className="rounded-full active:opacity-80"
            style={[
              !isActive ? shadows.pill : undefined,
              {
                paddingHorizontal: 16,
                paddingVertical: 9,
                backgroundColor: isActive ? colors.bronzeSoft : colors.surface,
                borderWidth: 1,
                borderColor: isActive ? colors.bronze : colors.border,
              },
            ]}
          >
            <Text
              style={{
                fontFamily: isActive ? fonts.sansSemiBold : fonts.sansMedium,
                fontSize: 12.5,
                color: isActive ? colors.espresso : colors.textSecondary,
                letterSpacing: 0.15,
              }}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
