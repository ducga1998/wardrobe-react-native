/**
 * OutfitSuggestionCard Component
 * Displays outfit suggestions with images and descriptions
 */

import { Image, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

import { IconByVariant } from '@/components/atoms';

type OutfitImage = {
  id?: string;
  uri: string;
};

type OutfitSuggestion = {
  description?: string;
  followUpQuestion?: string;
  images: OutfitImage[];
  optionNumber: number;
};

type OutfitSuggestionCardProps = {
  readonly suggestion: OutfitSuggestion;
};

export function OutfitSuggestionCard({ suggestion }: OutfitSuggestionCardProps) {
  const { gutters, layout } = useTheme();

  return (
    <View style={styles.container}>
      {/* Option Header */}
      <View style={[layout.row, layout.itemsCenter, gutters.marginBottom_12]}>
        <IconByVariant
          height={16}
          path="spark"
          stroke="#1d1b20"
          width={16}
        />
        <Text style={[styles.optionHeader, { color: '#1d1b20' }]}>
          Option {String(suggestion.optionNumber).padStart(2, '0')}
        </Text>
      </View>

      {/* Outfit Images */}
      <View style={[layout.row, gutters.gap_8, gutters.marginBottom_12]}>
        {suggestion.images.map((image, index) => (
          <Image
            key={image.id ?? index}
            source={{ uri: image.uri }}
            style={styles.outfitImage}
          />
        ))}
      </View>

      {/* Description */}
      {suggestion.description ? (
        <Text style={[styles.description, { color: '#1d1b20' }, gutters.marginBottom_8]}>
          {suggestion.description}
        </Text>
      ) : undefined}

      {/* Follow-up Question */}
      {suggestion.followUpQuestion ? (
        <Text style={[styles.followUp, { color: '#1d1b20' }]}>
          {suggestion.followUpQuestion}
        </Text>
      ) : undefined}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  followUp: {
    fontSize: 16,
    lineHeight: 24,
    marginTop: 8,
  },
  optionHeader: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 4,
  },
  outfitImage: {
    backgroundColor: '#F7F7F8',
    borderColor: '#E5E5E5',
    borderRadius: 8,
    borderWidth: 1,
    height: 100,
    width: 100,
  },
});
