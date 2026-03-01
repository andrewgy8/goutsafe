import { View, Text } from 'react-native';
import { calculateDailyPercent } from '../lib/scoring.ts';
import colors from '../ui/colors.ts';

interface PurineBarProps {
  label?: string;
  purines: number;
}

export default function PurineBar({ label, purines }: PurineBarProps) {
  const percent = calculateDailyPercent(purines);

  return (
    <View style={{ gap: 6 }}>
      <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: colors.text, fontSize: 14 }}>
          {label || `${Math.round(purines)}mg`}
          <Text style={{ color: colors.textSecondary }}>
            {' '}
            · {Math.round(percent)}% of daily limit
          </Text>
        </Text>
      </View>
      <View
        style={{
          backgroundColor: colors.border,
          borderRadius: 4,
          height: 8,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            backgroundColor:
              percent > 75 ? colors.tierRed : percent > 50 ? colors.tierYellow : colors.accent,
            borderRadius: 4,
            height: '100%',
            width: `${percent}%`,
          }}
        />
      </View>
    </View>
  );
}
