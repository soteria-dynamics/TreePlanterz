import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../AuthContext';
import { colors } from '../theme';

export default function ShiftDisplay() {
  const { planter, updateShift, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [newShift, setNewShift] = useState(planter?.shift?.toString() || '1');
  const [loading, setLoading] = useState(false);

  if (!planter) return null;

  const handleUpdateShift = async () => {
    const shiftNum = parseInt(newShift, 10);
    if (isNaN(shiftNum) || shiftNum < 1 || shiftNum === planter.shift) {
      setEditing(false);
      setNewShift(planter.shift.toString());
      return;
    }

    setLoading(true);
    try {
      await updateShift(shiftNum);
      setEditing(false);
    } catch (error) {
      console.error('Failed to update shift:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.infoSection}>
        <View style={styles.nameContainer}>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.nameText}>{planter.name}</Text>
        </View>

        <View style={styles.divider} />

        {editing ? (
          <View style={styles.editContainer}>
            <Text style={styles.shiftLabel}>Shift:</Text>
            <TextInput
              style={styles.shiftInput}
              value={newShift}
              onChangeText={setNewShift}
              keyboardType="numeric"
            />
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleUpdateShift}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setNewShift(planter.shift.toString());
                setEditing(false);
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.shiftContainer} onPress={() => setEditing(true)}>
            <Text style={styles.shiftLabel}>Current Shift</Text>
            <Text style={styles.shiftValue}>{planter.shift}</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Sign out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.forest100,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  nameContainer: {},
  welcomeText: {
    fontSize: 12,
    color: colors.forest600,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.forest800,
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: colors.forest300,
    marginHorizontal: 16,
  },
  shiftContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  shiftLabel: {
    fontSize: 12,
    color: colors.forest600,
  },
  shiftValue: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.forest800,
  },
  editContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  shiftInput: {
    width: 50,
    borderWidth: 1,
    borderColor: colors.forest300,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  saveButton: {
    backgroundColor: colors.forest600,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  cancelButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  cancelButtonText: {
    color: colors.forest600,
    fontSize: 12,
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  logoutText: {
    color: colors.forest600,
    fontSize: 14,
  },
});
