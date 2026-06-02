export interface RestaurantType {
  id: string;
  name: string;
  icon: string;
  baseIncome: number;
  cost: number;
  unlockLevel: number;
}

export interface CityData {
  id: string;
  name: string;
  icon: string;
  multiplier: number;
  cost: number;
  unlockRevenue: number;
}

export interface StaffType {
  id: string;
  name: string;
  icon: string;
  incomeMultiplier: number;
  cost: number;
  costMultiplier: number;
  maxCount: number;
}

export interface UpgradeType {
  id: string;
  name: string;
  icon: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  effectMultiplier: number;
  maxLevel: number;
  category: 'service' | 'food' | 'capacity' | 'decor' | 'kitchen' | 'marketing';
}

export interface AchievementData {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (state: GameState) => boolean;
  reward: number;
}

export interface PrestigeLevel {
  level: number;
  name: string;
  multiplier: number;
  requiredRevenue: number;
}

export interface GameState {
  money: number;
  totalRevenue: number;
  lifetimeRevenue: number;
  currentRestaurant: string;
  restaurantLevel: number;
  restaurants: RestaurantType['id'][];
  currentCity: string;
  cities: CityData['id'][];
  staff: Record<string, number>;
  upgrades: Record<string, number>;
  achievements: string[];
  prestigeLevel: number;
  prestigePoints: number;
  lastSaveTime: number;
  dailyRewardDay: number;
  lastDailyRewardTime: number;
  vipCustomers: number;
  activeEvent: string | null;
  eventEndTime: number;
  adsWatched: number;
  premiumPass: boolean;
  doubleEarningsUntil: number;
  totalCustomersServed: number;
}

export const RESTAURANT_TYPES: RestaurantType[] = [
  { id: 'burger', name: 'Burger House', icon: '🍔', baseIncome: 1, cost: 0, unlockLevel: 1 },
  { id: 'pizza', name: 'Pizza Place', icon: '🍕', baseIncome: 2.5, cost: 500, unlockLevel: 2 },
  { id: 'sushi', name: 'Sushi Bar', icon: '🍣', baseIncome: 6, cost: 3000, unlockLevel: 3 },
  { id: 'steakhouse', name: 'Steakhouse', icon: '🥩', baseIncome: 15, cost: 15000, unlockLevel: 4 },
  { id: 'seafood', name: 'Seafood Restaurant', icon: '🦞', baseIncome: 40, cost: 80000, unlockLevel: 5 },
  { id: 'dessert', name: 'Dessert Cafe', icon: '🧁', baseIncome: 100, cost: 400000, unlockLevel: 6 },
  { id: 'luxury', name: 'Luxury Dining', icon: '🍽️', baseIncome: 300, cost: 2000000, unlockLevel: 7 },
];

export const PROGRESSION_LEVELS = [
  'Food Truck',
  'Small Cafe',
  'Family Restaurant',
  'Fast Food Chain',
  'Fine Dining Restaurant',
  'Luxury Resort Restaurant',
  'International Franchise',
  'Global Food Empire',
];

export const CITIES: CityData[] = [
  { id: 'newyork', name: 'New York', icon: '🗽', multiplier: 1, cost: 0, unlockRevenue: 0 },
  { id: 'london', name: 'London', icon: '🎡', multiplier: 1.5, cost: 10000, unlockRevenue: 5000 },
  { id: 'paris', name: 'Paris', icon: '🗼', multiplier: 2, cost: 50000, unlockRevenue: 25000 },
  { id: 'tokyo', name: 'Tokyo', icon: '⛩️', multiplier: 3, cost: 200000, unlockRevenue: 100000 },
  { id: 'dubai', name: 'Dubai', icon: '🏙️', multiplier: 5, cost: 1000000, unlockRevenue: 500000 },
  { id: 'singapore', name: 'Singapore', icon: '🦁', multiplier: 8, cost: 5000000, unlockRevenue: 2500000 },
  { id: 'sydney', name: 'Sydney', icon: '🦘', multiplier: 12, cost: 25000000, unlockRevenue: 12500000 },
];

export const STAFF: StaffType[] = [
  { id: 'waiter', name: 'Waiter', icon: '🤵', incomeMultiplier: 1.1, cost: 50, costMultiplier: 1.5, maxCount: 10 },
  { id: 'cashier', name: 'Cashier', icon: '💰', incomeMultiplier: 1.15, cost: 150, costMultiplier: 1.6, maxCount: 8 },
  { id: 'cook', name: 'Cook', icon: '👨‍🍳', incomeMultiplier: 1.25, cost: 500, costMultiplier: 1.7, maxCount: 6 },
  { id: 'chef', name: 'Chef', icon: '👨‍🍳', incomeMultiplier: 1.5, cost: 2000, costMultiplier: 1.8, maxCount: 4 },
  { id: 'manager', name: 'Manager', icon: '👔', incomeMultiplier: 2, cost: 10000, costMultiplier: 2, maxCount: 3 },
  { id: 'director', name: 'Regional Director', icon: '🕴️', incomeMultiplier: 3, cost: 100000, costMultiplier: 2.5, maxCount: 2 },
];

export const UPGRADES: UpgradeType[] = [
  { id: 'speed', name: 'Faster Service', icon: '⚡', description: 'Serve customers faster', baseCost: 100, costMultiplier: 1.8, effectMultiplier: 1.15, maxLevel: 50, category: 'service' },
  { id: 'recipes', name: 'Better Recipes', icon: '📖', description: 'Improve food quality', baseCost: 250, costMultiplier: 1.9, effectMultiplier: 1.2, maxLevel: 40, category: 'food' },
  { id: 'tables', name: 'More Tables', icon: '🪑', description: 'Seat more customers', baseCost: 200, costMultiplier: 1.7, effectMultiplier: 1.12, maxLevel: 50, category: 'capacity' },
  { id: 'decor', name: 'Premium Decor', icon: '✨', description: 'Attract wealthier customers', baseCost: 500, costMultiplier: 2, effectMultiplier: 1.25, maxLevel: 30, category: 'decor' },
  { id: 'kitchen', name: 'Kitchen Equipment', icon: '🔧', description: 'Cook faster and better', baseCost: 1000, costMultiplier: 2.1, effectMultiplier: 1.3, maxLevel: 25, category: 'kitchen' },
  { id: 'marketing', name: 'Marketing Campaigns', icon: '📢', description: 'Bring in more customers', baseCost: 2500, costMultiplier: 2.2, effectMultiplier: 1.35, maxLevel: 20, category: 'marketing' },
];

export const PRESTIGE_LEVELS: PrestigeLevel[] = [
  { level: 0, name: 'Novice', multiplier: 1, requiredRevenue: 0 },
  { level: 1, name: 'Apprentice', multiplier: 2, requiredRevenue: 100000 },
  { level: 2, name: 'Professional', multiplier: 5, requiredRevenue: 1000000 },
  { level: 3, name: 'Expert', multiplier: 10, requiredRevenue: 10000000 },
  { level: 4, name: 'Master', multiplier: 25, requiredRevenue: 100000000 },
  { level: 5, name: 'Legend', multiplier: 50, requiredRevenue: 1000000000 },
  { level: 6, name: 'Mythic', multiplier: 100, requiredRevenue: 10000000000 },
];

export const EVENTS = [
  { id: 'rush', name: 'Lunch Rush!', icon: '🏃', multiplier: 2, duration: 30000, description: 'Double earnings for 30 seconds!' },
  { id: 'vip', name: 'VIP Visit', icon: '🌟', multiplier: 3, duration: 20000, description: 'Triple earnings from VIP customers!' },
  { id: 'critic', name: 'Food Critic', icon: '📝', multiplier: 5, duration: 15000, description: '5x earnings while critic is here!' },
  { id: 'festival', name: 'Food Festival', icon: '🎪', multiplier: 4, duration: 60000, description: '4x earnings during the festival!' },
  { id: 'holiday', name: 'Holiday Season', icon: '🎄', multiplier: 2.5, duration: 45000, description: '2.5x earnings this holiday!' },
];

export function formatMoney(amount: number): string {
  if (amount < 1000) return '$' + Math.floor(amount).toString();
  if (amount < 1000000) return '$' + (amount / 1000).toFixed(1) + 'K';
  if (amount < 1000000000) return '$' + (amount / 1000000).toFixed(2) + 'M';
  if (amount < 1000000000000) return '$' + (amount / 1000000000).toFixed(2) + 'B';
  return '$' + (amount / 1000000000000).toFixed(2) + 'T';
}

export function calculateIncomePerSecond(state: GameState): number {
  const restaurant = RESTAURANT_TYPES.find(r => r.id === state.currentRestaurant);
  if (!restaurant) return 0;

  const city = CITIES.find(c => c.id === state.currentCity);
  const cityMult = city?.multiplier || 1;

  const staffMult = STAFF.reduce((mult, s) => {
    const count = state.staff[s.id] || 0;
    return mult * Math.pow(s.incomeMultiplier, count);
  }, 1);

  const upgradeMult = UPGRADES.reduce((mult, u) => {
    const level = state.upgrades[u.id] || 0;
    return mult * Math.pow(u.effectMultiplier, level);
  }, 1);

  const prestigeData = PRESTIGE_LEVELS[state.prestigeLevel] || PRESTIGE_LEVELS[0];
  const prestigeMult = prestigeData.multiplier;

  const levelMult = 1 + (state.restaurantLevel - 1) * 0.25;

  let income = restaurant.baseIncome * cityMult * staffMult * upgradeMult * prestigeMult * levelMult;

  const now = Date.now();
  if (state.doubleEarningsUntil > now) income *= 2;
  if (state.activeEvent) {
    const event = EVENTS.find(e => e.id === state.activeEvent);
    if (event && state.eventEndTime > now) income *= event.multiplier;
  }

  return income;
}

export function getProgressionLevel(totalRevenue: number): number {
  const thresholds = [0, 1000, 10000, 100000, 1000000, 10000000, 100000000, 1000000000];
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (totalRevenue >= thresholds[i]) return i;
  }
  return 0;
}

export function getInitialGameState(): GameState {
  return {
    money: 50,
    totalRevenue: 0,
    lifetimeRevenue: 0,
    currentRestaurant: 'burger',
    restaurantLevel: 1,
    restaurants: ['burger'],
    currentCity: 'newyork',
    cities: ['newyork'],
    staff: {},
    upgrades: {},
    achievements: [],
    prestigeLevel: 0,
    prestigePoints: 0,
    lastSaveTime: Date.now(),
    dailyRewardDay: 0,
    lastDailyRewardTime: 0,
    vipCustomers: 0,
    activeEvent: null,
    eventEndTime: 0,
    adsWatched: 0,
    premiumPass: false,
    doubleEarningsUntil: 0,
    totalCustomersServed: 0,
  };
}

export function calculateOfflineEarnings(state: GameState, now: number): number {
  const elapsed = (now - state.lastSaveTime) / 1000;
  const maxOfflineHours = 8;
  const maxSeconds = maxOfflineHours * 3600;
  const effectiveSeconds = Math.min(elapsed, maxSeconds);
  const income = calculateIncomePerSecond(state);
  const offlineEfficiency = 0.5;
  return income * effectiveSeconds * offlineEfficiency;
}

export const DAILY_REWARDS = [
  100, 250, 500, 1000, 2500, 5000, 10000,
];

export const ACHIEVEMENTS: AchievementData[] = [
  { id: 'first_dollar', name: 'First Dollar', description: 'Earn your first dollar', icon: '💵', condition: s => s.lifetimeRevenue >= 1, reward: 10 },
  { id: 'hundred_club', name: 'Hundred Club', description: 'Earn $100 total', icon: '💯', condition: s => s.lifetimeRevenue >= 100, reward: 50 },
  { id: 'thousandaire', name: 'Thousandaire', description: 'Earn $1,000 total', icon: '💰', condition: s => s.lifetimeRevenue >= 1000, reward: 200 },
  { id: 'millionaire', name: 'Millionaire', description: 'Earn $1,000,000 total', icon: '🤑', condition: s => s.lifetimeRevenue >= 1000000, reward: 5000 },
  { id: 'billionaire', name: 'Billionaire', description: 'Earn $1,000,000,000 total', icon: '👑', condition: s => s.lifetimeRevenue >= 1000000000, reward: 100000 },
  { id: 'staff_of_five', name: 'Team Builder', description: 'Hire 5 staff members total', icon: '👥', condition: s => Object.values(s.staff).reduce((a, b) => a + b, 0) >= 5, reward: 500 },
  { id: 'globe_trotter', name: 'Globe Trotter', description: 'Expand to 3 cities', icon: '🌍', condition: s => s.cities.length >= 3, reward: 2000 },
  { id: 'food_empire', name: 'Food Empire', description: 'Own all restaurant types', icon: '🏆', condition: s => s.restaurants.length >= RESTAURANT_TYPES.length, reward: 50000 },
  { id: 'upgrade_master', name: 'Upgrade Master', description: 'Reach level 10 on any upgrade', icon: '⬆️', condition: s => Object.values(s.upgrades).some(v => v >= 10), reward: 1000 },
  { id: 'prestigious', name: 'Prestigious', description: 'Prestige for the first time', icon: '✨', condition: s => s.prestigeLevel >= 1, reward: 10000 },
  { id: 'vip_host', name: 'VIP Host', description: 'Serve 10 VIP customers', icon: '🌟', condition: s => s.vipCustomers >= 10, reward: 5000 },
  { id: 'world_domination', name: 'World Domination', description: 'Expand to all cities', icon: '🗺️', condition: s => s.cities.length >= CITIES.length, reward: 1000000 },
];
