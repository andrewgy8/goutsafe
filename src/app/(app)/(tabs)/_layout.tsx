import { type IconProps } from '@expo/vector-icons/build/createIconSet.js';
import _Ionicons from '@expo/vector-icons/Ionicons.js';
import { Tabs } from 'expo-router';
import { FC } from 'react';
import colors from '../../../ui/colors.ts';

const Ionicons = _Ionicons as unknown as FC<IconProps<string>>;

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        sceneStyle: {
          backgroundColor: colors.background,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons color={color} name="search" size={size} />
          ),
          title: 'Search',
        }}
      />
      <Tabs.Screen
        name="browse"
        options={{
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons color={color} name="grid" size={size} />
          ),
          title: 'Browse',
        }}
      />
      <Tabs.Screen
        name="recipe"
        options={{
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons color={color} name="link" size={size} />
          ),
          title: 'Recipe',
        }}
      />
    </Tabs>
  );
}
