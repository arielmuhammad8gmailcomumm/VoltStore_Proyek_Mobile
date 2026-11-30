import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius } from '@/constants/theme';
import { Text } from './Text';
import { initials } from '@/lib/utils';

export function Avatar({ name, size = 40 }: { name: string | null | undefined; size?: number }) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: radius.full },
      ]}
    >
      <Text weight="700" style={{ color: colors.primaryDark, fontSize: size * 0.4 }}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
