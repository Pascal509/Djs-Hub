import React, { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { Text, Card, Avatar, Chip, Button, Searchbar, ActivityIndicator, Divider, Menu } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';

import { AppDispatch, RootState } from '../redux/store';
import { fetchDjProfiles, setFilters, clearFilters, DjProfile } from '../redux/slices/djProfilesSlice';
import { theme } from '../theme';

const DjProfilesScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { filteredDjs, isLoading, error } = useSelector((state: RootState) => state.djProfiles);
  const [refreshing, setRefreshing] = useState(false);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  // Available genres for filtering
  const genres = ['House', 'Techno', 'Hip Hop', 'R&B', 'EDM', 'Pop', 'Rock', 'Latin'];

  useEffect(() => {
    loadDjProfiles();
  }, []);

  const loadDjProfiles = async () => {
    await dispatch(fetchDjProfiles());
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDjProfiles();
    setRefreshing(false);
  };

  const applyFilters = () => {
    dispatch(setFilters({
      minPrice,
      maxPrice,
      genre: selectedGenre,
    }));
    setFilterMenuVisible(false);
  };

  const resetFilters = () => {
    setMinPrice(0);
    setMaxPrice(500);
    setSelectedGenre(null);
    dispatch(clearFilters());
    setFilterMenuVisible(false);
  };

  const renderDjItem = ({ item }: { item: DjProfile }) => (
    <Card style={styles.card}>
      <Card.Title
        title={item.user.name}
        subtitle={`Genre: ${item.genre}`}
        left={(props) => (
          <Avatar.Image
            {...props}
            source={item.profileImage ? { uri: item.profileImage } : require('../assets/dj-placeholder.png')}
          />
        )}
      />
      <Card.Content>
        <View style={styles.rateContainer}>
          <Text style={styles.hourlyRate}>${item.hourlyRate}/hour</Text>
          {item.location && (
            <View style={styles.locationContainer}>
              <Text style={styles.location}>{item.location}</Text>
            </View>
          )}
        </View>
        {item.bio && <Text style={styles.bio}>{item.bio}</Text>}
      </Card.Content>
      <Card.Actions>
        <Button mode="outlined">View Profile</Button>
        <Button mode="contained">Book Now</Button>
      </Card.Actions>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>DJ Profiles</Text>
        <TouchableOpacity onPress={() => setFilterMenuVisible(true)}>
          <Chip icon="filter-variant">
            Filters {(minPrice > 0 || maxPrice < 500 || selectedGenre) ? '(Active)' : ''}
          </Chip>
        </TouchableOpacity>
      </View>

      {filterMenuVisible && (
        <View style={styles.filterContainer}>
          <Text style={styles.filterTitle}>Price Range</Text>
          <View style={styles.priceRangeContainer}>
            <Text>${minPrice}</Text>
            <Text>${maxPrice}</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={500}
            step={10}
            value={minPrice}
            onValueChange={setMinPrice}
            minimumTrackTintColor={theme.colors.primary}
            maximumTrackTintColor="#000000"
          />
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={500}
            step={10}
            value={maxPrice}
            onValueChange={setMaxPrice}
            minimumTrackTintColor={theme.colors.primary}
            maximumTrackTintColor="#000000"
          />

          <Divider style={styles.divider} />

          <Text style={styles.filterTitle}>Genre</Text>
          <View style={styles.genreContainer}>
            {genres.map((genre) => (
              <Chip
                key={genre}
                selected={selectedGenre === genre}
                onPress={() => setSelectedGenre(selectedGenre === genre ? null : genre)}
                style={styles.genreChip}
              >
                {genre}
              </Chip>
            ))}
          </View>

          <View style={styles.filterActions}>
            <Button mode="outlined" onPress={resetFilters}>Reset</Button>
            <Button mode="contained" onPress={applyFilters}>Apply</Button>
          </View>
        </View>
      )}

      {error ? (
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>{error}</Text>
          <Button mode="contained" onPress={loadDjProfiles}>Retry</Button>
        </View>
      ) : isLoading && !refreshing ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text>Loading DJ profiles...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredDjs}
          renderItem={renderDjItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {filteredDjs.length === 0 ? 'No DJ profiles found' : 'No results match your filters'}
              </Text>
              {filteredDjs.length === 0 ? (
                <Button mode="contained" onPress={loadDjProfiles}>Refresh</Button>
              ) : (
                <Button mode="contained" onPress={resetFilters}>Clear Filters</Button>
              )}
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  listContent: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  rateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  hourlyRate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    fontSize: 14,
    color: theme.colors.secondary,
  },
  bio: {
    marginTop: 8,
    fontSize: 14,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  errorText: {
    color: theme.colors.error,
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'center',
  },
  filterContainer: {
    backgroundColor: theme.colors.surface,
    padding: 16,
    margin: 16,
    borderRadius: 8,
    elevation: 4,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  priceRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  divider: {
    marginVertical: 16,
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  genreChip: {
    margin: 4,
  },
  filterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
});

export default DjProfilesScreen;