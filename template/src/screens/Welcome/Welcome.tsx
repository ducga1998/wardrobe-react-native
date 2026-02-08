/**
 * Welcome Screen
 * Onboarding screen shown after authentication
 *
 * Features:
 * - App logo
 * - Welcome message
 * - Get started button
 */

import type { RootScreenProps } from '@/navigation/types';

import { useTranslation } from 'react-i18next';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Paths } from '@/navigation/paths';

import Logo from '@/assets/images/logo.svg';

type WelcomeScreenProps = RootScreenProps<Paths.Welcome>;

// Font fallbacks since custom fonts (Playfair Display, Manrope) aren't linked
const titleFont = Platform.select({ android: 'serif', ios: 'Georgia' });
const bodyFont = Platform.select({ android: 'sans-serif', ios: 'System' });

function Welcome({ navigation }: WelcomeScreenProps) {
  const { t } = useTranslation();

  const handleGetStarted = () => {
    navigation.navigate(Paths.LocationPermission);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.contentContainer}>
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <Logo height={119} width={119} />
        </View>

        {/* Text Section */}
        <View style={styles.textSection}>
          <Text style={styles.title}>
            {t('screen_welcome.title', { defaultValue: 'Welcome to\nauxi' })}
          </Text>

          <Text style={styles.subtitle}>
            {t('screen_welcome.subtitle', {
              defaultValue: 'Get outfit suggestions\nthat work for your day.',
            })}
          </Text>
        </View>

        {/* Footer Section with Button */}
        <View style={styles.footerSection}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleGetStarted}
            style={styles.button}
          >
            <Text style={styles.buttonText}>
              {t('screen_welcome.get_started', { defaultValue: 'Get started' })}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#272A32',
    borderRadius: 100,
    height: 56,
    justifyContent: 'center',
    width: '100%',
  },
  buttonText: {
    color: '#FFFFFF',
    fontFamily: bodyFont,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    textAlign: 'center',
  },
  container: {
    backgroundColor: '#F7F7F8',
    flex: 1,
  },
  contentContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 82,
    paddingHorizontal: 16,
    paddingTop: 100, // Adjusted to visually match the '213px' from top which likely included status bar
  },
  footerSection: {
    width: '100%',
  },
  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    color: '#616161',
    fontFamily: bodyFont,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
    marginTop: 16,
    textAlign: 'center',
  },
  textSection: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },
  title: {
    color: '#212121',
    fontFamily: titleFont,
    fontSize: 40,
    fontWeight: '700',
    lineHeight: 52,
    textAlign: 'center',
  },
});

export default Welcome;
