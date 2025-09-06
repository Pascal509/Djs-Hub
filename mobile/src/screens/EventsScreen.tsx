import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Text, FAB } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootState, AppDispatch } from '../redux/store';
import { fetchEvents, fetchUserEvents } from '../redux/slices/eventsSlice';
import EventCard from '../components/EventCard';
import { MainStackParamList } from '../navigation/AppNavigator';

type EventsScreenNavigationProp = NativeStackNavigationProp<MainStackParamList, 'Events'>;

const EventsScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<EventsScreenNavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [showMyEvents, setShowMyEvents] = useState(false);
  
  const { user, token } = useSelector((state: RootState) => state.auth);
  const { events, userEvents, loading, error } = useSelector((state: RootState) => state.events);
  
  const isOrganizer = user?.role === 'ORGANIZER';
  
  useEffect(() => {
    loadEvents();
  }, [dispatch, token, showMyEvents]);
  
  const loadEvents = async () => {
    if (showMyEvents && isOrganizer && token) {
      await dispatch(fetchUserEvents(token));
    } else {
      await dispatch(fetchEvents());
    }
  };
  
  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };
  
  const handleManageEvent = (eventId: string) => {
    // Navigate to event management screen (to be implemented)
    // navigation.navigate('ManageEvent', { eventId });
    console.log('Manage event:', eventId);
  };
  
  const handleRequestToPlay = (eventId: string) => {
    // Implement request to play functionality
    console.log('Request to play at event:', eventId);
  };
  
  const toggleEventView = () => {
    setShowMyEvents(!showMyEvents);
  };
  
  const renderItem = ({ item }: { item: any }) => (
    <EventCard 
      event={item} 
      onManage={handleManageEvent}
      onRequestToPlay={handleRequestToPlay}
    />
  );
  
  const displayedEvents = showMyEvents && isOrganizer ? userEvents : events;
  
  return (
    <View style={styles.container}>
      {isOrganizer && (
        <View style={styles.toggleContainer}>
          <Text style={styles.toggleText}>
            {showMyEvents ? 'My Events' : 'All Events'}
          </Text>
          <FAB
            style={styles.toggleButton}
            small
            icon={showMyEvents ? 'view-list' : 'account'}
            onPress={toggleEventView}
            label={showMyEvents ? 'Show All' : 'Show Mine'}
          />
        </View>
      )}
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Loading events...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error loading events</Text>
          <Text>{error}</Text>
        </View>
      ) : displayedEvents.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {showMyEvents ? 'You haven\'t created any events yet' : 'No events available'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={displayedEvents}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
      
      {isOrganizer && (
        <FAB
          style={styles.fab}
          icon="plus"
          label="Create Event"
          onPress={() => {
            // Navigate to create event screen (to be implemented)
            // navigation.navigate('CreateEvent');
            console.log('Create new event');
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContainer: {
    paddingBottom: 80, // Space for FAB
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'red',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#757575',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2196F3',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    elevation: 2,
  },
  toggleText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  toggleButton: {
    backgroundColor: '#2196F3',
  },
});

export default EventsScreen;