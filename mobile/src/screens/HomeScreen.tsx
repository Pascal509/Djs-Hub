import React from 'react';
import { StyleSheet, View, SafeAreaView, ScrollView } from 'react-native';
import { Button, Text, Card, Avatar } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { MainStackParamList } from '../navigation/AppNavigator';

import { logout } from '../redux/slices/authSlice';
import { AppDispatch, RootState } from '../redux/store';

const HomeScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Card style={styles.profileCard}>
            <Card.Title
              title={user?.name || 'User'}
              subtitle={`Role: ${user?.role || 'User'}`}
              left={(props) => <Avatar.Icon {...props} icon="account" />}
            />
            <Card.Content>
              <Text variant="bodyMedium">{user?.email}</Text>
            </Card.Content>
          </Card>

          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>
              Welcome to DJs Hub! You are now logged in.
            </Text>
            <Text style={styles.infoText}>
              This is a placeholder home screen. The actual content will depend on your role and app requirements.
            </Text>
          </View>

          <Button
            mode="contained"
            onPress={() => navigation.navigate('DjProfiles')}
            style={styles.actionButton}
            icon="music"
          >
            Browse DJ Profiles
          </Button>
          
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Events')}
            style={styles.actionButton}
            icon="calendar"
          >
            View Events
          </Button>
          
          <Button
            mode="outlined"
            onPress={handleLogout}
            style={styles.logoutButton}
          >
            Logout
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f6f6',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  profileCard: {
    marginBottom: 20,
  },
  welcomeContainer: {
    marginVertical: 20,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  infoText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    lineHeight: 24,
  },
  actionButton: {
    marginBottom: 12,
  },
  logoutButton: {
    marginTop: 20,
  },
});

export default HomeScreen;