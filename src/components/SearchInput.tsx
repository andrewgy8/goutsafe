import _AntDesign from '@expo/vector-icons/AntDesign.js';
import { type IconProps } from '@expo/vector-icons/build/createIconSet.js';
import { FC } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import colors from '../ui/colors.ts';

const AntDesign = _AntDesign as unknown as FC<IconProps<string>>;

interface SearchInputProps {
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  value: string;
}

export default function SearchInput({
  onChangeText,
  onSubmit,
  placeholder = 'Search foods...',
  value,
}: SearchInputProps) {
  return (
    <View
      style={{
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderColor: colors.border,
        borderRadius: 12,
        borderWidth: 1,
        flexDirection: 'row',
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
      }}
    >
      <AntDesign color={colors.muted} name="search1" size={18} />
      <TextInput
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        style={{
          color: colors.text,
          flex: 1,
          fontSize: 16,
          padding: 0,
        }}
        value={value}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText('')}>
          <AntDesign color={colors.muted} name="closecircle" size={16} />
        </Pressable>
      )}
    </View>
  );
}
