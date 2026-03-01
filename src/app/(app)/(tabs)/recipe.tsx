import _AntDesign from '@expo/vector-icons/AntDesign.js';
import { type IconProps } from '@expo/vector-icons/build/createIconSet.js';
import { VStack } from '@nkzw/stack';
import { useSQLiteContext } from 'expo-sqlite';
import { FC, useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { RecipeResult } from '../../../types/index.ts';
import PurineBar from '../../../components/PurineBar.tsx';
import TierBadge from '../../../components/TierBadge.tsx';
import { getAllFoods } from '../../../db/queries.ts';
import { TIER_CONFIG } from '../../../lib/constants.ts';
import { parseRecipe } from '../../../lib/recipe-parser.ts';
import colors from '../../../ui/colors.ts';

const AntDesign = _AntDesign as unknown as FC<IconProps<string>>;

type ScreenState = 'error' | 'idle' | 'loading' | 'results';

export default function RecipeScreen() {
  const db = useSQLiteContext();
  const [url, setUrl] = useState('');
  const [state, setState] = useState<ScreenState>('idle');
  const [result, setResult] = useState<RecipeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeRecipe = useCallback(async () => {
    if (!url.trim()) return;

    setState('loading');
    setError(null);

    try {
      const allFoods = await getAllFoods(db);
      const recipeResult = await parseRecipe(url.trim(), allFoods);
      setResult(recipeResult);
      setState('results');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to analyze recipe');
      setState('error');
    }
  }, [db, url]);

  const reset = useCallback(() => {
    setUrl('');
    setResult(null);
    setError(null);
    setState('idle');
  }, []);

  if (state === 'loading') {
    return (
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background, flex: 1 }}>
        <VStack alignCenter center flex1 gap={16}>
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={{ color: colors.textSecondary, fontSize: 16 }}>Fetching recipe...</Text>
        </VStack>
      </SafeAreaView>
    );
  }

  if (state === 'results' && result) {
    return (
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background, flex: 1 }}>
        <FlatList
          ListHeaderComponent={
            <View style={{ gap: 16, padding: 16 }}>
              <Text style={{ color: colors.text, fontSize: 24, fontWeight: '700' }}>
                {result.title}
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                {new URL(result.sourceUrl).hostname}
              </Text>

              <View style={{ alignItems: 'center', flexDirection: 'row', gap: 12 }}>
                <TierBadge size="lg" tier={result.overallTier} />
                <Text style={{ color: colors.text, fontSize: 16 }}>
                  {Math.round(result.totalPurines)}mg total purines
                </Text>
              </View>

              <PurineBar purines={result.totalPurines} />

              {result.smartTip && (
                <View
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    borderColor: colors.border,
                    borderRadius: 12,
                    borderWidth: 1,
                    flexDirection: 'row',
                    gap: 8,
                    padding: 12,
                  }}
                >
                  <AntDesign color={colors.tierYellow} name="bulb1" size={18} />
                  <Text
                    style={{
                      color: colors.text,
                      flex: 1,
                      fontSize: 14,
                      lineHeight: 20,
                    }}
                  >
                    {result.smartTip}
                  </Text>
                </View>
              )}

              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: 14,
                  fontWeight: '600',
                  marginTop: 8,
                  textTransform: 'uppercase',
                }}
              >
                Ingredients ({result.ingredients.length})
              </Text>
            </View>
          }
          ListFooterComponent={
            <View style={{ padding: 16 }}>
              <Pressable
                onPress={reset}
                style={{
                  alignItems: 'center',
                  backgroundColor: colors.accent + '20',
                  borderColor: colors.accent,
                  borderRadius: 12,
                  borderWidth: 1,
                  paddingVertical: 14,
                }}
              >
                <Text
                  style={{
                    color: colors.accent,
                    fontSize: 16,
                    fontWeight: '600',
                  }}
                >
                  Check Another Recipe
                </Text>
              </Pressable>
            </View>
          }
          data={result.ingredients}
          keyExtractor={(_, index) => String(index)}
          renderItem={({ item }) => (
            <View
              style={{
                alignItems: 'center',
                borderBottomColor: colors.border,
                borderBottomWidth: 1,
                flexDirection: 'row',
                gap: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
              }}
            >
              <View
                style={{
                  backgroundColor: item.food ? TIER_CONFIG[item.food.tier].color : colors.muted,
                  borderRadius: 6,
                  height: 12,
                  width: 12,
                }}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 14 }}>{item.raw}</Text>
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontSize: 12,
                    marginTop: 2,
                  }}
                >
                  {item.food ? item.food.name : 'Unknown'}
                </Text>
              </View>
              {item.food && <TierBadge size="sm" tier={item.food.tier} />}
            </View>
          )}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background, flex: 1 }}>
      <VStack flex1 gap={24} padding={16}>
        <Text style={{ color: colors.text, fontSize: 28, fontWeight: '700' }}>Recipe Checker</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 16, lineHeight: 24 }}>
          Paste a recipe link to analyze its gout safety
        </Text>

        <View style={{ gap: 12 }}>
          {['Paste a recipe URL', 'We extract the ingredients', 'See purine scores instantly'].map(
            (step, i) => (
              <View key={step} style={{ alignItems: 'center', flexDirection: 'row', gap: 12 }}>
                <View
                  style={{
                    alignItems: 'center',
                    backgroundColor: colors.accent + '20',
                    borderRadius: 14,
                    height: 28,
                    justifyContent: 'center',
                    width: 28,
                  }}
                >
                  <Text
                    style={{
                      color: colors.accent,
                      fontSize: 14,
                      fontWeight: '700',
                    }}
                  >
                    {i + 1}
                  </Text>
                </View>
                <Text style={{ color: colors.text, fontSize: 15 }}>{step}</Text>
              </View>
            ),
          )}
        </View>

        <View
          style={{
            backgroundColor: 'rgba(255,255,255,0.06)',
            borderColor: colors.border,
            borderRadius: 12,
            borderWidth: 1,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
        >
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            onChangeText={setUrl}
            placeholder="https://www.allrecipes.com/recipe/..."
            placeholderTextColor={colors.muted}
            style={{
              color: colors.text,
              fontSize: 16,
              padding: 0,
            }}
            value={url}
          />
        </View>

        <Pressable
          onPress={analyzeRecipe}
          style={{
            alignItems: 'center',
            backgroundColor: url.trim() ? colors.accent : colors.muted,
            borderRadius: 12,
            paddingVertical: 14,
          }}
        >
          <Text
            style={{
              color: url.trim() ? '#fff' : colors.textSecondary,
              fontSize: 16,
              fontWeight: '600',
            }}
          >
            Analyze Recipe
          </Text>
        </Pressable>

        {state === 'error' && error && (
          <View
            style={{
              backgroundColor: colors.tierRed + '15',
              borderColor: colors.tierRed + '40',
              borderRadius: 12,
              borderWidth: 1,
              gap: 8,
              padding: 12,
            }}
          >
            <Text style={{ color: colors.tierRed, fontSize: 14 }}>{error}</Text>
            <Pressable onPress={analyzeRecipe}>
              <Text
                style={{
                  color: colors.accent,
                  fontSize: 14,
                  fontWeight: '600',
                }}
              >
                Retry
              </Text>
            </Pressable>
          </View>
        )}
      </VStack>
    </SafeAreaView>
  );
}
