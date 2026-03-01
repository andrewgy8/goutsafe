import { VStack } from '@nkzw/stack';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Food } from '../../../types/index.ts';
import FoodRow from '../../../components/FoodRow.tsx';
import SearchInput from '../../../components/SearchInput.tsx';
import { searchFoods } from '../../../db/queries.ts';
import useAppStore from '../../../store/app-store.ts';
import colors from '../../../ui/colors.ts';

export default function SearchScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { addRecentSearch, clearRecentSearches, recentSearches } = useAppStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Food[]>([]);

  useEffect(() => {
    if (query.length === 0) {
      setResults([]);
      return;
    }

    const timeout = setTimeout(async () => {
      const foods = await searchFoods(db, query);
      setResults(foods);
    }, 300);

    return () => clearTimeout(timeout);
  }, [db, query]);

  const handleFoodPress = useCallback(
    (food: Food) => {
      if (query) addRecentSearch(query);
      router.push(`/food/${food.id}` as never);
    },
    [addRecentSearch, query, router],
  );

  const handleRecentPress = useCallback((search: string) => {
    setQuery(search);
  }, []);

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background, flex: 1 }}>
      <VStack flex1 gap={16} padding={16}>
        <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700' }}>GoutSafe</Text>

        <SearchInput
          onChangeText={setQuery}
          onSubmit={() => {
            if (query) addRecentSearch(query);
          }}
          placeholder="Search foods..."
          value={query}
        />

        {query.length === 0 ? (
          <View style={{ gap: 16 }}>
            {recentSearches.length > 0 && (
              <View style={{ gap: 8 }}>
                <View
                  style={{
                    alignItems: 'center',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text
                    style={{
                      color: colors.textSecondary,
                      fontSize: 14,
                      fontWeight: '600',
                      textTransform: 'uppercase',
                    }}
                  >
                    Recent Searches
                  </Text>
                  <Pressable onPress={clearRecentSearches}>
                    <Text style={{ color: colors.accent, fontSize: 14 }}>Clear</Text>
                  </Pressable>
                </View>
                {recentSearches.map((search) => (
                  <Pressable
                    key={search}
                    onPress={() => handleRecentPress(search)}
                    style={{
                      paddingVertical: 8,
                    }}
                  >
                    <Text style={{ color: colors.text, fontSize: 16 }}>{search}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        ) : results.length > 0 ? (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <FoodRow food={item} onPress={() => handleFoodPress(item)} />}
          />
        ) : (
          <VStack alignCenter center flex1>
            <Text style={{ color: colors.textSecondary, fontSize: 16 }}>
              No foods found for "{query}"
            </Text>
          </VStack>
        )}
      </VStack>
    </SafeAreaView>
  );
}
