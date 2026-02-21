import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../store/authSlice';
import NoInternetBanner from '../../components/NoInternetBanner';
import useNetInfo from '../../hooks/useNetInfo';
import colors from '../../utils/colors';

const MenuItem = ({ icon, label, value, onPress, danger }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.75}>
    <Text style={styles.menuIcon}>{icon}</Text>
    <View style={styles.menuContent}>
      <Text style={[styles.menuLabel, danger && { color: colors.SOS_RED }]}>{label}</Text>
      {value && <Text style={styles.menuValue}>{value}</Text>}
    </View>
    {!danger && <Text style={styles.chevron}>›</Text>}
  </TouchableOpacity>
);

const ProfileScreen = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { isConnected } = useNetInfo();

  const initials = `${user?.firstName?.charAt(0) || ''}${user?.lastName?.charAt(0) || ''}`.trim();

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => dispatch(logoutUser()),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Offline banner */}
      <NoInternetBanner visible={!isConnected} />

      <ScrollView showsVerticalScrollIndicator={false} style={!isConnected ? styles.scrollOffsetForBanner : undefined}>
        {/* Avatar section */}
        <View style={styles.avatarSection}>
          {/* Grey circle with person icon when no avatar/initials available */}
          {initials ? (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarPersonIcon}>👤</Text>
            </View>
          )}
          <Text style={styles.name}>
            {user?.firstName} {user?.lastName}
          </Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {/* Account */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Account</Text>
          <MenuItem icon="👤" label="Full Name" value={`${user?.firstName} ${user?.lastName}`} onPress={() => {}} />
          <MenuItem icon="📧" label="Email" value={user?.email} onPress={() => {}} />
          <MenuItem icon="📱" label="Phone" value={user?.phone} onPress={() => {}} />
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Preferences</Text>
          <MenuItem icon="🔔" label="Notifications" onPress={() => {}} />
          <MenuItem icon="📍" label="Location Settings" onPress={() => {}} />
          <MenuItem icon="🌙" label="Appearance" onPress={() => {}} />
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Support</Text>
          <MenuItem icon="❓" label="Help & FAQ" onPress={() => {}} />
          <MenuItem icon="📄" label="Privacy Policy" onPress={() => {}} />
          <MenuItem icon="📜" label="Terms of Service" onPress={() => {}} />
          <MenuItem icon="ℹ️" label="App Version" value="1.0.0" onPress={() => {}} />
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <MenuItem icon="🚪" label="Log Out" onPress={handleLogout} danger />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.BACKGROUND_LIGHT },
  scrollOffsetForBanner: {
    marginTop: 44,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: colors.BACKGROUND_WHITE,
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER_GREY,
    gap: 6,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.PRIMARY_BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  // Fallback when no initials: grey circle with person icon
  avatarFallback: {
    backgroundColor: '#E5E7EB',
  },
  avatarText: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.BACKGROUND_WHITE,
  },
  avatarPersonIcon: {
    fontSize: 36,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.TEXT_DARK,
  },
  email: {
    fontSize: 14,
    color: colors.TEXT_MEDIUM,
  },
  section: {
    backgroundColor: colors.BACKGROUND_WHITE,
    marginTop: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.BORDER_GREY,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.PLACEHOLDER_GREY,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER_GREY,
    gap: 14,
  },
  menuIcon: {
    fontSize: 20,
    width: 28,
    textAlign: 'center',
  },
  menuContent: {
    flex: 1,
    gap: 2,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.TEXT_DARK,
  },
  menuValue: {
    fontSize: 12,
    color: colors.PLACEHOLDER_GREY,
  },
  chevron: {
    fontSize: 20,
    color: colors.PLACEHOLDER_GREY,
  },
});

export default ProfileScreen;
