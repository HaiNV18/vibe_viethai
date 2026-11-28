import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants/theme';
import type { VibeTubeRepository } from './repository';
import { vibeTubeRepository } from './sqliteRepository';

interface DatabaseContextValue {
  repo: VibeTubeRepository;
  revision: number;
  notifyChange: () => void;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    vibeTubeRepository
      .init()
      .then(() => {
        if (active) setIsReady(true);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Lỗi khởi tạo cơ sở dữ liệu SQLite');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const notifyChange = useCallback(() => {
    setRevision((prev) => prev + 1);
  }, []);

  const value = useMemo(
    () => ({
      repo: vibeTubeRepository,
      revision,
      notifyChange,
    }),
    [revision, notifyChange]
  );

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Không thể mở cơ sở dữ liệu</Text>
        <Text style={styles.errorDetail}>{error}</Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang khởi tạo VibeTube SQLite...</Text>
      </View>
    );
  }

  return <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>;
}

export function useDatabase(): DatabaseContextValue {
  const ctx = useContext(DatabaseContext);
  if (!ctx) {
    throw new Error('useDatabase phải được sử dụng bên trong DatabaseProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
  },
  errorDetail: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
