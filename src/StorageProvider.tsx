import { useEffect, useReducer } from "react";
import { StorageReducer } from "./StorageReducer";
import { StorageContext } from "./StorageContext";
import { GameList, LocalStorage } from "./types";
import { getDaysInYear } from "date-fns";

import { getToday, getTodayDateString } from "./utils";

const getDefaultGameState = () => ({
  validForSongs: 0,
  calendar: {} as Record<string, number[]>,
  daily: {
    day: "",
    guesses: [],
    streak: 0,
    highestStreak: 0,
  },
  endless: {
    songId: null,
    guesses: [],
    streak: 0,
    highestStreak: 0,
  },
});

const initialState: LocalStorage = {
  gameData: {
    genshinImpact: getDefaultGameState(),
    honkaiStarRail: getDefaultGameState(),
    zenlessZoneZero: getDefaultGameState(),
  },
  config: {
    volume: 50,
    howToPlaySeen: false,
    lastChangelogSeen: "",
  },
};

function updateDailies(state: LocalStorage) {
  const today = getTodayDateString();
  Object.values(state.gameData).forEach((data) => {
    if (data.daily.day !== today) {
      data.daily.day = today;
      data.daily.guesses = [];
    }
  });
}

const storageKey = "hoyo-mixle";

export default function StorageProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(StorageReducer, initialState, () => {
    const saved = localStorage.getItem(storageKey);
    const playerData: LocalStorage = saved ? JSON.parse(saved) : initialState;

    const currentYear = getToday().getUTCFullYear();
    for (const game of GameList) {
      const gameData = playerData.gameData[game];
      const daysInYear = getDaysInYear(getToday());
      gameData.calendar[currentYear] ??= Array(daysInYear).fill(0);

      for (const yearStr in gameData.calendar) {
        const year = Number(yearStr);
        const daysInYear = getDaysInYear(new Date(year, 0, 1));
        gameData.calendar[yearStr] = gameData.calendar[yearStr].slice(
          0,
          daysInYear,
        );
      }
    }

    // Check for the new day
    updateDailies(playerData);

    return playerData;
  });

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }, [state]);

  return (
    <StorageContext.Provider value={{ state, dispatch }}>
      {children}
    </StorageContext.Provider>
  );
}
