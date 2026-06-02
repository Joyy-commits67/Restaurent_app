import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/components/GameProvider';
import { MoneyDisplay, IncomeBadge, Card, SectionHeader, ProgressBar } from '@/components/SharedComponents';
import { ACHIEVEMENTS, PRESTIGE_LEVELS, formatMoney } from '@/constants/gameData';

export default function AchievementsScreen() {
  const { state, incomePerSecond, prestige } = useGame();

  const nextPrestige = PRESTIGE_LEVELS[state.prestigeLevel + 1];
  const canPrestige = nextPrestige && state.lifetimeRevenue >= nextPrestige.requiredRevenue;
  const currentPrestige = PRESTIGE_LEVELS[state.prestigeLevel] || PRESTIGE_LEVELS[0];

  const unlockedCount = state.achievements.length;
  const totalCount = ACHIEVEMENTS.length;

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

        {/* Prestige Section */}
        <SectionHeader title="Prestige" icon="✨" />
        <Card style={styles.prestigeCard}>
          <View style={styles.prestigeHeader}>
            <Text style={styles.prestigeIcon}>✨</Text>
            <View style={styles.prestigeInfo}>
              <Text style={styles.prestigeName}>{currentPrestige.name}</Text>
              <Text style={styles.prestigeMult}>
                {currentPrestige.multiplier}x income multiplier
              </Text>
            </View>
          </View>

          {nextPrestige && (
            <>
              <View style={styles.prestigeNext}>
                <Text style={styles.prestigeNextLabel}>Next: {nextPrestige.name}</Text>
                <ProgressBar
                  progress={Math.min(state.lifetimeRevenue / nextPrestige.requiredRevenue, 1)}
                  color="#F59E0B"
                  height={8}
                />
                <Text style={styles.prestigeNextCost}>
                  {formatMoney(state.lifetimeRevenue)} / {formatMoney(nextPrestige.requiredRevenue)}
                </Text>
              </View>

              {canPrestige && (
                <TouchableOpacity
                  style={styles.prestigeButton}
                  onPress={prestige}
                  activeOpacity={0.7}
                >
                  <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.prestigeButtonGradient}>
                    <Text style={styles.prestigeButtonText}>
                      PRESTIGE NOW
                    </Text>
                    <Text style={styles.prestigeButtonSubtext}>
                      Reset for {nextPrestige.multiplier}x multiplier!
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </>
          )}

          <View style={styles.prestigeWarning}>
            <Text style={styles.prestigeWarningText}>
              Prestige resets your progress but gives a permanent income multiplier.
              You keep your prestige level and achievements.
            </Text>
          </View>
        </Card>

        {/* Achievements */}
        <SectionHeader title={`Achievements (${unlockedCount}/${totalCount})`} icon="🏆" />
        <ProgressBar
          progress={unlockedCount / totalCount}
          color="#F59E0B"
          height={6}
        />
        <View style={{ height: 12 }} />

        <View style={styles.achievementGrid}>
          {ACHIEVEMENTS.map(ach => {
            const unlocked = state.achievements.includes(ach.id);
            return (
              <Card key={ach.id} style={[styles.achCard, unlocked && styles.achCardUnlocked]}>
                <Text style={[styles.achIcon, !unlocked && styles.achIconLocked]}>{unlocked ? ach.icon : '?'}</Text>
                <Text style={[styles.achName, !unlocked && styles.achNameLocked]}>
                  {unlocked ? ach.name : '???'}
                </Text>
                <Text style={[styles.achDesc, !unlocked && styles.achDescLocked]}>
                  {unlocked ? ach.description : 'Keep playing to unlock'}
                </Text>
                {unlocked && (
                  <Text style={styles.achReward}>+{formatMoney(ach.reward)}</Text>
                )}
              </Card>
            );
          })}
        </View>

        {/* Stats */}
        <SectionHeader title="Statistics" icon="📊" />
        <Card style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Lifetime Revenue</Text>
            <Text style={styles.statValue}>{formatMoney(state.lifetimeRevenue)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Total Customers</Text>
            <Text style={styles.statValue}>{state.totalCustomersServed.toLocaleString()}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>VIP Customers</Text>
            <Text style={styles.statValue}>{state.vipCustomers}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Ads Watched</Text>
            <Text style={styles.statValue}>{state.adsWatched}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Prestige Level</Text>
            <Text style={styles.statValue}>{state.prestigeLevel} ({currentPrestige.name})</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Cities Owned</Text>
            <Text style={styles.statValue}>{state.cities.length}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Restaurants</Text>
            <Text style={styles.statValue}>{state.restaurants.length}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Staff Hired</Text>
            <Text style={styles.statValue}>{Object.values(state.staff).reduce((a, b) => a + b, 0)}</Text>
          </View>
        </Card>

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
  prestigeCard: {
    marginBottom: 16,
  },
  prestigeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  prestigeIcon: {
    fontSize: 36,
  },
  prestigeInfo: {
    flex: 1,
  },
  prestigeName: {
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontSize: 22,
    fontWeight: '700',
  },
  prestigeMult: {
    fontFamily: 'Inter-Regular',
    color: '#10B981',
    fontSize: 14,
    marginTop: 2,
  },
  prestigeNext: {
    marginBottom: 12,
  },
  prestigeNextLabel: {
    fontFamily: 'Inter-Bold',
    color: '#94A3B8',
    fontSize: 13,
    marginBottom: 6,
    fontWeight: '600',
  },
  prestigeNextCost: {
    fontFamily: 'Inter-Regular',
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },
  prestigeButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  prestigeButtonGradient: {
    padding: 14,
    alignItems: 'center',
  },
  prestigeButtonText: {
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  prestigeButtonSubtext: {
    fontFamily: 'Inter-Regular',
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 2,
  },
  prestigeWarning: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  prestigeWarningText: {
    fontFamily: 'Inter-Regular',
    color: '#F59E0B',
    fontSize: 12,
    lineHeight: 18,
  },
  achievementGrid: {
    gap: 10,
    marginBottom: 16,
  },
  achCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  achCardUnlocked: {
    borderColor: 'rgba(245, 158, 11, 0.3)',
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
  },
  achIcon: {
    fontSize: 28,
    width: 40,
    textAlign: 'center',
  },
  achIconLocked: {
    opacity: 0.3,
  },
  achName: {
    fontFamily: 'Inter-Bold',
    color: '#F1F5F9',
    fontSize: 14,
    fontWeight: '700',
  },
  achNameLocked: {
    color: '#4B5563',
  },
  achDesc: {
    fontFamily: 'Inter-Regular',
    color: '#94A3B8',
    fontSize: 12,
    flex: 1,
  },
  achDescLocked: {
    color: '#374151',
  },
  achReward: {
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontSize: 12,
    fontWeight: '700',
  },
  statsCard: {
    marginBottom: 16,
    gap: 2,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    color: '#94A3B8',
    fontSize: 14,
  },
  statValue: {
    fontFamily: 'Inter-Bold',
    color: '#F1F5F9',
    fontSize: 14,
    fontWeight: '700',
  },
});
