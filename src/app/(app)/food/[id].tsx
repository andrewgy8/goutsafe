import _AntDesign from '@expo/vector-icons/AntDesign.js';
import { type IconProps } from '@expo/vector-icons/build/createIconSet.js';
import { VStack } from '@nkzw/stack';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { FC, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import type { Food } from '../../../types/index.ts';
import PurineBar from '../../../components/PurineBar.tsx';
import TierBadge from '../../../components/TierBadge.tsx';
import { getFoodById } from '../../../db/queries.ts';
import { TIER_CONFIG } from '../../../lib/constants.ts';
import useAppStore from '../../../store/app-store.ts';
import colors from '../../../ui/colors.ts';

const AntDesign = _AntDesign as unknown as FC<IconProps<string>>;

export default function FoodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const { favorites, toggleFavorite } = useAppStore();
  const [food, setFood] = useState<Food | null>(null);
  const [loading, setLoading] = useState(true);

  const isFavorite = food ? favorites.includes(food.id) : false;

  useEffect(() => {
    (async () => {
      if (id) {
        const result = await getFoodById(db, id);
        setFood(result);
      }
      setLoading(false);
    })();
  }, [db, id]);

  if (loading) {
    return (
      <VStack alignCenter center flex1 style={{ backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.accent} size="large" />
      </VStack>
    );
  }

  if (!food) {
    return (
      <VStack alignCenter center flex1 style={{ backgroundColor: colors.background }}>
        <Text style={{ color: colors.textSecondary, fontSize: 16 }}>Food not found</Text>
      </VStack>
    );
  }

  const tierConfig = TIER_CONFIG[food.tier];

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => toggleFavorite(food.id)}>
              <AntDesign
                color={isFavorite ? colors.tierRed : colors.textSecondary}
                name={isFavorite ? 'heart' : 'hearto'}
                size={22}
              />
            </Pressable>
          ),
          headerTitle: food.name,
        }}
      />
      <ScrollView
        contentContainerStyle={{ gap: 20, padding: 16 }}
        style={{ backgroundColor: colors.background, flex: 1 }}
      >
        {/* Tier card */}
        <View
          style={{
            alignItems: 'center',
            backgroundColor: tierConfig.color + '15',
            borderColor: tierConfig.color + '30',
            borderRadius: 16,
            borderWidth: 1,
            gap: 8,
            padding: 24,
          }}
        >
          <TierBadge size="lg" tier={food.tier} />
          <Text
            style={{
              color: colors.textSecondary,
              fontSize: 14,
              textAlign: 'center',
            }}
          >
            {tierConfig.description}
          </Text>
        </View>

        {/* Purine info */}
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Per 100g</Text>
              <Text
                style={{
                  color: colors.text,
                  fontSize: 24,
                  fontWeight: '700',
                }}
              >
                {food.purinesPer100g}mg
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                Per serving ({food.servingSize})
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontSize: 24,
                  fontWeight: '700',
                }}
              >
                {food.purinesPerServing}mg
              </Text>
            </View>
          </View>

          <PurineBar
            label={`${food.purinesPerServing}mg per serving`}
            purines={food.purinesPerServing}
          />
        </View>

        {/* Tip card */}
        <View
          style={{
            backgroundColor: 'rgba(255,255,255,0.04)',
            borderColor: colors.border,
            borderRadius: 12,
            borderWidth: 1,
            flexDirection: 'row',
            gap: 10,
            padding: 14,
          }}
        >
          <AntDesign color={colors.tierYellow} name="bulb1" size={20} />
          <Text
            style={{
              color: colors.text,
              flex: 1,
              fontSize: 15,
              lineHeight: 22,
            }}
          >
            {food.tip}
          </Text>
        </View>

        {/* Category + source */}
        <View style={{ gap: 8 }}>
          <View
            style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Category</Text>
            <Text style={{ color: colors.text, fontSize: 14 }}>{food.category}</Text>
          </View>
          <View
            style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Data confidence</Text>
            <Text style={{ color: colors.text, fontSize: 14 }}>
              {food.source === 'measured' ? 'Lab measured' : 'Estimated'}
            </Text>
          </View>
          {food.tierOverride && (
            <View
              style={{
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Special note</Text>
              <Text style={{ color: colors.tierYellow, fontSize: 14 }}>Tier manually adjusted</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </>
  );
}
