import { useState, useEffect, useCallback, useRef } from 'react';
import {
  GameState,
  getInitialGameState,
  calculateIncomePerSecond,
  calculateOfflineEarnings,
  ACHIEVEMENTS,
  PRESTIGE_LEVELS,
  STAFF,
  UPGRADES,
  RESTAURANT_TYPES,
  CITIES,
  EVENTS,
  getProgressionLevel,
} from '@/constants/gameData';

const SAVE_KEY = 'restaurant_empire_save';

function loadState(): GameState {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as GameState;
      const now = Date.now();
      const offlineEarnings = calculateOfflineEarnings(parsed, now);
      if (offlineEarnings > 0) {
        parsed.money += offlineEarnings;
        parsed.totalRevenue += offlineEarnings;
        parsed.lifetimeRevenue += offlineEarnings;
      }
      parsed.lastSaveTime = now;
      if (parsed.activeEvent && parsed.eventEndTime < now) {
        parsed.activeEvent = null;
        parsed.eventEndTime = 0;
      }
      if (parsed.doubleEarningsUntil < now) {
        parsed.doubleEarningsUntil = 0;
      }
      return parsed;
    }
  } catch {
    // ignore
  }
  return getInitialGameState();
}

function saveState(state: GameState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, lastSaveTime: Date.now() }));
  } catch {
    // ignore
  }
}

export function useGameState() {
  const [state, setState] = useState<GameState>(loadState);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Auto save every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      saveState(stateRef.current);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Save on unmount
  useEffect(() => {
    const handleUnload = () => saveState(stateRef.current);
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  // Idle income tick
  useEffect(() => {
    const interval = setInterval(() => {
      const income = calculateIncomePerSecond(stateRef.current);
      if (income > 0) {
        setState(prev => {
          const newMoney = prev.money + income;
          const newTotal = prev.totalRevenue + income;
          const newLifetime = prev.lifetimeRevenue + income;
          const customersDelta = Math.floor(income * 0.1) + 1;
          return {
            ...prev,
            money: newMoney,
            totalRevenue: newTotal,
            lifetimeRevenue: newLifetime,
            totalCustomersServed: prev.totalCustomersServed + customersDelta,
          };
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Check achievements
  useEffect(() => {
    const newAchievements: string[] = [];
    ACHIEVEMENTS.forEach(a => {
      if (!state.achievements.includes(a.id) && a.condition(state)) {
        newAchievements.push(a.id);
      }
    });
    if (newAchievements.length > 0) {
      setState(prev => ({
        ...prev,
        achievements: [...prev.achievements, ...newAchievements],
        money: newAchievements.reduce((acc, id) => {
          const ach = ACHIEVEMENTS.find(a => a.id === id);
          return acc + (ach?.reward || 0);
        }, prev.money),
      }));
    }
  }, [state.totalRevenue, state.cities.length, state.restaurants.length, state.prestigeLevel, state.vipCustomers]);

  // Random events
  useEffect(() => {
    if (state.activeEvent) return;
    const interval = setInterval(() => {
      if (Math.random() < 0.03 && state.totalRevenue > 100) {
        const event = EVENTS[Math.floor(Math.random() * EVENTS.length)];
        setState(prev => ({
          ...prev,
          activeEvent: event.id,
          eventEndTime: Date.now() + event.duration,
        }));
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [state.activeEvent]);

  // Event cleanup
  useEffect(() => {
    if (!state.activeEvent) return;
    const timeout = setTimeout(() => {
      setState(prev => ({ ...prev, activeEvent: null, eventEndTime: 0 }));
    }, state.eventEndTime - Date.now());
    return () => clearTimeout(timeout);
  }, [state.activeEvent, state.eventEndTime]);

  // VIP customer chance
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < 0.02 && state.totalRevenue > 500) {
        setState(prev => ({
          ...prev,
          vipCustomers: prev.vipCustomers + 1,
          money: prev.money + calculateIncomePerSecond(prev) * 10,
          totalRevenue: prev.totalRevenue + calculateIncomePerSecond(prev) * 10,
          lifetimeRevenue: prev.lifetimeRevenue + calculateIncomePerSecond(prev) * 10,
        }));
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [state.totalRevenue]);

  const buyRestaurant = useCallback((id: string) => {
    const restaurant = RESTAURANT_TYPES.find(r => r.id === id);
    if (!restaurant) return false;
    return setState(prev => {
      if (prev.money < restaurant.cost || prev.restaurants.includes(id)) return prev;
      return {
        ...prev,
        money: prev.money - restaurant.cost,
        restaurants: [...prev.restaurants, id],
      };
    }), true;
  }, []);

  const switchRestaurant = useCallback((id: string) => {
    setState(prev => {
      if (!prev.restaurants.includes(id)) return prev;
      return { ...prev, currentRestaurant: id };
    });
  }, []);

  const upgradeRestaurantLevel = useCallback(() => {
    setState(prev => {
      const cost = prev.restaurantLevel * 500 * Math.pow(1.5, prev.restaurantLevel - 1);
      if (prev.money < cost) return prev;
      return { ...prev, money: prev.money - cost, restaurantLevel: prev.restaurantLevel + 1 };
    });
  }, []);

  const hireStaff = useCallback((id: string) => {
    const staffDef = STAFF.find(s => s.id === id);
    if (!staffDef) return;
    setState(prev => {
      const count = prev.staff[id] || 0;
      if (count >= staffDef.maxCount) return prev;
      const cost = staffDef.cost * Math.pow(staffDef.costMultiplier, count);
      if (prev.money < cost) return prev;
      return {
        ...prev,
        money: prev.money - cost,
        staff: { ...prev.staff, [id]: count + 1 },
      };
    });
  }, []);

  const buyUpgrade = useCallback((id: string) => {
    const upgradeDef = UPGRADES.find(u => u.id === id);
    if (!upgradeDef) return;
    setState(prev => {
      const level = prev.upgrades[id] || 0;
      if (level >= upgradeDef.maxLevel) return prev;
      const cost = upgradeDef.baseCost * Math.pow(upgradeDef.costMultiplier, level);
      if (prev.money < cost) return prev;
      return {
        ...prev,
        money: prev.money - cost,
        upgrades: { ...prev.upgrades, [id]: level + 1 },
      };
    });
  }, []);

  const expandToCity = useCallback((id: string) => {
    const city = CITIES.find(c => c.id === id);
    if (!city) return;
    setState(prev => {
      if (prev.money < city.cost || prev.cities.includes(id)) return prev;
      return {
        ...prev,
        money: prev.money - city.cost,
        cities: [...prev.cities, id],
      };
    });
  }, []);

  const switchCity = useCallback((id: string) => {
    setState(prev => {
      if (!prev.cities.includes(id)) return prev;
      return { ...prev, currentCity: id };
    });
  }, []);

  const prestige = useCallback(() => {
    setState(prev => {
      const currentLevelData = PRESTIGE_LEVELS[prev.prestigeLevel] || PRESTIGE_LEVELS[0];
      const nextLevel = PRESTIGE_LEVELS[prev.prestigeLevel + 1];
      if (!nextLevel || prev.lifetimeRevenue < nextLevel.requiredRevenue) return prev;
      return {
        ...getInitialGameState(),
        prestigeLevel: prev.prestigeLevel + 1,
        prestigePoints: prev.prestigePoints + prev.prestigeLevel + 1,
        lifetimeRevenue: prev.lifetimeRevenue,
      };
    });
  }, []);

  const claimDailyReward = useCallback(() => {
    setState(prev => {
      const now = Date.now();
      const lastDay = new Date(prev.lastDailyRewardTime).getDate();
      const today = new Date(now).getDate();
      if (lastDay === today && prev.lastDailyRewardTime > 0) return prev;
      const day = (prev.dailyRewardDay % 7);
      const reward = [100, 250, 500, 1000, 2500, 5000, 10000][day];
      return {
        ...prev,
        money: prev.money + reward,
        totalRevenue: prev.totalRevenue + reward,
        lifetimeRevenue: prev.lifetimeRevenue + reward,
        dailyRewardDay: prev.dailyRewardDay + 1,
        lastDailyRewardTime: now,
      };
    });
  }, []);

  const watchAd = useCallback(() => {
    setState(prev => ({
      ...prev,
      doubleEarningsUntil: Date.now() + 120000,
      adsWatched: prev.adsWatched + 1,
    }));
  }, []);

  const resetGame = useCallback(() => {
    setState(getInitialGameState());
    localStorage.removeItem(SAVE_KEY);
  }, []);

  const incomePerSecond = calculateIncomePerSecond(state);
  const progressionLevel = getProgressionLevel(state.lifetimeRevenue);
  const currentCity = CITIES.find(c => c.id === state.currentCity)!;
  const currentRestaurant = RESTAURANT_TYPES.find(r => r.id === state.currentRestaurant)!;

  return {
    state,
    incomePerSecond,
    progressionLevel,
    currentCity,
    currentRestaurant,
    buyRestaurant,
    switchRestaurant,
    upgradeRestaurantLevel,
    hireStaff,
    buyUpgrade,
    expandToCity,
    switchCity,
    prestige,
    claimDailyReward,
    watchAd,
    resetGame,
  };
}
