import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, fonts } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  ctaLabel?: string;
  onCtaPress?: () => void;
}

export function EmptyState({
  icon,
  title,
  subtitle,
  ctaLabel,
  onCtaPress,
}: EmptyStateProps) {
  return (
    <View
      className="items-center justify-center"
      style={{ paddingHorizontal: 32, paddingVertical: 56 }}
    >
      <View
        className="items-center justify-center rounded-full"
        style={{
          width: 68,
          height: 68,
          backgroundColor: colors.bronzeSoft,
          borderWidth: 1,
          borderColor: colors.borderBronze,
          marginBottom: 20,
        }}
      >
        {icon}
      </View>

      <Text
        style={{
          fontFamily: fonts.serifBold,
          fontSize: 24,
          color: colors.textPrimary,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>

      <Text
        style={{
          fontFamily: fonts.sans,
          fontSize: 13.5,
          lineHeight: 20,
          color: colors.textSecondary,
          textAlign: 'center',
          marginTop: 8,
          maxWidth: 280,
        }}
      >
        {subtitle}
      </Text>

      {ctaLabel && onCtaPress ? (
        <Pressable
          onPress={() => {
            haptics.light();
            onCtaPress();
          }}
          className="rounded-full active:opacity-85"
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
              letterSpacing: 0.3,
            }}
          >
            {ctaLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
