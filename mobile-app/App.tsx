import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { AuthProvider, useAuth } from './src/AuthContext';
import { colors } from './src/theme';
import QuoteDisplay from './src/components/QuoteDisplay';
import LoginForm from './src/components/LoginForm';
import ShiftDisplay from './src/components/ShiftDisplay';
import EntryForm from './src/components/EntryForm';
import Leaderboard from './src/components/Leaderboard';

function AppContent() {
  const { planter, isLoading } = useAuth();
  const [refreshing, setRefreshing] = React.useState(false);
  const [refreshKey, setRefreshKey] = React.useState(0);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setRefreshKey(prev => prev + 1);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.forest600} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.forest50} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.forest600]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>TreePlanterz</Text>
          <QuoteDisplay key={`quote-${refreshKey}`} />
        </View>

        {/* Shift Display (when logged in) */}
        {planter && (
          <View style={styles.section}>
            <ShiftDisplay />
          </View>
        )}

        {/* Main Content */}
        <View style={styles.section}>
          {planter ? (
            <EntryForm onSuccess={onRefresh} />
          ) : (
            <LoginForm />
          )}
        </View>

        {/* Leaderboard */}
        <View style={styles.section}>
          <Leaderboard key={`leaderboard-${refreshKey}`} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Soteria Covenant</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function App(): React.JSX.Element {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.forest50,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.forest50,
  },
  loadingText: {
    marginTop: 12,
    color: colors.forest600,
    fontSize: 16,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 10,
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.forest800,
    marginBottom: 8,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    color: colors.earth500,
    fontSize: 14,
  },
});

export default App;
