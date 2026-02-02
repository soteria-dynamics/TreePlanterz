'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';

export default function ShiftDisplay() {
  const { planter, updateShift, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [newShift, setNewShift] = useState(planter?.shift || 1);
  const [loading, setLoading] = useState(false);

  if (!planter) return null;

  const handleUpdateShift = async () => {
    if (newShift === planter.shift) {
      setEditing(false);
      return;
    }

    setLoading(true);
    try {
      await updateShift(newShift);
      setEditing(false);
    } catch (error) {
      console.error('Failed to update shift:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-forest-100 rounded-lg p-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div>
          <p className="text-sm text-forest-600">Welcome back,</p>
          <p className="font-semibold text-forest-800">{planter.name}</p>
        </div>

        <div className="border-l border-forest-300 pl-4">
          {editing ? (
            <div className="flex items-center gap-2">
              <label className="text-sm text-forest-600">Shift:</label>
              <input
                type="number"
                value={newShift}
                onChange={(e) => setNewShift(parseInt(e.target.value) || 1)}
                className="w-16 px-2 py-1 text-sm border border-forest-300 rounded"
                min="1"
              />
              <button
                onClick={handleUpdateShift}
                disabled={loading}
                className="text-xs bg-forest-600 text-white px-2 py-1 rounded hover:bg-forest-700 disabled:opacity-50"
              >
                {loading ? '...' : 'Save'}
              </button>
              <button
                onClick={() => {
                  setNewShift(planter.shift);
                  setEditing(false);
                }}
                className="text-xs text-forest-600 hover:text-forest-700"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="text-left hover:bg-forest-200 rounded px-2 py-1 -mx-2 -my-1 transition-colors"
            >
              <p className="text-sm text-forest-600">Current Shift</p>
              <p className="text-2xl font-bold text-forest-800">{planter.shift}</p>
            </button>
          )}
        </div>
      </div>

      <button
        onClick={logout}
        className="text-sm text-forest-600 hover:text-forest-800 hover:underline"
      >
        Sign out
      </button>
    </div>
  );
}
