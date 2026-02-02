import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { api, Quote } from '../api';
import { colors } from '../theme';

export default function QuoteDisplay() {
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    fetchQuote();
  }, []);

  const fetchQuote = async () => {
    try {
      const data = await api.getRandomQuote();
      setQuote(data);
    } catch (error) {
      console.error('Failed to fetch quote:', error);
    }
  };

  if (!quote) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.quoteText}>"{quote.text}"</Text>
      {quote.author && (
        <Text style={styles.authorText}>— {quote.author}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  quoteText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: colors.earth600,
    textAlign: 'center',
    lineHeight: 24,
  },
  authorText: {
    fontSize: 14,
    color: colors.earth500,
    textAlign: 'center',
    marginTop: 8,
  },
});
