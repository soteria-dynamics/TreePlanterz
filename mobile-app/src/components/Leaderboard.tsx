import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { api, LeaderboardEntry } from '../api';
import { colors } from '../theme';

type TimePeriod = 'daily' | 'weekly' | 'monthly' | 'all-time';

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [period, setPeriod] = useState<TimePeriod>('all-time');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, [period]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const data = await api.getLeaderboard(period);
      setEntries(data.entries || []);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const periods: TimePeriod[] = ['daily', 'weekly', 'monthly', 'all-time'];

  const renderEntry = ({ item }: { item: LeaderboardEntry }) => (
    <View style={styles.entryRow}>
      <View style={styles.rankContainer}>
        <Text style={styles.rankText}>{item.rank}</Text>
      </View>
      <Text style={styles.nameText}>{item.planterName}</Text>
      <View style={styles.treesContainer}>
        <Text style={styles.treesText}>{item.totalTrees.toLocaleString()}</Text>
        <Text style={styles.treesLabel}>trees</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Leaderboard</Text>

      <View style={styles.filterContainer}>
        {periods.map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.filterButton, period === p && styles.filterButtonActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.filterText, period === p && styles.filterTextActive]}>
              {p.charAt(0).toUpperCase() + p.slice(1).replace('-', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.forest600} />
          <Text style={styles.loadingText}>Loading rankings...</Text>
        </View>
      ) : entries.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No entries yet. Be the first to plant!</Text>
        </View>
      ) : (
        <FlatList
          data={entries.slice(0, 10)}
          renderItem={renderEntry}
          keyExtractor={(item) => item.rank.toString()}
          scrollEnabled={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.forest700,
    marginBottom: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.earth100,
  },
  filterButtonActive: {
    backgroundColor: colors.forest600,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.earth700,
  },
  filterTextActive: {
    color: '#fff',
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: colors.earth600,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.earth600,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.earth50,
    borderRadius: 8,
    marginBottom: 8,
  },
  rankContainer: {
    width: 32,
  },
  rankText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.forest700,
  },
  nameText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: colors.earth800,
    marginLeft: 8,
  },
  treesContainer: {
    alignItems: 'flex-end',
  },
  treesText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.forest600,
  },
  treesLabel: {
    fontSize: 12,
    color: colors.earth600,
  },
});
