// A round photo, or a letter when there is no photo
import { Image } from 'expo-image';
import { View } from 'react-native';
import { colors } from '@/theme';
import { AppText } from './ui';

export function Avatar({ letter, photo, size }: { letter: string; photo?: number; size: number }) {
  return (
    <View
      accessible={false}
      style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' }}
    >
      {photo ? (
        <Image source={photo} style={{ width: size, height: size }} contentFit="cover" />
      ) : (
        <AppText weight="bold" style={{ color: colors.green, fontSize: 16 }}>{letter}</AppText>
      )}
    </View>
  );
}
