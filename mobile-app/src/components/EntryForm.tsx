import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../AuthContext';
import { api, SpeciesEntry } from '../api';
import { colors } from '../theme';

const DEFAULT_SPECIES = ['white pine', 'black spruce', 'white spruce', 'douglas fir', 'larch'];

interface FormSpeciesEntry extends SpeciesEntry {
  id: string;
}

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

function createEmptyEntry(): FormSpeciesEntry {
  return {
    id: generateId(),
    speciesName: '',
    quantity: 0,
    bagupNumber: '',
    seedLot: '',
    useFertilizer: false,
    fertilizerPrice: undefined,
  };
}

export default function EntryForm({ onSuccess }: { onSuccess?: () => void }) {
  const { planter } = useAuth();
  const [blockNumber, setBlockNumber] = useState('');
  const [speciesEntries, setSpeciesEntries] = useState<FormSpeciesEntry[]>([createEmptyEntry()]);
  const [availableSpecies, setAvailableSpecies] = useState<string[]>(DEFAULT_SPECIES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.getSpecies()
      .then(data => setAvailableSpecies(data.species || DEFAULT_SPECIES))
      .catch(() => setAvailableSpecies(DEFAULT_SPECIES));
  }, []);

  const addSpeciesEntry = () => {
    setSpeciesEntries([...speciesEntries, createEmptyEntry()]);
  };

  const removeSpeciesEntry = (id: string) => {
    if (speciesEntries.length > 1) {
      setSpeciesEntries(speciesEntries.filter(e => e.id !== id));
    }
  };

  const updateSpeciesEntry = (id: string, field: keyof FormSpeciesEntry, value: any) => {
    setSpeciesEntries(speciesEntries.map(entry => {
      if (entry.id !== id) return entry;

      const updated = { ...entry, [field]: value };

      if (field === 'useFertilizer' && !value) {
        updated.fertilizerPrice = undefined;
      }

      return updated;
    }));
  };

  const validateForm = (): string | null => {
    if (!blockNumber.trim()) {
      return 'Block number is required';
    }

    for (let i = 0; i < speciesEntries.length; i++) {
      const entry = speciesEntries[i];
      if (!entry.speciesName) {
        return `Species ${i + 1}: Please select a species`;
      }
      if (!entry.quantity || entry.quantity <= 0) {
        return `Species ${i + 1}: Quantity must be greater than 0`;
      }
      if (!entry.bagupNumber.trim()) {
        return `Species ${i + 1}: Bagup number is required`;
      }
      if (entry.useFertilizer && (entry.fertilizerPrice === undefined || entry.fertilizerPrice < 0)) {
        return `Species ${i + 1}: Fertilizer price is required`;
      }
    }

    return null;
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess(false);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      await api.createEntry({
        blockNumber: blockNumber.trim(),
        shift: planter!.shift,
        speciesEntries: speciesEntries.map(({ id, ...entry }) => entry),
      });

      setSuccess(true);
      setBlockNumber('');
      setSpeciesEntries([createEmptyEntry()]);

      if (onSuccess) {
        onSuccess();
      }

      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit entry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Log Planting Entry</Text>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Block Number *</Text>
        <TextInput
          style={styles.input}
          value={blockNumber}
          onChangeText={setBlockNumber}
          placeholder="e.g., A-15"
          placeholderTextColor={colors.earth400}
        />
      </View>

      <View style={styles.speciesHeader}>
        <Text style={styles.label}>Species Planted *</Text>
        <TouchableOpacity onPress={addSpeciesEntry}>
          <Text style={styles.addButton}>+ Add Species</Text>
        </TouchableOpacity>
      </View>

      {speciesEntries.map((entry, index) => (
        <View key={entry.id} style={styles.speciesCard}>
          <View style={styles.speciesCardHeader}>
            <Text style={styles.speciesIndex}>Species {index + 1}</Text>
            {speciesEntries.length > 1 && (
              <TouchableOpacity onPress={() => removeSpeciesEntry(entry.id)}>
                <Text style={styles.removeButton}>Remove</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.smallLabel}>Species</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={entry.speciesName}
                  onValueChange={(value) => updateSpeciesEntry(entry.id, 'speciesName', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select species" value="" />
                  {availableSpecies.map(species => (
                    <Picker.Item
                      key={species}
                      label={species.charAt(0).toUpperCase() + species.slice(1)}
                      value={species}
                    />
                  ))}
                </Picker>
              </View>
            </View>

            <View style={styles.halfField}>
              <Text style={styles.smallLabel}>Quantity</Text>
              <TextInput
                style={styles.input}
                value={entry.quantity ? entry.quantity.toString() : ''}
                onChangeText={(text) => updateSpeciesEntry(entry.id, 'quantity', parseInt(text) || 0)}
                placeholder="0"
                placeholderTextColor={colors.earth400}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.smallLabel}>Bagup #</Text>
              <TextInput
                style={styles.input}
                value={entry.bagupNumber}
                onChangeText={(text) => updateSpeciesEntry(entry.id, 'bagupNumber', text)}
                placeholder="e.g., 001"
                placeholderTextColor={colors.earth400}
              />
            </View>

            <View style={styles.halfField}>
              <Text style={styles.smallLabel}>Seed Lot (optional)</Text>
              <TextInput
                style={styles.input}
                value={entry.seedLot || ''}
                onChangeText={(text) => updateSpeciesEntry(entry.id, 'seedLot', text)}
                placeholder="Optional"
                placeholderTextColor={colors.earth400}
              />
            </View>
          </View>

          <View style={styles.fertilizerRow}>
            <View style={styles.switchContainer}>
              <Switch
                value={entry.useFertilizer}
                onValueChange={(value) => updateSpeciesEntry(entry.id, 'useFertilizer', value)}
                trackColor={{ false: colors.earth300, true: colors.forest400 }}
                thumbColor={entry.useFertilizer ? colors.forest600 : colors.earth100}
              />
              <Text style={styles.switchLabel}>Used fertilizer</Text>
            </View>

            {entry.useFertilizer && (
              <View style={styles.priceContainer}>
                <Text style={styles.smallLabel}>Price:</Text>
                <TextInput
                  style={[styles.input, styles.priceInput]}
                  value={entry.fertilizerPrice !== undefined ? entry.fertilizerPrice.toString() : ''}
                  onChangeText={(text) => updateSpeciesEntry(entry.id, 'fertilizerPrice', parseFloat(text) || 0)}
                  placeholder="0.00"
                  placeholderTextColor={colors.earth400}
                  keyboardType="decimal-pad"
                />
              </View>
            )}
          </View>
        </View>
      ))}

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {success ? (
        <View style={styles.successContainer}>
          <Text style={styles.successText}>Entry submitted successfully!</Text>
        </View>
      ) : null}

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Submit Entry</Text>
        )}
      </TouchableOpacity>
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
    marginBottom: 20,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.earth700,
    marginBottom: 6,
  },
  smallLabel: {
    fontSize: 12,
    color: colors.earth600,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.earth300,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.earth800,
    backgroundColor: '#fff',
  },
  speciesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addButton: {
    color: colors.forest600,
    fontSize: 14,
    fontWeight: '500',
  },
  speciesCard: {
    backgroundColor: colors.earth50,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  speciesCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  speciesIndex: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.earth600,
  },
  removeButton: {
    color: colors.error,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  halfField: {
    flex: 1,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: colors.earth300,
    borderRadius: 8,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  picker: {
    height: 44,
  },
  fertilizerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  switchLabel: {
    fontSize: 14,
    color: colors.earth700,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priceInput: {
    width: 80,
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
  },
  successContainer: {
    backgroundColor: '#dcfce7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  successText: {
    color: colors.success,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: colors.forest600,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
