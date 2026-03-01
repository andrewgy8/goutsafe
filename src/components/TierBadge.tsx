import { View, Text } from 'react-native';
import type { Tier } from '../types/index.ts';
import { TIER_CONFIG } from '../lib/constants.ts';

interface TierBadgeProps {
  size?: 'lg' | 'sm';
  tier: Tier;
}

export default function TierBadge({ size = 'sm', tier }: TierBadgeProps) {
  const config = TIER_CONFIG[tier];
  const isLarge = size === 'lg';

  return (
    <View
      style={{
        alignItems: 'center',
        backgroundColor: config.color + '20',
        borderColor: config.color + '40',
        borderRadius: isLarge ? 16 : 12,
        borderWidth: 1,
        flexDirection: 'row',
        gap: isLarge ? 8 : 4,
        paddingHorizontal: isLarge ? 16 : 8,
        paddingVertical: isLarge ? 8 : 4,
      }}
    >
      <Text style={{ fontSize: isLarge ? 18 : 12 }}>{config.emoji}</Text>
      <Text
        style={{
          color: config.color,
          fontSize: isLarge ? 16 : 12,
          fontWeight: '600',
        }}
      >
        {config.label}
      </Text>
    </View>
  );
}
