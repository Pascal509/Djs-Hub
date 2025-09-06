import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Title, Paragraph, Button, Text } from 'react-native-paper';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { Event } from '../redux/slices/eventsSlice';
import { format } from 'date-fns';

interface EventCardProps {
  event: Event;
  onManage?: (eventId: string) => void;
  onRequestToPlay?: (eventId: string) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, onManage, onRequestToPlay }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const isOrganizer = user?.role === 'ORGANIZER';
  const isDj = user?.role === 'DJ';
  
  // Format date to be more readable
  const formattedDate = format(new Date(event.date), 'PPP');
  
  // Format budget with currency symbol
  const formattedBudget = `$${event.budget.toLocaleString()}`;
  
  return (
    <Card style={styles.card}>
      <Card.Content>
        <Title style={styles.title}>{event.name}</Title>
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Date:</Text>
            <Paragraph style={styles.value}>{formattedDate}</Paragraph>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.label}>Budget:</Text>
            <Paragraph style={styles.value}>{formattedBudget}</Paragraph>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.label}>Location:</Text>
            <Paragraph style={styles.value}>
              {event.location || `${event.latitude.toFixed(2)}, ${event.longitude.toFixed(2)}`}
            </Paragraph>
          </View>
          
          {event.status && (
            <View style={styles.detailRow}>
              <Text style={styles.label}>Status:</Text>
              <Paragraph style={[styles.value, styles.status, 
                event.status === 'OPEN' ? styles.statusOpen : 
                event.status === 'BOOKED' ? styles.statusBooked : 
                styles.statusCompleted
              ]}>
                {event.status}
              </Paragraph>
            </View>
          )}
        </View>
      </Card.Content>
      
      <Card.Actions style={styles.actions}>
        {isOrganizer && event.organizerId === user?.id && onManage && (
          <Button 
            mode="contained" 
            onPress={() => onManage(event.id)}
            style={styles.manageButton}
          >
            Manage
          </Button>
        )}
        
        {isDj && event.status === 'OPEN' && onRequestToPlay && (
          <Button 
            mode="contained" 
            onPress={() => onRequestToPlay(event.id)}
            style={styles.requestButton}
          >
            Request to Play
          </Button>
        )}
      </Card.Actions>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
    marginHorizontal: 16,
    elevation: 4,
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detailsContainer: {
    marginTop: 8,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 4,
    alignItems: 'center',
  },
  label: {
    fontWeight: 'bold',
    marginRight: 8,
    width: 70,
  },
  value: {
    flex: 1,
  },
  status: {
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusOpen: {
    color: '#2196F3',
  },
  statusBooked: {
    color: '#FF9800',
  },
  statusCompleted: {
    color: '#4CAF50',
  },
  actions: {
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  manageButton: {
    backgroundColor: '#2196F3',
  },
  requestButton: {
    backgroundColor: '#4CAF50',
  },
});

export default EventCard;