/**
 * SuggestionButtons Component
 * Displays interactive suggestion buttons below chat content
 */

import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useTheme } from '@/theme';

const DEFAULT_SUGGESTIONS = ['For work', 'Casual', 'Try another'] as const;

type SuggestionButtonsProps = {
  readonly onSuggestionPress: (suggestion: string) => Promise<void> | void;
  readonly suggestions?: readonly string[];
};

export function SuggestionButtons({
  onSuggestionPress,
  suggestions = DEFAULT_SUGGESTIONS,
}: SuggestionButtonsProps) {
  const { gutters, layout } = useTheme();

  return (
    <View style={[layout.row, layout.justifyCenter, styles.container, gutters.gap_8]}>
      {suggestions.map((suggestion) => (
        <TouchableOpacity
          activeOpacity={0.7}
          key={suggestion}
          onPress={() => {
            const result = onSuggestionPress(suggestion);
            if (result instanceof Promise) {
              void result;
            }
          }}
          style={styles.button}
        >
          <Text style={[styles.buttonText, { color: '#1d1b20' }]}>
            {suggestion}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E5E5',
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  container: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
});
