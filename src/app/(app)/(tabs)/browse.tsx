import { VStack } from '@nkzw/stack';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Food, FoodCategory } from '../../../types/index.ts';
import FoodRow from '../../../components/FoodRow.tsx';
import { getFoodsByCategory } from '../../../db/queries.ts';
import { CATEGORIES } from '../../../lib/constants.ts';
import colors from '../../../ui/colors.ts';

export default function BrowseScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>('Seafood');
  const [foods, setFoods] = useState<Food[]>([]);

  useEffect(() => {
    (async () => {
      const results = await getFoodsByCategory(db, selectedCategory);
      setFoods(results);
    })();
  }, [db, selectedCategory]);

  const handleFoodPress = useCallback(
    (food: Food) => {
      router.push(`/food/${food.id}` as never);
    },
    [router],
  );

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background, flex: 1 }}>
      <VStack flex1 gap={16} padding={16}>
        <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700' }}>Browse Foods</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
          {CATEGORIES.map((category) => {
            const isSelected = category === selectedCategory;
            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={{
                  backgroundColor: isSelected ? colors.accent + '20' : 'rgba(255,255,255,0.06)',
                  borderColor: isSelected ? colors.accent : colors.border,
                  borderRadius: 20,
                  borderWidth: 1,
                  marginRight: 8,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                }}
              >
                <Text
                  style={{
                    color: isSelected ? colors.accent : colors.textSecondary,
                    fontSize: 14,
                    fontWeight: '500',
                  }}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <FlatList
          data={foods}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <FoodRow food={item} onPress={() => handleFoodPress(item)} />}
        />
      </VStack>
    </SafeAreaView>
  );
}
