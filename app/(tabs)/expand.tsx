import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/components/GameProvider';
import { MoneyDisplay, IncomeBadge, Card, SectionHeader, ActionButton, ProgressBar } from '@/components/SharedComponents';
import { CITIES, formatMoney } from '@/constants/gameData';

export default function ExpandScreen() {
  const { state, incomePerSecond, expandToCity, switchCity, currentCity } = useGame();

  const ownedCities = CITIES.filter(c => state.cities.includes(c.id));
  const lockedCities = CITIES.filter(c => !state.cities.includes(c.id));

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

        {/* Current Location */}
        <Card style={styles.currentCard}>
          <View style={styles.currentHeader}>
            <Text style={styles.currentIcon}>{currentCity.icon}</Text>
            <View style={styles.currentInfo}>
              <Text style={styles.currentLabel}>Current City</Text>
              <Text style={styles.currentName}>{currentCity.name}</Text>
            </View>
            <View style={styles.multBadge}>
              <Text style={styles.multText}>{currentCity.multiplier}x</Text>
            </View>
          </View>
        </Card>

        {/* Owned Cities */}
        <SectionHeader title="Your Cities" icon="🌍" />
        <View style={styles.citiesGrid}>
          {ownedCities.map(city => {
            const isActive = state.currentCity === city.id;
            return (
              <TouchableOpacity
                key={city.id}
                style={[styles.cityCard, isActive && styles.cityCardActive]}
                onPress={() => switchCity(city.id)}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={isActive ? ['rgba(59,130,246,0.3)', 'rgba(59,130,246,0.1)'] : ['rgba(30,41,59,0.8)', 'rgba(15,23,42,0.6)']}
                  style={styles.cityGradient}
                >
                  <Text style={styles.cityIcon}>{city.icon}</Text>
                  <Text style={[styles.cityName, isActive && styles.cityNameActive]}>{city.name}</Text>
                  <Text style={styles.cityMult}>{city.multiplier}x income</Text>
                  {isActive && <View style={styles.activeDot} />}
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Expand To New Cities */}
        {lockedCities.length > 0 && (
          <>
            <SectionHeader title="Expand To" icon="✈️" />
            {lockedCities.map(city => {
              const canAfford = state.money >= city.cost;
              const meetsRevenue = state.lifetimeRevenue >= city.unlockRevenue;
              return (
                <Card key={city.id} style={styles.expandCard}>
                  <View style={styles.expandHeader}>
                    <Text style={styles.expandIcon}>{city.icon}</Text>
                    <View style={styles.expandInfo}>
                      <Text style={styles.expandName}>{city.name}</Text>
                      <Text style={styles.expandMult}>{city.multiplier}x income multiplier</Text>
                      {!meetsRevenue && (
                        <Text style={styles.lockedText}>
                          Requires {formatMoney(city.unlockRevenue)} lifetime revenue
                        </Text>
                      )}
                    </View>
                  </View>
                  <ActionButton
                    title="Expand"
                    subtitle={`Open restaurant in ${city.name}`}
                    onPress={() => expandToCity(city.id)}
                    disabled={!canAfford || !meetsRevenue}
                    color="#F59E0B"
                    icon="✈️"
                    cost={city.cost}
                  />
                </Card>
              );
            })}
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
  currentCard: {
    marginBottom: 16,
  },
  currentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currentIcon: {
    fontSize: 40,
  },
  currentInfo: {
    flex: 1,
  },
  currentLabel: {
    fontFamily: 'Inter-Regular',
    color: '#64748B',
    fontSize: 12,
  },
  currentName: {
    fontFamily: 'Inter-Bold',
    color: '#F1F5F9',
    fontSize: 22,
    fontWeight: '700',
  },
  multBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  multText: {
    fontFamily: 'Inter-Bold',
    color: '#10B981',
    fontSize: 16,
    fontWeight: '700',
  },
  citiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  cityCard: {
    width: '47%',
    borderRadius: 14,
    overflow: 'hidden',
  },
  cityCardActive: {
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderRadius: 14,
  },
  cityGradient: {
    padding: 14,
    alignItems: 'center',
    borderRadius: 14,
  },
  cityIcon: {
    fontSize: 36,
    marginBottom: 6,
  },
  cityName: {
    fontFamily: 'Inter-Bold',
    color: '#E2E8F0',
    fontSize: 15,
    fontWeight: '700',
  },
  cityNameActive: {
    color: '#3B82F6',
  },
  cityMult: {
    fontFamily: 'Inter-Regular',
    color: '#10B981',
    fontSize: 12,
    marginTop: 2,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
    marginTop: 6,
  },
  expandCard: {
    marginBottom: 12,
  },
  expandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  expandIcon: {
    fontSize: 36,
  },
  expandInfo: {
    flex: 1,
  },
  expandName: {
    fontFamily: 'Inter-Bold',
    color: '#F1F5F9',
    fontSize: 18,
    fontWeight: '700',
  },
  expandMult: {
    fontFamily: 'Inter-Regular',
    color: '#10B981',
    fontSize: 13,
    marginTop: 2,
  },
  lockedText: {
    fontFamily: 'Inter-Regular',
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
  },
});
