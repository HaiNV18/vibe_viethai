import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { useDatabase } from '../db/DatabaseContext';
import { getInitials } from '../utils/format';
import { ChannelAvatar } from './ChannelAvatar';
import { VibeTubeLogo } from './VibeTubeLogo';

export function HeaderBar() {
  const { repo, revision } = useDatabase();
  const [initials, setInitials] = useState('MA');
  const [avatarColor, setAvatarColor] = useState<string>(COLORS.primary);

  useEffect(() => {
    let mounted = true;
    repo.getUserProfile().then((profile) => {
      if (mounted) {
        setInitials(getInitials(profile.displayName));
        setAvatarColor(profile.avatarColor);
      }
    });
    return () => {
      mounted = false;
    };
  }, [repo, revision]);

  return (
    <View style={styles.header}>
      <Pressable onPress={() => router.navigate('/')} hitSlop={8}>
        <VibeTubeLogo />
      </Pressable>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          onPress={() => router.push('/search')}
          accessibilityLabel="Tìm kiếm video"
        >
          <Ionicons name="search-outline" size={23} color={COLORS.textPrimary} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.avatarBtn, pressed && styles.pressed]}
          onPress={() => router.navigate('/profile')}
          accessibilityLabel="Thông tin cá nhân"
        >
          <ChannelAvatar text={initials} color={avatarColor} size={30} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 54,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    padding: 2,
    borderRadius: RADIUS.full,
  },
  pressed: {
    opacity: 0.65,
  },
});
