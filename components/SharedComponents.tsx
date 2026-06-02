import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function MoneyDisplay({ amount, size = 28 }: { amount: number; size?: number }) {
  const formatted = formatMoneyShort(amount);
  return (
    <Text style={[styles.moneyText, { fontSize: size }]}>{formatted}</Text>
  );
}

export function IncomeBadge({ income }: { income: number }) {
  return (
    <View style={styles.incomeBadge}>
      <Text style={styles.incomeText}>{formatMoneyShort(income)}/s</Text>
    </View>
  );
}

export function ProgressBar({ progress, color = '#10B981', height = 6 }: { progress: number; color?: string; height?: number }) {
  return (
    <View style={[styles.progressTrack, { height }]}>
      <View style={[styles.progressFill, { width: `${Math.min(progress * 100, 100)}%`, height, backgroundColor: color }]} />
    </View>
  );
}

export function ActionButton({
  title,
  subtitle,
  onPress,
  disabled,
  color = '#10B981',
  icon,
  cost,
}: {
  title: string;
  subtitle?: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
  icon?: string;
  cost?: number;
}) {
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.7}>
      <LinearGradient
        colors={disabled ? ['#374151', '#1F2937'] : [color, adjustColor(color, -30)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.actionButton, disabled && styles.actionButtonDisabled]}
      >
        <View style={styles.actionButtonContent}>
          {icon && <Text style={styles.actionIcon}>{icon}</Text>}
          <View style={styles.actionTextContainer}>
            <Text style={[styles.actionTitle, disabled && styles.actionTitleDisabled]}>{title}</Text>
            {subtitle && <Text style={styles.actionSubtitle}>{subtitle}</Text>}
          </View>
          {cost !== undefined && (
            <Text style={[styles.actionCost, disabled && styles.actionCostDisabled]}>
              {formatMoneyShort(cost)}
            </Text>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
}

export function SectionHeader({ title, icon }: { title: string; icon?: string }) {
  return (
    <View style={styles.sectionHeader}>
      {icon && <Text style={styles.sectionIcon}>{icon}</Text>}
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

export function FloatingText({ text, x, y, opacity }: { text: string; x: number; y: Animated.Value; opacity: Animated.Value }) {
  return (
    <Animated.Text style={[styles.floatingText, { left: x, top: y, opacity }]}>
      {text}
    </Animated.Text>
  );
}

function formatMoneyShort(amount: number): string {
  if (amount < 1000) return '$' + Math.floor(amount).toString();
  if (amount < 1000000) return '$' + (amount / 1000).toFixed(1) + 'K';
  if (amount < 1000000000) return '$' + (amount / 1000000).toFixed(2) + 'M';
  if (amount < 1000000000000) return '$' + (amount / 1000000000).toFixed(2) + 'B';
  return '$' + (amount / 1000000000000).toFixed(2) + 'T';
}

function adjustColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
  return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
}

const styles = StyleSheet.create({
  moneyText: {
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontWeight: '700',
  },
  incomeBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  incomeText: {
    fontFamily: 'Inter-Bold',
    color: '#10B981',
    fontSize: 13,
    fontWeight: '700',
  },
  progressTrack: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: 3,
  },
  actionButton: {
    borderRadius: 12,
    padding: 14,
    marginVertical: 4,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionIcon: {
    fontSize: 22,
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  actionTitleDisabled: {
    color: '#9CA3AF',
  },
  actionSubtitle: {
    fontFamily: 'Inter-Regular',
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginTop: 2,
  },
  actionCost: {
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontSize: 14,
    fontWeight: '700',
  },
  actionCostDisabled: {
    color: '#6B7280',
  },
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    marginTop: 8,
  },
  sectionIcon: {
    fontSize: 20,
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    color: '#E2E8F0',
    fontSize: 18,
    fontWeight: '700',
  },
  floatingText: {
    position: 'absolute',
    fontFamily: 'Inter-Bold',
    color: '#FCD34D',
    fontSize: 16,
    fontWeight: '700',
    pointerEvents: 'none',
  },
});
