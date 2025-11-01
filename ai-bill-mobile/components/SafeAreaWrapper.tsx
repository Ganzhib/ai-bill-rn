import React from 'react';
import { SafeAreaView, Platform, StatusBar, ViewStyle } from 'react-native';

interface SafeAreaWrapperProps {
  children: React.ReactNode;
  style?: ViewStyle;
  className?: string;
}

export function SafeAreaWrapper({ children, style, className }: SafeAreaWrapperProps) {
  return (
    <SafeAreaView
      className={className}
      style={[
        { flex: 1 },
        Platform.OS === 'android' && { paddingTop: StatusBar.currentHeight || 0 },
        style,
      ]}
    >
      {children}
    </SafeAreaView>
  );
}

