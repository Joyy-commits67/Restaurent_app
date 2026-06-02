import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from '@/components/GameProvider';
import { MoneyDisplay, IncomeBadge, Card, SectionHeader, ActionButton, ProgressBar } from '@/components/SharedComponents';
import { STAFF, formatMoney } from '@/constants/gameData';

export default function StaffScreen() {
  const { state, incomePerSecond, hireStaff } = useGame();

  const totalStaffCount = Object.values(state.staff).reduce((a, b) => a + b, 0);
  const totalStaffCapacity = STAFF.reduce((a, s) => a + s.maxCount, 0);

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

        {/* Staff Overview */}
        <Card style={styles.overviewCard}>
          <View style={styles.overviewRow}>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewValue}>{totalStaffCount}</Text>
              <Text style={styles.overviewLabel}>Hired</Text>
            </View>
            <View style={styles.overviewDivider} />
            <View style={styles.overviewItem}>
              <Text style={styles.overviewValue}>{totalStaffCapacity}</Text>
              <Text style={styles.overviewLabel}>Max</Text>
            </View>
            <View style={styles.overviewDivider} />
            <View style={styles.overviewItem}>
              <Text style={styles.overviewValueGreen}>
                x{STAFF.reduce((mult, s) => mult * Math.pow(s.incomeMultiplier, state.staff[s.id] || 0), 1).toFixed(1)}
              </Text>
              <Text style={styles.overviewLabel}>Bonus</Text>
            </View>
          </View>
          <ProgressBar
            progress={totalStaffCount / totalStaffCapacity}
            color="#10B981"
            height={6}
          />
        </Card>

        {/* Staff List */}
        <SectionHeader title="Your Team" icon="👥" />
        {STAFF.map(staff => {
          const count = state.staff[staff.id] || 0;
          const cost = staff.cost * Math.pow(staff.costMultiplier, count);
          const maxed = count >= staff.maxCount;
          return (
            <Card key={staff.id} style={styles.staffCard}>
              <View style={styles.staffHeader}>
                <Text style={styles.staffIcon}>{staff.icon}</Text>
                <View style={styles.staffInfo}>
                  <Text style={styles.staffName}>{staff.name}</Text>
                  <Text style={styles.staffBonus}>
                    {staff.incomeMultiplier}x income per hire
                  </Text>
                </View>
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>
                    {count}/{staff.maxCount}
                  </Text>
                </View>
              </View>
              <ProgressBar
                progress={count / staff.maxCount}
                color={maxed ? '#F59E0B' : '#10B981'}
                height={4}
              />
              {!maxed && (
                <ActionButton
                  title="Hire"
                  subtitle={count > 0 ? `Currently: ${count} hired` : 'First hire!'}
                  onPress={() => hireStaff(staff.id)}
                  disabled={state.money < cost}
                  color="#10B981"
                  icon="➕"
                  cost={cost}
                />
              )}
              {maxed && (
                <View style={styles.maxedBadge}>
                  <Text style={styles.maxedText}>MAX LEVEL</Text>
                </View>
              )}
            </Card>
          );
        })}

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
  overviewCard: {
    marginBottom: 16,
  },
  overviewRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  overviewItem: {
    flex: 1,
    alignItems: 'center',
  },
  overviewValue: {
    fontFamily: 'Inter-Bold',
    color: '#F1F5F9',
    fontSize: 22,
    fontWeight: '700',
  },
  overviewValueGreen: {
    fontFamily: 'Inter-Bold',
    color: '#10B981',
    fontSize: 22,
    fontWeight: '700',
  },
  overviewLabel: {
    fontFamily: 'Inter-Regular',
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  overviewDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  staffCard: {
    marginBottom: 12,
  },
  staffHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  staffIcon: {
    fontSize: 32,
  },
  staffInfo: {
    flex: 1,
  },
  staffName: {
    fontFamily: 'Inter-Bold',
    color: '#F1F5F9',
    fontSize: 17,
    fontWeight: '700',
  },
  staffBonus: {
    fontFamily: 'Inter-Regular',
    color: '#10B981',
    fontSize: 12,
    marginTop: 2,
  },
  countBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  countText: {
    fontFamily: 'Inter-Bold',
    color: '#10B981',
    fontSize: 13,
    fontWeight: '700',
  },
  maxedBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  maxedText: {
    fontFamily: 'Inter-Bold',
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '700',
  },
});
