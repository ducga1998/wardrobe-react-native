import type { RootScreenProps } from '@/navigation/types';

import { useTranslation } from 'react-i18next';
import {
    Image,
    PermissionsAndroid,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Paths } from '@/navigation/paths';
import LocationIllustration from '@/theme/assets/icons/location_illustration.png';
import TopBarIcon from '@/theme/assets/icons/top_bar.png';

type LocationPermissionScreenProps = RootScreenProps<Paths.LocationPermission>;

// Font fallbacks
const titleFont = Platform.select({ android: 'serif', ios: 'Georgia' });
const bodyFont = Platform.select({ android: 'sans-serif', ios: 'System' });

function LocationPermissionScreen({ navigation }: LocationPermissionScreenProps) {
    const { t } = useTranslation();

    const handleSkip = () => {
        navigation.replace(Paths.Home);
    };

    const handleEnableLocation = async () => {
        try {
            if (Platform.OS === 'android') {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                    {
                        buttonNegative: 'Cancel',
                        buttonNeutral: 'Ask Me Later',
                        buttonPositive: 'OK',
                        message: 'Auxi needs access to your location to suggest outfits based on local weather.',
                        title: 'Location Permission',
                    },
                );
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    // Handle denial if needed
                }
            } else {
                // iOS placeholder
            }
        } catch (error) {
            console.error(error);
        } finally {
            navigation.replace(Paths.Home);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.contentContainer}>
                {/* Top Bar Icon */}
                <View style={styles.topIconContainer}>
                    <Image source={TopBarIcon} style={styles.topIcon} />
                </View>

                {/* Illustration */}
                <View style={styles.illustrationContainer}>
                    <Image
                        resizeMode="contain"
                        source={LocationIllustration}
                        style={styles.illustration}
                    />
                </View>

                {/* Text Section */}
                <View style={styles.textSection}>
                    <Text style={styles.title}>
                        {t('screen_location_permission.title', {
                            defaultValue: 'Enable Location',
                        })}
                    </Text>

                    <Text style={styles.subtitle}>
                        {t('screen_location_permission.subtitle', {
                            defaultValue:
                                'Allow Auxi to access your location to provide personalized outfit suggestions based on your local weather.',
                        })}
                    </Text>
                </View>

                {/* Footer Section with Buttons */}
                <View style={styles.footerSection}>
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={handleEnableLocation}
                        style={styles.primaryButton}
                    >
                        <Text style={styles.primaryButtonText}>
                            {t('screen_location_permission.enable_location', {
                                defaultValue: 'Enable Location',
                            })}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={handleSkip}
                        style={styles.secondaryButton}
                    >
                        <Text style={styles.secondaryButtonText}>
                            {t('screen_location_permission.skip', {
                                defaultValue: 'Skip',
                            })}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#F7F7F8',
        flex: 1,
    },
    contentContainer: {
        alignItems: 'center',
        flex: 1,
        justifyContent: 'space-between',
        paddingBottom: 50,
        paddingHorizontal: 24,
        paddingTop: 45,
    },
    footerSection: {
        gap: 16,
        width: '100%',
    },
    illustration: {
        height: 200,
        width: 300,
    },
    illustrationContainer: {
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
        marginTop: 40,
    },
    primaryButton: {
        alignItems: 'center',
        backgroundColor: '#272A32',
        borderRadius: 100,
        height: 56,
        justifyContent: 'center',
        width: '100%',
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontFamily: bodyFont,
        fontSize: 16,
        fontWeight: '600',
        lineHeight: 24,
    },
    secondaryButton: {
        alignItems: 'center',
        borderRadius: 100,
        height: 56,
        justifyContent: 'center',
        width: '100%',
    },
    secondaryButtonText: {
        color: '#272A32',
        fontFamily: bodyFont,
        fontSize: 16,
        fontWeight: '600',
        lineHeight: 24,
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
        marginTop: 40,
        width: '100%',
    },
    title: {
        color: '#212121',
        fontFamily: titleFont,
        fontSize: 32,
        fontWeight: '700',
        lineHeight: 40,
        textAlign: 'center',
    },
    topIcon: {
        height: 45,
        width: 45,
    },
    topIconContainer: {
        alignItems: 'center',
        width: '100%',
    },
});

export default LocationPermissionScreen;
