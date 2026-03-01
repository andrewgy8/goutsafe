import { Pressable, Text, View } from 'react-native';
import type { Food } from '../types/index.ts';
import { TIER_CONFIG } from '../lib/constants.ts';
import colors from '../ui/colors.ts';
import TierBadge from './TierBadge.tsx';

interface FoodRowProps {
  food: Food;
  onPress: () => void;
}

export default function FoodRow({ food, onPress }: FoodRowProps) {
  const tierColor = TIER_CONFIG[food.tier].color;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: 'center',
        backgroundColor: pressed ? 'rgba(255,255,255,0.04)' : 'transparent',
        borderBottomColor: colors.border,
        borderBottomWidth: 1,
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
      })}
    >
      <View
        style={{
          backgroundColor: tierColor,
          borderRadius: 6,
          height: 12,
          width: 12,
        }}
      />
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '500' }}>{food.name}</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2 }}>
          {food.category}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
          {food.purinesPer100g}mg/100g
        </Text>
        <TierBadge size="sm" tier={food.tier} />
      </View>
    </Pressable>
  );
}
