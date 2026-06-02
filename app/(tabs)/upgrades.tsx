import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/components/GameProvider';
import { MoneyDisplay, IncomeBadge, Card, SectionHeader, ActionButton, ProgressBar } from '@/components/SharedComponents';
import { UPGRADES, RESTAURANT_TYPES, formatMoney } from '@/constants/gameData';

const CATEGORIES = [
  { id: 'all', name: 'All', icon: '📋' },
  { id: 'service', name: 'Service', icon: '⚡' },
  { id: 'food', name: 'Food', icon: '📖' },
  { id: 'capacity', name: 'Capacity', icon: '🪑' },
  { id: 'decor', name: 'Decor', icon: '✨' },
  { id: 'kitchen', name: 'Kitchen', icon: '🔧' },
  { id: 'marketing', name: 'Marketing', icon: '📢' },
];

export default function UpgradesScreen() {
  const { state, incomePerSecond, buyUpgrade, buyRestaurant, currentRestaurant } = useGame();
  const [filter, setFilter] = useState('all');

  const filteredUpgrades = UPGRADES.filter(u => filter === 'all' || u.category === filter);

  const unlockableRestaurants = RESTAURANT_TYPES.filter(
    r => !state.restaurants.includes(r.id)
  );
  const ownedRestaurants = RESTAURANT_TYPES.filter(
    r => state.restaurants.includes(r.id) && r.id !== 'burger'
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#1E293B', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <MoneyDisplay amount={state.money} size={28} />
          <IncomeBadge income={incomePerSecond} />
        </View>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {CATEGORIES.map(cat => (
            <View key={cat.id}>
              <Text
                style={[styles.filterChip, filter === cat.id && styles.filterChipActive]}
                onPress={() => setFilter(cat.id)}
              >
                {cat.icon} {cat.name}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Upgrades */}
        <SectionHeader title="Upgrades" icon="⬆️" />
        {filteredUpgrades.map(upgrade => {
          const level = state.upgrades[upgrade.id] || 0;
          const cost = upgrade.baseCost * Math.pow(upgrade.costMultiplier, level);
          const maxed = level >= upgrade.maxLevel;
          return (
            <Card key={upgrade.id} style={styles.upgradeCard}>
              <View style={styles.upgradeHeader}>
                <Text style={styles.upgradeIcon}>{upgrade.icon}</Text>
                <View style={styles.upgradeInfo}>
                  <Text style={styles.upgradeName}>{upgrade.name}</Text>
                  <Text style={styles.upgradeDesc}>{upgrade.description}</Text>
                </View>
                <View style={styles.levelBadge}>
                  <Text style={styles.levelText}>
                    {maxed ? 'MAX' : `Lv.${level}`}
                  </Text>
                </View>
              </View>
              <ProgressBar
                progress={level / upgrade.maxLevel}
                color={maxed ? '#F59E0B' : '#3B82F6'}
                height={4}
              />
              {!maxed && (
                <ActionButton
                  title="Upgrade"
                  subtitle={`${upgrade.effectMultiplier}x per level`}
                  onPress={() => buyUpgrade(upgrade.id)}
                  disabled={state.money < cost}
                  color="#3B82F6"
                  icon="⬆️"
                  cost={cost}
                />
              )}
            </Card>
          );
        })}

        {/* Unlock New Restaurants */}
        {unlockableRestaurants.length > 0 && (
          <>
            <SectionHeader title="Unlock Restaurants" icon="🔓" />
            {unlockableRestaurants.map(r => (
              <ActionButton
                key={r.id}
                title={r.name}
                subtitle={`${r.icon} - ${formatMoney(r.baseIncome)}/s base income`}
                onPress={() => buyRestaurant(r.id)}
                disabled={state.money < r.cost}
                color="#8B5CF6"
                icon={r.icon}
                cost={r.cost}
              />
            ))}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  filterScroll: {
    marginBottom: 16,
  },
  filterChip: {
    fontFamily: 'Inter-Bold',
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  filterChipActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    color: '#3B82F6',
    borderColor: '#3B82F6',
  },
  upgradeCard: {
    marginBottom: 12,
  },
  upgradeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  upgradeIcon: {
    fontSize: 28,
  },
  upgradeInfo: {
    flex: 1,
  },
  upgradeName: {
    fontFamily: 'Inter-Bold',
    color: '#F1F5F9',
    fontSize: 16,
    fontWeight: '700',
  },
  upgradeDesc: {
    fontFamily: 'Inter-Regular',
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  levelBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  levelText: {
    fontFamily: 'Inter-Bold',
    color: '#3B82F6',
    fontSize: 13,
    fontWeight: '700',
  },
});
