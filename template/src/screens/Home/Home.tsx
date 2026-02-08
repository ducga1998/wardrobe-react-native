import { useTranslation } from 'react-i18next';
import {
  Alert,
  Image,
  ImageSourcePropType,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useTheme } from '@/theme';
import IconDictation from '@/theme/assets/images/icon_dictation.svg';
import IconEmoji from '@/theme/assets/images/icon_emoji.svg';
import TopBarImage from '@/theme/assets/images/top_bar.png';

import { SafeScreen } from '@/components/templates';

type ChipProps = {
  readonly onPress: () => void;
  readonly text: string;
};

function Chip({ onPress, text }: ChipProps) {
  const { borders, colors, fonts, gutters } = useTheme();
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[
        borders.rounded_16,
        {
          backgroundColor: '#F2F2F7', // secondarySystemBackground light
          borderColor: colors.gray200,
          borderWidth: 1,
        },
        gutters.paddingHorizontal_16,
        gutters.paddingVertical_12,
        gutters.marginRight_12,
      ]}
    >
      <Text style={[fonts.size_15, { color: colors.gray800 }]}>{text}</Text>
    </TouchableOpacity>
  );
}

const handleChipPress = (action: string) => {
  Alert.alert('Action', action);
};

function Home() {
  const { t } = useTranslation();
  const { fonts, gutters, layout } = useTheme();

  return (
    <SafeScreen>
      <View
        style={[
          layout.flex_1,
          gutters.paddingHorizontal_24,
          { backgroundColor: '#F7F7F8' },
        ]}
      >
        {/* Top Bar */}
        <View
          style={[
            layout.row,
            layout.justifyBetween,
            layout.itemsCenter,
            gutters.marginTop_16,
          ]}
        >
          <View>
            <Image
              source={TopBarImage as ImageSourcePropType}
              style={{ borderRadius: 22.5, height: 45, width: 45 }}
            />
          </View>
        </View>

        {/* Content */}
        <View
          style={[
            layout.flex_1,
            layout.justifyCenter,
            gutters.marginBottom_40,
          ]}
        >
          <Text
            style={[
              fonts.size_34,
              fonts.bold,
              gutters.marginBottom_16,
              { color: '#141416' },
            ]}
          >
            {t('screen_home.title', { defaultValue: "Hi, I'm Auxi" })}
          </Text>
          <Text
            style={[
              fonts.size_16,
              gutters.marginBottom_32,
              { color: '#23262F', lineHeight: 24, paddingRight: 40 },
            ]}
          >
            {t('screen_home.subtitle', {
              defaultValue:
                'The AI stylist that helps you find the perfect outfit for any occasion.',
            })}
          </Text>

          {/* Chips */}
          <View style={{ height: 50 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ overflow: 'visible' }}
            >
              <Chip
                onPress={() => {
                  handleChipPress('find_outfit');
                }}
                text="Help me find an outfit"
              />
              <Chip
                onPress={() => {
                  handleChipPress('critique');
                }}
                text="Critique my outfit"
              />
              <Chip
                onPress={() => {
                  handleChipPress('generate');
                }}
                text="Generate an image"
              />
            </ScrollView>
          </View>
        </View>

        {/* Input Bar */}
        <View
          style={[
            layout.row,
            layout.itemsCenter,
            styles.inputContainer,
            gutters.paddingHorizontal_16,
            gutters.paddingVertical_12,
            gutters.marginBottom_16,
            { backgroundColor: '#FFFFFF' },
          ]}
        >
          <TouchableOpacity activeOpacity={0.7}>
            <IconEmoji height={30} width={30} />
          </TouchableOpacity>
          <TextInput
            placeholder="Ask me anything..."
            placeholderTextColor="#9E9E9E"
            style={[
              layout.flex_1,
              gutters.marginHorizontal_12,
              fonts.size_16,
              { color: '#141416', height: 40 },
            ]}
          />
          <TouchableOpacity activeOpacity={0.7}>
            <IconDictation height={31} width={21} />
          </TouchableOpacity>
        </View>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    borderRadius: 30,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      height: 2,
      width: 0,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
});

export default Home;
