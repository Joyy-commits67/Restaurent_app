import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/components/GameProvider';
import { Card, SectionHeader, MoneyDisplay, IncomeBadge } from '@/components/SharedComponents';
import { DAILY_REWARDS, formatMoney } from '@/constants/gameData';

export default function SettingsScreen() {
  const { state, incomePerSecond, claimDailyReward, watchAd, resetGame } = useGame();
  const [showReset, setShowReset] = useState(false);

  const canClaimDaily = (() => {
    const now = Date.now();
    const lastDay = new Date(state.lastDailyRewardTime).getDate();
    const today = new Date(now).getDate();
    return lastDay !== today || state.lastDailyRewardTime === 0;
  })();

  const dailyDay = state.dailyRewardDay % 7;
  const hasDouble = state.doubleEarningsUntil > Date.now();

  const handleReset = () => {
    if (showReset) {
      resetGame();
      setShowReset(false);
    } else {
      setShowReset(true);
    }
  };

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

        {/* Daily Rewards */}
        <SectionHeader title="Daily Rewards" icon="🎁" />
        <Card style={styles.dailyCard}>
          <View style={styles.dailyRow}>
            {DAILY_REWARDS.map((reward, i) => {
              const isClaimed = i < dailyDay;
              const isCurrent = i === dailyDay;
              return (
                <View
                  key={i}
                  style={[
                    styles.dailyItem,
                    isClaimed && styles.dailyItemClaimed,
                    isCurrent && styles.dailyItemCurrent,
                  ]}
                >
                  <Text style={styles.dailyDay}>Day {i + 1}</Text>
                  <Text style={[styles.dailyReward, isClaimed && styles.dailyRewardClaimed]}>
                    {isClaimed ? '✓' : formatMoney(reward)}
                  </Text>
                </View>
              );
            })}
          </View>
          <TouchableOpacity
            style={[styles.claimBtn, !canClaimDaily && styles.claimBtnDisabled]}
            onPress={claimDailyReward}
            disabled={!canClaimDaily}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={canClaimDaily ? ['#F59E0B', '#D97706'] : ['#374151', '#1F2937']}
              style={styles.claimBtnGradient}
            >
              <Text style={styles.claimBtnText}>
                {canClaimDaily ? 'Claim Daily Reward!' : 'Come Back Tomorrow'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Card>

        {/* Boost */}
        <SectionHeader title="Boost Earnings" icon="🚀" />
        <Card style={styles.boostCard}>
          <TouchableOpacity
            style={styles.boostBtn}
            onPress={watchAd}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={hasDouble ? ['#10B981', '#059669'] : ['#3B82F6', '#2563EB']}
              style={styles.boostBtnGradient}
            >
              <Text style={styles.boostBtnIcon}>📺</Text>
              <View style={styles.boostBtnInfo}>
                <Text style={styles.boostBtnTitle}>
                  {hasDouble ? '2x Earnings Active!' : 'Watch Ad for 2x'}
                </Text>
                <Text style={styles.boostBtnSub}>
                  {hasDouble ? 'Enjoying double earnings' : '2x earnings for 2 minutes'}
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Card>

        {/* Premium Pass */}
        <SectionHeader title="Premium Pass" icon="👑" />
        <Card style={styles.premiumCard}>
          <View style={styles.premiumHeader}>
            <Text style={styles.premiumIcon}>👑</Text>
            <View style={styles.premiumInfo}>
              <Text style={styles.premiumTitle}>Premium Pass</Text>
              <Text style={styles.premiumDesc}>
                Double all earnings permanently, exclusive themes, and VIP customers
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.premiumBtn} activeOpacity={0.7}>
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.premiumBtnGradient}>
              <Text style={styles.premiumBtnText}>
                {state.premiumPass ? 'Premium Active' : 'Get Premium - $4.99'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Card>

        {/* Starter Packs */}
        <SectionHeader title="Starter Packs" icon="📦" />
        <View style={styles.packsRow}>
          <Card style={styles.packCard}>
            <Text style={styles.packIcon}>💰</Text>
            <Text style={styles.packName}>Coin Pack</Text>
            <Text style={styles.packAmount}>$10,000</Text>
            <TouchableOpacity style={styles.packBtn} activeOpacity={0.7}>
              <Text style={styles.packBtnText}>$0.99</Text>
            </TouchableOpacity>
          </Card>
          <Card style={styles.packCard}>
            <Text style={styles.packIcon}>🚀</Text>
            <Text style={styles.packName}>Mega Pack</Text>
            <Text style={styles.packAmount}>$100,000</Text>
            <TouchableOpacity style={styles.packBtn} activeOpacity={0.7}>
              <Text style={styles.packBtnText}>$4.99</Text>
            </TouchableOpacity>
          </Card>
          <Card style={styles.packCard}>
            <Text style={styles.packIcon}>💎</Text>
            <Text style={styles.packName}>Ultra Pack</Text>
            <Text style={styles.packAmount}>$1M</Text>
            <TouchableOpacity style={styles.packBtn} activeOpacity={0.7}>
              <Text style={styles.packBtnText}>$9.99</Text>
            </TouchableOpacity>
          </Card>
        </View>

        {/* Game Info */}
        <SectionHeader title="Info" icon="ℹ️" />
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Auto Save</Text>
            <Text style={styles.infoValue}>Every 5 seconds</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Offline Earnings</Text>
            <Text style={styles.infoValue}>50% for up to 8 hours</Text>
          </View>
        </Card>

        {/* Reset */}
        <TouchableOpacity
          style={styles.resetBtn}
          onPress={handleReset}
          activeOpacity={0.7}
        >
          <Text style={[styles.resetBtnText, showReset && styles.resetBtnTextConfirm]}>
            {showReset ? 'TAP AGAIN TO CONFIRM RESET' : 'Reset Game'}
          </Text>
        </TouchableOpacity>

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
  dailyCard: {
    marginBottom: 16,
  },
  dailyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  dailyItem: {
    width: '46%',
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  dailyItemClaimed: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  dailyItemCurrent: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: '#F59E0B',
  },
  dailyDay: {
    fontFamily: 'Inter-Regular',
    color: '#64748B',
    fontSize: 10,
  },
  dailyReward: {
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  dailyRewardClaimed: {
    color: '#10B981',
  },
  claimBtn: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  claimBtnDisabled: {
    opacity: 0.6,
  },
  claimBtnGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  claimBtnText: {
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  boostCard: {
    marginBottom: 16,
  },
  boostBtn: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  boostBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  boostBtnIcon: {
    fontSize: 28,
  },
  boostBtnInfo: {
    flex: 1,
  },
  boostBtnTitle: {
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  boostBtnSub: {
    fontFamily: 'Inter-Regular',
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginTop: 2,
  },
  premiumCard: {
    marginBottom: 16,
  },
  premiumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  premiumIcon: {
    fontSize: 36,
  },
  premiumInfo: {
    flex: 1,
  },
  premiumTitle: {
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontSize: 18,
    fontWeight: '700',
  },
  premiumDesc: {
    fontFamily: 'Inter-Regular',
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },
  premiumBtn: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  premiumBtnGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  premiumBtnText: {
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  packsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  packCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
  },
  packIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  packName: {
    fontFamily: 'Inter-Bold',
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '700',
  },
  packAmount: {
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  packBtn: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  packBtnText: {
    fontFamily: 'Inter-Bold',
    color: '#3B82F6',
    fontSize: 13,
    fontWeight: '700',
  },
  infoCard: {
    marginBottom: 16,
    gap: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  infoLabel: {
    fontFamily: 'Inter-Regular',
    color: '#94A3B8',
    fontSize: 14,
  },
  infoValue: {
    fontFamily: 'Inter-Regular',
    color: '#E2E8F0',
    fontSize: 14,
  },
  resetBtn: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  resetBtnText: {
    fontFamily: 'Inter-Bold',
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
  },
  resetBtnTextConfirm: {
    color: '#EF4444',
    fontSize: 16,
  },
});
