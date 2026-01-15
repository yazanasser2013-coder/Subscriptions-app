import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useUserPlan } from '../hooks/useUserPlan';

export default function PlanIndicator({ onPress }: { onPress?: () => void }) {
  const { userPlan, loading } = useUserPlan();

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>...</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity 
      style={[
        styles.container,
        userPlan.plan === 'pro' ? styles.proContainer : styles.freeContainer
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <MaterialIcons 
        name={userPlan.plan === 'pro' ? 'star' : 'person'} 
        size={16} 
        color={userPlan.plan === 'pro' ? '#FFD700' : '#666'} 
      />
      <Text style={[
        styles.text,
        userPlan.plan === 'pro' ? styles.proText : styles.freeText
      ]}>
        {userPlan.plan === 'pro' ? 'Pro' : `مجاني (${userPlan.subscriptionsCount}/${3})`}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  loadingContainer: {
    borderColor: 'transparent',
  },
  loadingText: {
    color: '#999',
  },
  proContainer: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderColor: '#FFD700',
  },
  freeContainer: {
    backgroundColor: 'rgba(245, 245, 245, 0.3)',
    borderColor: '#DDD',
  },
  text: {
    fontFamily: 'Tajawal-Medium',
    fontSize: 12,
    marginLeft: 4,
  },
  proText: {
    color: '#B8860B',
  },
  freeText: {
    color: '#666',
  },
});