// src/components/PerformanceMonitor.tsx
import React from 'react';
import { LogBox } from 'react-native';

LogBox.ignoreLogs([
  'Setting a timer',
  'VirtualizedLists should never be nested',
  'FirebaseError',
  'Require cycle',
  'Non-serializable values were found in the navigation state',
]);

export function PerformanceMonitor({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}