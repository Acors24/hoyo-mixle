import random, { Random } from "random";
import { Album, DBResult, Game, ServerStatus, Song } from "./types";
import { getDayOfYear } from "date-fns";
import { fetchDailySongs } from "./api";
import { useEffect, useState } from "react";
import genshinImpactAlbums from "./assets/albums/genshin-impact.json";
import honkaiStarRailAlbums from "./assets/albums/honkai-star-rail.json";
import zenlessZoneZeroAlbums from "./assets/albums/zenless-zone-zero.json";

const baseDate = new Date(2025, 0, 2);
const today = new Date();

function getToday(): Date {
  return today;
}

function getTodayDateString(): string {
  return getToday().toISOString().split("T")[0];
}

function getDifferenceInFullDays(date1: Date, date2: Date): number {
  const utc1 = Date.UTC(
    date1.getUTCFullYear(),
    date1.getUTCMonth(),
    date1.getUTCDate(),
  );
  const utc2 = Date.UTC(
    date2.getUTCFullYear(),
    date2.getUTCMonth(),
    date2.getUTCDate(),
  );
  return (utc2 - utc1) / (1000 * 60 * 60 * 24);
}

function getRng(): Random {
  const rng = new Random(0);
  const days = getDifferenceInFullDays(baseDate, getToday());
  for (let i = 0; i < days; i++) {
    rng.int();
  }
  return rng;
}

function getSongById(albums: Album[], id?: number): Song | undefined {
  if (id === undefined) {
    return;
  }

  return albums.flatMap((album) => album.songs).find((song) => song.id === id);
}

function getAprilFoolsSongId(albums: Album[]): number | undefined {
  if (albums[0].title === "The Wind and The Star Traveler") {
    return 1150;
  } else if (albums[0].title === "Out of Control") {
    return 301;
  } else if (albums[0].title === "Loading...") {
    return 16;
  }
}

function getAprilFoolsSong(albums: Album[]): Song | undefined {
  const id = getAprilFoolsSongId(albums);
  if (id !== undefined) {
    return getSongById(albums, id);
  }
}

function getLBirthdaySongId(albums: Album[]): number | undefined {
  if (albums[0].title === "The Wind and The Star Traveler") {
    return 319;
  } else if (albums[0].title === "Out of Control") {
    return 258;
  } else if (albums[0].title === "Loading...") {
    return 233;
  }
}

function getLBirthdaySong(albums: Album[]): Song | undefined {
  const id = getLBirthdaySongId(albums);
  if (id !== undefined) {
    return getSongById(albums, id);
  }
}

const dailySongsPromise = fetchDailySongs();

function useServerStatus(): ServerStatus {
  const [status, setStatus] = useState<ServerStatus>("unknown");

  useEffect(() => {
    dailySongsPromise
      .then((value) => {
        if (value === null) {
          setStatus("offline");
        } else {
          setStatus("online");
        }
      })
      .catch(() => setStatus("offline"));
  }, []);

  return status;
}

async function getTodaysSong(albums: Album[], game: Game): Promise<Song> {
  const dailySongs = await dailySongsPromise;
  if (dailySongs !== null) {
    const songId = dailySongs[game];
    const song = getSongById(albums, songId);
    if (song) {
      return song;
    } else {
      console.warn(`API returned invalid song ID ${songId} for ${game})`);
    }
  }

  console.warn("API error; falling back to pseudo-random daily song.");

  if (getToday().getUTCMonth() === 3 && getToday().getUTCDate() === 1) {
    const song = getAprilFoolsSong(albums);
    if (song) {
      return song;
    }
  } else if (getToday().getUTCMonth() === 3 && getToday().getUTCDate() === 17) {
    const song = getLBirthdaySong(albums);
    if (song) {
      return song;
    }
  }

  return getRng().choice(albums.flatMap((album) => album.songs))!;
}

const fallbackThumbnails: Record<string, string> = {
  "4AMpTkEx6fI": "DSiCNyJC2q4",
};

function getYouTubeThumbnail(youtubeId: string): string {
  if (youtubeId in fallbackThumbnails) {
    youtubeId = fallbackThumbnails[youtubeId];
  }

  return `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
}

function getSilencePadding(duration: number): number {
  return Math.ceil(Math.min(20, Math.max(0, (duration - 30) / 3)));
}

function getMinimumInterval(duration: number): number {
  const padding = getSilencePadding(duration);
  return Math.ceil((duration - 2 * padding) / 6);
}

function getStarts(duration: number, endlessMode: boolean): number[] {
  const silencePadding = getSilencePadding(duration);
  const minimumInterval = getMinimumInterval(duration);
  const rng = endlessMode ? random : getRng();
  const uniform = rng.uniformInt(silencePadding, duration - 3 - silencePadding);
  const starts: number[] = [];
  while (starts.length < 3) {
    const start = uniform();
    if (starts.some((s) => Math.abs(s - start) < minimumInterval)) {
      continue;
    }
    starts.push(start);
  }
  return starts;
}

function getGameBaseWiki(game: Game): string {
  switch (game) {
    case "genshinImpact":
      return "https://genshin-impact.fandom.com/wiki/";
    case "honkaiStarRail":
      return "https://honkai-star-rail.fandom.com/wiki/";
    case "zenlessZoneZero":
      return "https://zenless-zone-zero.fandom.com/wiki/";
  }
}

function getSimplePlayerState(
  playerState: YT.PlayerState,
): "playing" | "idle" | "loading" {
  if (playerState === 1) {
    return "playing";
  }

  if (playerState === 0 || playerState === 5 || playerState === 2) {
    return "idle";
  }

  return "loading";
}

function contextToList(context: string): string[] {
  return context.split(" / ");
}

function updateCalendar(
  calendar: { [key: string]: number[] },
  won: boolean,
  guessAmount?: number,
) {
  const year = getToday().getUTCFullYear();
  const dayOfYear =
    getDayOfYear(
      new Date(year, getToday().getUTCMonth(), getToday().getUTCDate()),
    ) - 1;

  if (calendar[year] === undefined) {
    calendar[year] = Array(366).fill(0);
  }

  if (guessAmount !== undefined) {
    calendar[year][dayOfYear] = guessAmount;
  }

  if (won) {
    calendar[year][dayOfYear] |= 0b1000;
  }

  return calendar;
}

const albumSets: { [k in Game]: Album[] } = {
  genshinImpact: genshinImpactAlbums,
  honkaiStarRail: honkaiStarRailAlbums,
  zenlessZoneZero: zenlessZoneZeroAlbums,
};

function idToSong(id: number, albums: Album[]) {
  for (const album of albums) {
    const song = album.songs.find((song) => song.id === id);
    if (song) {
      return { ...song, album: album.title };
    }
  }
}

function getSongFromHistory(game: Game, date: string, history: DBResult) {
  const dayData = history.find((row) => row.date === date);
  if (!dayData) {
    return null;
  }

  return idToSong(dayData[game], albumSets[game]) ?? null;
}

export {
  getToday,
  getTodayDateString,
  getTodaysSong,
  getYouTubeThumbnail,
  getStarts,
  getGameBaseWiki,
  getSimplePlayerState,
  contextToList,
  updateCalendar,
  useServerStatus,
  idToSong,
  getSongFromHistory
};
