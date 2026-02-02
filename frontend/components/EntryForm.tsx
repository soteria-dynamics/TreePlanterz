'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api, SpeciesEntry } from '@/lib/api';

const DEFAULT_SPECIES = ['white pine', 'black spruce', 'white spruce', 'douglas fir', 'larch'];

interface FormSpeciesEntry extends SpeciesEntry {
  id: string;
}

export default function EntryForm({ onSuccess }: { onSuccess?: () => void }) {
  const { planter } = useAuth();
  const [blockNumber, setBlockNumber] = useState('');
  const [speciesEntries, setSpeciesEntries] = useState<FormSpeciesEntry[]>([
    createEmptyEntry()
  ]);
  const [availableSpecies, setAvailableSpecies] = useState<string[]>(DEFAULT_SPECIES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  function createEmptyEntry(): FormSpeciesEntry {
    return {
      id: crypto.randomUUID(),
      speciesName: '',
      quantity: 0,
      bagupNumber: '',
      seedLot: '',
      useFertilizer: false,
      fertilizerPrice: undefined,
    };
  }

  // Fetch available species on mount
  useEffect(() => {
    api.getSpecies()
      .then(data => setAvailableSpecies(data.species))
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

      // Clear fertilizer price if unchecking fertilizer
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
        return `Species ${i + 1}: Fertilizer price is required when using fertilizer`;
      }
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit entry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-semibold text-forest-700 mb-4">
        Log Planting Entry
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Block Number */}
        <div>
          <label className="block text-sm font-medium text-earth-700 mb-1">
            Block Number *
          </label>
          <input
            type="text"
            value={blockNumber}
            onChange={(e) => setBlockNumber(e.target.value)}
            className="input-field"
            placeholder="e.g., A-15"
            required
          />
        </div>

        {/* Species Entries */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-earth-700">
              Species Planted *
            </label>
            <button
              type="button"
              onClick={addSpeciesEntry}
              className="text-sm text-forest-600 hover:text-forest-700 font-medium"
            >
              + Add Species
            </button>
          </div>

          {speciesEntries.map((entry, index) => (
            <div key={entry.id} className="bg-earth-50 p-4 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-earth-600">
                  Species {index + 1}
                </span>
                {speciesEntries.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSpeciesEntry(entry.id)}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Species Selection */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs text-earth-600 mb-1">Species</label>
                  <select
                    value={entry.speciesName}
                    onChange={(e) => updateSpeciesEntry(entry.id, 'speciesName', e.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="">Select species</option>
                    {availableSpecies.map(species => (
                      <option key={species} value={species}>
                        {species.charAt(0).toUpperCase() + species.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs text-earth-600 mb-1">Quantity</label>
                  <input
                    type="number"
                    value={entry.quantity || ''}
                    onChange={(e) => updateSpeciesEntry(entry.id, 'quantity', parseInt(e.target.value) || 0)}
                    className="input-field"
                    placeholder="Trees planted"
                    min="1"
                    required
                  />
                </div>

                {/* Bagup Number */}
                <div>
                  <label className="block text-xs text-earth-600 mb-1">Bagup #</label>
                  <input
                    type="text"
                    value={entry.bagupNumber}
                    onChange={(e) => updateSpeciesEntry(entry.id, 'bagupNumber', e.target.value)}
                    className="input-field"
                    placeholder="e.g., 001"
                    required
                  />
                </div>

                {/* Seed Lot (Optional) */}
                <div>
                  <label className="block text-xs text-earth-600 mb-1">Seed Lot (optional)</label>
                  <input
                    type="text"
                    value={entry.seedLot || ''}
                    onChange={(e) => updateSpeciesEntry(entry.id, 'seedLot', e.target.value)}
                    className="input-field"
                    placeholder="Optional"
                  />
                </div>
              </div>

              {/* Fertilizer */}
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={entry.useFertilizer}
                    onChange={(e) => updateSpeciesEntry(entry.id, 'useFertilizer', e.target.checked)}
                    className="w-4 h-4 text-forest-600 rounded focus:ring-forest-500"
                  />
                  <span className="text-sm text-earth-700">Used fertilizer</span>
                </label>

                {entry.useFertilizer && (
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-earth-600">Price:</label>
                    <input
                      type="number"
                      value={entry.fertilizerPrice ?? ''}
                      onChange={(e) => updateSpeciesEntry(entry.id, 'fertilizerPrice', parseFloat(e.target.value) || 0)}
                      className="input-field w-24"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="text-green-700 text-sm bg-green-50 p-3 rounded">
            Entry submitted successfully!
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? 'Submitting...' : 'Submit Entry'}
        </button>
      </form>
    </div>
  );
}
