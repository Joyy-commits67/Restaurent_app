import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/components/GameProvider';
import { MoneyDisplay, IncomeBadge, ProgressBar, Card, SectionHeader, ActionButton } from '@/components/SharedComponents';
import { RESTAURANT_TYPES, CITIES, PROGRESSION_LEVELS, formatMoney, EVENTS, PRESTIGE_LEVELS } from '@/constants/gameData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HomeScreen() {
  const { state, incomePerSecond, progressionLevel, currentCity, currentRestaurant, switchRestaurant, upgradeRestaurantLevel, watchAd, claimDailyReward } = useGame();
  const [floats, setFloats] = useState<{ id: number; text: string; x: number; y: Animated.Value; opacity: Animated.Value }[]>([]);
  const floatId = useRef(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const eventFlashAnim = useRef(new Animated.Value(0)).current;

  // Pulse the income display
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  // Flash event banner
  useEffect(() => {
    if (state.activeEvent) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(eventFlashAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.timing(eventFlashAnim, { toValue: 0.5, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      eventFlashAnim.setValue(0);
    }
  }, [state.activeEvent]);

  // Floating income text
  useEffect(() => {
    if (incomePerSecond <= 0) return;
    const interval = setInterval(() => {
      const id = floatId.current++;
      const yAnim = new Animated.Value(0);
      const opacityAnim = new Animated.Value(1);
      const x = Math.random() * (SCREEN_WIDTH - 80) + 20;
      setFloats(prev => [...prev, { id, text: `+${formatMoney(incomePerSecond)}`, x, y: yAnim, opacity: opacityAnim }]);
      Animated.parallel([
        Animated.timing(yAnim, { toValue: -60, duration: 1500, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ]).start(() => {
        setFloats(prev => prev.filter(f => f.id !== id));
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [incomePerSecond]);

  const upgradeCost = state.restaurantLevel * 500 * Math.pow(1.5, state.restaurantLevel - 1);
  const canClaimDaily = (() => {
    const now = Date.now();
    const lastDay = new Date(state.lastDailyRewardTime).getDate();
    const today = new Date(now).getDate();
    return lastDay !== today || state.lastDailyRewardTime === 0;
  })();
  const activeEvent = state.activeEvent ? EVENTS.find(e => e.id === state.activeEvent) : null;
  const hasDouble = state.doubleEarningsUntil > Date.now();
  const prestigeData = PRESTIGE_LEVELS[state.prestigeLevel] || PRESTIGE_LEVELS[0];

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
        {/* Header Stats */}
        <View style={styles.headerRow}>
          <View style={styles.moneyContainer}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <MoneyDisplay amount={state.money} size={36} />
            </Animated.View>
            <IncomeBadge income={incomePerSecond} />
          </View>
          <View style={styles.badges}>
            {hasDouble && (
              <View style={styles.doubleBadge}>
                <Text style={styles.doubleBadgeText}>2x</Text>
              </View>
            )}
            {state.premiumPass && (
              <View style={styles.premiumBadge}>
                <Text style={styles.premiumBadgeText}>VIP</Text>
              </View>
            )}
          </View>
        </View>

        {/* Event Banner */}
        {activeEvent && (
          <Animated.View style={[styles.eventBanner, { opacity: eventFlashAnim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }]}>
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.eventGradient}>
              <Text style={styles.eventIcon}>{activeEvent.icon}</Text>
              <View style={styles.eventText}>
                <Text style={styles.eventName}>{activeEvent.name}</Text>
                <Text style={styles.eventDesc}>{activeEvent.description}</Text>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* Restaurant Card */}
        <Card style={styles.restaurantCard}>
          <View style={styles.restaurantHeader}>
            <Text style={styles.restaurantIcon}>{currentRestaurant.icon}</Text>
            <View style={styles.restaurantInfo}>
              <Text style={styles.restaurantName}>{currentRestaurant.name}</Text>
              <Text style={styles.cityName}>{currentCity.icon} {currentCity.name}</Text>
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>Lv.{state.restaurantLevel}</Text>
            </View>
          </View>

          <View style={styles.progressSection}>
            <Text style={styles.progressLabel}>
              {PROGRESSION_LEVELS[progressionLevel]}
            </Text>
            <ProgressBar
              progress={Math.min(state.lifetimeRevenue / [0, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000][progressionLevel + 1], 1)}
              color="#3B82F6"
              height={8}
            />
            <Text style={styles.progressSublabel}>
              Next: {PROGRESSION_LEVELS[Math.min(progressionLevel + 1, PROGRESSION_LEVELS.length - 1)]}
            </Text>
          </View>

          <ActionButton
            title="Upgrade Restaurant"
            subtitle={`Level ${state.restaurantLevel} → ${state.restaurantLevel + 1}`}
            onPress={upgradeRestaurantLevel}
            disabled={state.money < upgradeCost}
            color="#3B82F6"
            icon="⬆️"
            cost={upgradeCost}
          />
        </Card>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickBtn, canClaimDaily ? styles.quickBtnActive : {}]}
            onPress={claimDailyReward}
            disabled={!canClaimDaily}
            activeOpacity={0.7}
          >
            <Text style={styles.quickBtnIcon}>🎁</Text>
            <Text style={styles.quickBtnLabel}>Daily</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickBtn, hasDouble ? styles.quickBtnActive2 : {}]}
            onPress={watchAd}
            activeOpacity={0.7}
          >
            <Text style={styles.quickBtnIcon}>📺</Text>
            <Text style={styles.quickBtnLabel}>2x Earn</Text>
          </TouchableOpacity>

          <View style={[styles.quickBtn, styles.quickBtnInfo]}>
            <Text style={styles.quickBtnIcon}>👥</Text>
            <Text style={styles.quickBtnLabel}>{state.totalCustomersServed}</Text>
          </View>

          <View style={[styles.quickBtn, styles.quickBtnInfo]}>
            <Text style={styles.quickBtnIcon}>⭐</Text>
            <Text style={styles.quickBtnLabel}>P{state.prestigeLevel}</Text>
          </View>
        </View>

        {/* Restaurant Switcher */}
        <SectionHeader title="Your Restaurants" icon="🏪" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.restaurantScroll}>
          {RESTAURANT_TYPES.filter(r => state.restaurants.includes(r.id)).map(r => (
            <TouchableOpacity
              key={r.id}
              style={[styles.restaurantChip, state.currentRestaurant === r.id && styles.restaurantChipActive]}
              onPress={() => switchRestaurant(r.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.restaurantChipIcon}>{r.icon}</Text>
              <Text style={[styles.restaurantChipName, state.currentRestaurant === r.id && styles.restaurantChipNameActive]}>
                {r.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Prestige Info */}
        {state.prestigeLevel > 0 && (
          <Card style={styles.prestigeCard}>
            <View style={styles.prestigeRow}>
              <Text style={styles.prestigeIcon}>✨</Text>
              <Text style={styles.prestigeName}>{prestigeData.name}</Text>
              <Text style={styles.prestigeMult}>{prestigeData.multiplier}x multiplier</Text>
            </View>
          </Card>
        )}

        {/* Stats Row */}
        <Card style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatMoney(state.lifetimeRevenue)}</Text>
            <Text style={styles.statLabel}>Lifetime</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{state.cities.length}/{CITIES.length}</Text>
            <Text style={styles.statLabel}>Cities</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{state.restaurants.length}/{RESTAURANT_TYPES.length}</Text>
            <Text style={styles.statLabel}>Restaurants</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{state.achievements.length}</Text>
            <Text style={styles.statLabel}>Achieved</Text>
          </View>
        </Card>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Floating income texts */}
      {floats.map(f => (
        <Animated.Text
          key={f.id}
          style={[styles.floatingText, { left: f.x, top: f.y, opacity: f.opacity }]}
        >
          {f.text}
        </Animated.Text>
      ))}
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  moneyContainer: {
    gap: 6,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
  },
  doubleBadge: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  doubleBadgeText: {
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  premiumBadge: {
    backgroundColor: '#F59E0B',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  premiumBadgeText: {
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  eventBanner: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  eventGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  eventIcon: {
    fontSize: 28,
  },
  eventText: {
    flex: 1,
  },
  eventName: {
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  eventDesc: {
    fontFamily: 'Inter-Regular',
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 2,
  },
  restaurantCard: {
    marginBottom: 16,
  },
  restaurantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  restaurantIcon: {
    fontSize: 40,
  },
  restaurantInfo: {
    flex: 1,
  },
  restaurantName: {
    fontFamily: 'Inter-Bold',
    color: '#F1F5F9',
    fontSize: 20,
    fontWeight: '700',
  },
  cityName: {
    fontFamily: 'Inter-Regular',
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 2,
  },
  levelBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  levelText: {
    fontFamily: 'Inter-Bold',
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '700',
  },
  progressSection: {
    marginBottom: 16,
  },
  progressLabel: {
    fontFamily: 'Inter-Bold',
    color: '#94A3B8',
    fontSize: 13,
    marginBottom: 6,
    fontWeight: '600',
  },
  progressSublabel: {
    fontFamily: 'Inter-Regular',
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  quickBtn: {
    flex: 1,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  quickBtnActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: '#F59E0B',
  },
  quickBtnActive2: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#10B981',
  },
  quickBtnInfo: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
  },
  quickBtnIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  quickBtnLabel: {
    fontFamily: 'Inter-Bold',
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  restaurantScroll: {
    marginBottom: 16,
  },
  restaurantChip: {
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    minWidth: 100,
  },
  restaurantChipActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: '#3B82F6',
  },
  restaurantChipIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  restaurantChipName: {
    fontFamily: 'Inter-Regular',
    color: '#94A3B8',
    fontSize: 11,
  },
  restaurantChipNameActive: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  prestigeCard: {
    marginBottom: 16,
  },
  prestigeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  prestigeIcon: {
    fontSize: 20,
  },
  prestigeName: {
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  prestigeMult: {
    fontFamily: 'Inter-Bold',
    color: '#10B981',
    fontSize: 14,
    fontWeight: '700',
  },
  statsCard: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingVertical: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: 'Inter-Bold',
    color: '#F1F5F9',
    fontSize: 14,
    fontWeight: '700',
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    color: '#64748B',
    fontSize: 10,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  floatingText: {
    position: 'absolute',
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontSize: 16,
    fontWeight: '700',
    pointerEvents: 'none',
    zIndex: 100,
  },
});
