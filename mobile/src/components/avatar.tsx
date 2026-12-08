// A round photo, or the first letter of the name when there is no photo
import { Image } from 'expo-image';
import { View } from 'react-native';
import { colors } from '@/theme';
import { AppText } from './ui';

export function Avatar({ name, photo, size }: { name: string; photo?: number; size: number }) {
  return (
    <View
      accessible={false}
      style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' }}
    >
      {photo ? (
        <Image source={photo} style={{ width: size, height: size }} contentFit="cover" contentPosition="top" />
      ) : (
        // "मुनि श्री योगसागर": the letter of the name itself, not of the title
        <AppText weight="bold" style={{ color: colors.green, fontSize: size * 0.4 }}>{name.split(' श्री ')[1]?.[0] ?? ''}</AppText>
      )}
    </View>
  );
}
