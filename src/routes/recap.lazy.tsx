import * as React from "react";
import { createLazyFileRoute } from "@tanstack/react-router";
import { CgChevronDoubleDown, CgSpinner } from "react-icons/cg";
import { useStorage } from "../StorageContext";
import { Album, Game, Song } from "../types";
import { addDays, formatISO, getDaysInYear, isLeapYear } from "date-fns";
import genshinImpactIcon from "../assets/icons/genshin-impact.png";
import honkaiStarRailIcon from "../assets/icons/honkai-star-rail.png";
import zenlessZoneZeroIcon from "../assets/icons/zenless-zone-zero.png";
import genshinImpactAlbums from "../assets/albums/genshin-impact.json";
import honkaiStarRailAlbums from "../assets/albums/honkai-star-rail.json";
import zenlessZoneZeroAlbums from "../assets/albums/zenless-zone-zero.json";
import { useHistory } from "../api";
import { getSongFromHistory, getYouTubeThumbnail, idToSong } from "../utils";
import { FaCloudflare } from "react-icons/fa6";

export const Route = createLazyFileRoute("/recap")({
  component: RouteComponent,
});

type ScoreType = "win" | "skip" | "loss";

function getScoreType(score: number): ScoreType {
  if (score & 0b1000) return "win";

  if ((score & 0b0111) === 5) return "loss";

  return "skip";
}

type Streak = {
  type: ScoreType;
  length: number;
  killingDay?: number;
};

function groupScores(yearData: number[], excludeSkips: boolean): Array<Streak> {
  let streaks: Array<Streak> = [];

  let accType = getScoreType(yearData[0]);
  let accLength = 1;

  // TODO: fix calendar length aaaaaaaaa
  const firstDayOfYear = new Date(YEAR, 0, 1);
  const daysInYear = getDaysInYear(firstDayOfYear);
  for (let day = 1; day < daysInYear; day++) {
    let curType = getScoreType(yearData[day]);

    if (excludeSkips && curType === "skip") continue;

    if (curType === accType) {
      accLength++;
    } else {
      streaks.push({
        length: accLength,
        type: accType,
        killingDay: day,
      });
      accType = curType;
      accLength = 1;
    }
  }

  streaks.push({
    length: accLength,
    type: accType,
  });

  if (excludeSkips) {
    return streaks.filter(({ type }) => type !== "skip");
  }

  return streaks;
}

function getLongestStreakOfType(
  streaks: Streak[],
  desiredType: ScoreType,
): Streak {
  return streaks
    .filter(({ type }) => type === desiredType)
    .reduce((acc, v) => (v.length > acc.length ? v : acc), {
      type: desiredType,
      length: 0,
    });
}

const YEAR = 2026;

type Calendars = Record<Game, number[]>;

function RouteComponent() {
  const { state: storage } = useStorage();

  // TODO: find a better way, like in the comments
  const data: Calendars = {
    genshinImpact: storage.gameData.genshinImpact.calendar[YEAR],
    honkaiStarRail: storage.gameData.honkaiStarRail.calendar[YEAR],
    zenlessZoneZero: storage.gameData.zenlessZoneZero.calendar[YEAR],
  };

  // const data = GameList.map((game) => {
  //   return { [game]: storage.gameData[game].calendar[YEAR] };
  // }).reduce((acc, v) => {
  //   return Object.assign(acc, v);
  // });
  // const data = Object.entries(storage.gameData)
  //   .map(([game, data]) => {
  //     return { [game]: data.calendar[YEAR] };
  //   })
  //   .reduce((acc, v) => {
  //     return Object.assign(acc, v);
  //   });

  return (
    <div className="relative overflow-auto">
      <Background />
      <div className="overflow-auto flex flex-col items-center h-full select-none">
        <Intro />
        <WinsSkipsLosses data={data} />
        <LongestStreaks data={data} />
        <AttemptNumbers data={data} />
        <TrackSelectionSummary />
        <AlbumsAndTracksAdded />
        <AverageDailyPlayers />
        <TotalPlayers />
        <UpdateAmount />
        <ServerUptime />
      </div>
    </div>
  );
}

function Background() {
  const bgRef = React.useRef<HTMLDivElement | null>(null);

  const thumbnailUrls: string[] = React.useMemo(
    () =>
      [
        genshinImpactAlbums,
        honkaiStarRailAlbums,
        zenlessZoneZeroAlbums,
      ].flatMap((albums) =>
        albums.map((album) => getYouTubeThumbnail(album.songs[0].youtubeId)),
      ),
    [],
  );

  const getRandomThumbnailUrl: () => string | undefined = React.useMemo(() => {
    const latestUrls: string[] = [];

    const updateLatest = (newUrl: string | undefined) => {
      if (newUrl !== undefined) latestUrls.push(newUrl);
      if (latestUrls.length > 5) {
        latestUrls.splice(0, 1);
      }
    };

    return () => {
      let selectedUrl: string | undefined;
      for (let i = 0; i < 3; i++) {
        selectedUrl =
          thumbnailUrls[Math.floor(thumbnailUrls.length * Math.random())];
        if (!latestUrls.includes(selectedUrl)) {
          updateLatest(selectedUrl);
          return selectedUrl;
        }
      }

      updateLatest(selectedUrl);
      return selectedUrl;
    };
  }, []);

  const getXSpawnLocation = React.useMemo(() => {
    let spawnOnLeftSide: boolean = true;

    return (availableSpace: number) => {
      const margin = availableSpace / 20;
      const [a, b]: [number, number] = [
        margin,
        Math.max(margin, availableSpace / 5),
      ];

      const isLeftSide = spawnOnLeftSide;
      spawnOnLeftSide = !spawnOnLeftSide;
      return {
        xSpawnLocation: ((Math.random() * (b - a) + a) / availableSpace) * 100,
        isLeftSide,
      };
    };
  }, []);

  const spawnBgAlbum = React.useCallback(() => {
    if (!bgRef.current) return;

    const bgWidth = bgRef.current.clientWidth;
    const bgHeight = bgRef.current.clientHeight;

    const container = document.createElement("div");
    container.className =
      "absolute aspect-square rounded overflow-hidden shadow-xl";
    const containerSizePx = (Math.random() * bgHeight) / 8 + bgWidth / 6;
    container.style.width = `${containerSizePx}px`;
    container.style.height = `${containerSizePx}px`;
    container.style.top = `${Math.random() * (bgHeight - containerSizePx)}px`;
    const { xSpawnLocation, isLeftSide } = getXSpawnLocation(bgWidth);
    if (isLeftSide) {
      container.style.left = `${xSpawnLocation}%`;
    } else {
      container.style.right = `${xSpawnLocation}%`;
    }
    container.style.opacity = "0";

    const img = document.createElement("img");
    const src = getRandomThumbnailUrl();
    if (!src) return;
    img.src = src;
    img.className = "h-full object-cover";
    container.appendChild(img);

    const [rotationRangeStart, rotationRangeEnd]: [number, number] = isLeftSide
      ? [20, 60]
      : [-60, -20];
    const rotationStart =
      Math.random() * (rotationRangeEnd - rotationRangeStart) +
      rotationRangeStart;
    const rotationEnd =
      Math.random() * (rotationRangeEnd - rotationRangeStart) +
      rotationRangeStart;

    img.addEventListener("load", () => {
      const animation = container.animate(
        [
          {
            opacity: "0",
            easing: "ease-out",
            offset: 0,
          },
          {
            transform: `rotateY(${rotationStart}deg) rotateX(20deg)`,
            offset: 0,
          },
          {
            opacity: "1",
            offset: 0.2,
          },
          {
            opacity: "1",
            offset: 0.8,
          },
          {
            transform: `rotateY(${rotationEnd}deg) rotateX(10deg)`,
            offset: 1,
          },
          {
            opacity: "0",
            easing: "ease-in",
            offset: 1,
          },
        ],
        {
          duration: 5000,
        },
      );
      animation.addEventListener("finish", () => container.remove());
    });

    bgRef.current.appendChild(container);

    return container;
  }, []);

  React.useEffect(() => {
    const interval = setInterval(() => {
      spawnBgAlbum();
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      id="recapBg"
      ref={bgRef}
      className="absolute inset-0 -z-10 overflow-hidden"
      style={{
        perspective: "1000px",
      }}
    ></div>
  );
}

function Intro() {
  return (
    <div className="min-h-full w-full flex flex-col items-center justify-center text-center drop-shadow-xl bg-[radial-gradient(closest-side,#0004_40%,transparent)]">
      <div className="text-2xl sm:text-4xl font-light">Welcome to</div>
      <div className="text-7xl md:text-9xl font-black">{YEAR} Recap</div>
      <div className="text-xs font-thin text-white/50 text-wrap">
        because every shitty service needs a yearly recap these days
      </div>
      <div className="text-xl font-light mt-40 w-4/5">
        Scroll down to see some statistics related to your <em>daily</em>{" "}
        performance and HOYO&#x2011;MiXLE in general
      </div>
      <div className="flex justify-center text-3xl animate-pulse p-4">
        <CgChevronDoubleDown />
      </div>
    </div>
  );
}

function Section({
  title,
  maxWidth,
  children,
}: {
  title: string;
  maxWidth?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex flex-col items-center mb-60 bg-neutral-900/50 border-white/10 border backdrop-blur-xl px-4 md:px-8 lg:px-20 py-4 md:py-8 rounded-3xl max-w-[80%] ${maxWidth ? "w-full" : ""}`}
    >
      <h2 className="text-2xl md:text-5xl lg:text-7xl px-8 mb-4 md:mb-10 font-thin text-center">
        {title}
      </h2>
      {children}
    </div>
  );
}

function Comment({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-sm italic text-center text-gray-400 mt-4">
      {children}
    </span>
  );
}

type Sums = {
  win: number;
  skip: number;
  loss: number;
};

function sumScores(data: number[]): Sums {
  const corrected = isLeapYear(new Date(YEAR, 0, 1)) ? data : data.slice(0, -1);
  const mapped = corrected.map(getScoreType);

  return {
    win: mapped.filter((type) => type === "win").length,
    skip: mapped.filter((type) => type === "skip").length,
    loss: mapped.filter((type) => type === "loss").length,
  };
}

function GameIconButton({
  icon,
  onClick,
  highlight,
}: {
  icon: string;
  onClick: () => void;
  highlight: boolean;
}) {
  return (
    <button
      className={`overflow-auto p-2 bg-white/5 hover:bg-white/20 duration-200 rounded-xl ${highlight ? "bg-white/15" : ""}`}
      onClick={onClick}
    >
      <img
        src={icon}
        alt=""
        className="h-10 md:h-16 rounded pointer-events-none"
      />
    </button>
  );
}

type TabSelectorProps =
  | {
      includeTotal: true;
      onTabChange: (t: Game | "total") => void;
    }
  | {
      includeTotal: false;
      onTabChange: (t: Game) => void;
    };

function TabSelector({ includeTotal, onTabChange }: TabSelectorProps) {
  const [selectedTab, setSelectedTab] = React.useState<Game | "total">(
    includeTotal ? "total" : "genshinImpact",
  );

  const [onClick, totalButton] = (() => {
    if (includeTotal) {
      const onClick = (newTab: Game | "total") => {
        setSelectedTab(newTab);
        onTabChange(newTab);
      };
      return [
        onClick,
        <li className="col-span-3">
          <button
            className={`text-sm md:text-xl overflow-auto w-full md:h-full px-4 py-2 md:px-10 bg-white/5 hover:bg-white/20 rounded-xl duration-200 ${selectedTab === "total" ? "bg-white/15" : ""}`}
            onClick={() => onClick("total")}
          >
            Total
          </button>
        </li>,
      ];
    } else {
      const onClick = (newTab: Game) => {
        setSelectedTab(newTab);
        onTabChange(newTab);
      };
      return [onClick, null];
    }
  })();

  return (
    <ol className="grid [grid-template-rows:auto_auto] grid-cols-3 md:flex gap-2 md:p-4 mb-4">
      {totalButton}
      <li>
        <GameIconButton
          icon={genshinImpactIcon}
          onClick={() => onClick("genshinImpact")}
          highlight={selectedTab === "genshinImpact"}
        />
      </li>
      <li>
        <GameIconButton
          icon={honkaiStarRailIcon}
          onClick={() => onClick("honkaiStarRail")}
          highlight={selectedTab === "honkaiStarRail"}
        />
      </li>
      <li>
        <GameIconButton
          icon={zenlessZoneZeroIcon}
          onClick={() => onClick("zenlessZoneZero")}
          highlight={selectedTab === "zenlessZoneZero"}
        />
      </li>
    </ol>
  );
}

function BigNumberWIthLabel({
  num,
  label,
  className,
}: {
  num: number | string;
  label: string;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`text-center mt-4 ${className ?? ""}`}>
      <span className="text-6xl lg:text-8xl font-bold">{num}</span>
      <br />
      <span className="opacity-80">{label}</span>
    </div>
  );
}

function WinsSkipsLosses({ data }: { data: Calendars }) {
  const [tab, setTab] = React.useState<"total" | Game>("total");

  const gameSums: Record<Game, Sums> = {
    genshinImpact: sumScores(data.genshinImpact),
    honkaiStarRail: sumScores(data.honkaiStarRail),
    zenlessZoneZero: sumScores(data.zenlessZoneZero),
  };

  const totalSums = Object.values(gameSums).reduce((acc, v) => {
    return {
      win: acc.win + v.win,
      skip: acc.skip + v.skip,
      loss: acc.loss + v.loss,
    };
  });

  const chosenTotals = tab === "total" ? totalSums : gameSums[tab];

  return (
    <Section title="Your overall guesses">
      <TabSelector includeTotal onTabChange={setTab} />
      <div className="mx-auto flex flex-col md:flex-row gap-4 md:gap-8 lg:gap-20 text-center">
        <BigNumberWIthLabel
          num={chosenTotals.win}
          label="songs correctly guessed"
          className="text-green-300"
        />
        <BigNumberWIthLabel
          num={chosenTotals.skip}
          label="songs skipped"
          className="text-gray-400"
        />
        <BigNumberWIthLabel
          num={chosenTotals.loss}
          label="songs incorrectly guessed"
          className="text-red-300"
        />
      </div>
    </Section>
  );
}

function getDateStringByDayNumber(day: number): string {
  const isoString = formatISO(addDays(Date.UTC(YEAR, 0, 1), day));
  return isoString.split("T")[0];
}

function EndSong({ day, game }: { day: number; game: Game }) {
  const { data, pending } = useHistory(true);

  if (pending) return "Loading...";

  if (data === null) return null;

  const song = getSongFromHistory(game, getDateStringByDayNumber(day), data);

  if (song === null) return null;

  return (
    <div className="flex items-center gap-2 rounded">
      <div className="aspect-square h-12 rounded overflow-auto">
        <img
          src={getYouTubeThumbnail(song.song.youtubeId)}
          alt=""
          className="object-cover h-full select-none pointer-events-none"
        />
      </div>
      <div className="text-left overflow-hidden text-gray-400 flex-1 text-ellipsis">
        <span className="text-xs sm:text-sm text-nowrap" title={song.album}>
          {song.album}
        </span>
        <br />
        <span
          className="text-md sm:text-xl text-white text-nowrap"
          title={song.song.title}
        >
          {song.song.title}
        </span>
      </div>
    </div>
  );
}

function EndBox({ day, game }: { day?: number; game: Game }) {
  if (day === undefined) {
    return null;
  }

  return (
    <div className="max-w-full">
      <div className="mb-1 text-gray-300 text-xs sm:text-sm">
        ended on {getDateStringByDayNumber(day)}
      </div>
      <EndSong day={day} game={game} />
    </div>
  );
}

function StreakInfo({
  streak,
  description,
  game,
}: {
  streak: Streak;
  description: string;
  game: Game;
}) {
  const textColor =
    streak.type === "win"
      ? "text-green-300"
      : streak.type === "loss"
        ? "text-red-300"
        : "text-gray-400";

  return (
    <div className="flex flex-col items-center lg:gap-2">
      <BigNumberWIthLabel
        num={streak.length}
        label={description}
        className={textColor}
      />
      <EndBox day={streak.killingDay} game={game} />
    </div>
  );
}

function LongestStreaks({ data }: { data: Calendars }) {
  const [game, setGame] = React.useState<Game>("genshinImpact");

  const allStreaks = groupScores(data[game], false);
  const longestWinningStreakWithoutSkips = getLongestStreakOfType(
    allStreaks,
    "win",
  );
  const longestSkippingStreak = getLongestStreakOfType(allStreaks, "skip");
  const longestLosingStreakWithoutSkips = getLongestStreakOfType(
    allStreaks,
    "loss",
  );

  const winLossStreaks = groupScores(data[game], true);
  const longestWinningStreakWithSkips = getLongestStreakOfType(
    winLossStreaks,
    "win",
  );
  const longestLosingStreakWithSkips = getLongestStreakOfType(
    winLossStreaks,
    "loss",
  );

  return (
    <Section title="Your longest streaks" maxWidth>
      <TabSelector includeTotal={false} onTabChange={setGame} />

      <div className="flex flex-col lg:grid grid-cols-3 gap-10 text-center w-full">
        <StreakInfo
          streak={longestWinningStreakWithoutSkips}
          description="wins in a row"
          game={game}
        />
        <StreakInfo
          streak={longestSkippingStreak}
          description="skips in a row"
          game={game}
        />
        <StreakInfo
          streak={longestLosingStreakWithoutSkips}
          description="losses in a row"
          game={game}
        />
      </div>
      <div className="flex flex-col lg:grid grid-cols-2 gap-10 text-center w-full mt-10 lg:mt-0">
        <StreakInfo
          streak={longestWinningStreakWithSkips}
          description="wins (with skips) in a row"
          game={game}
        />
        <StreakInfo
          streak={longestLosingStreakWithSkips}
          description="losses (with skips) in a row"
          game={game}
        />
      </div>
    </Section>
  );
}

function getAverageWinAttempts(calendar: number[]) {
  const scores = calendar
    .filter((data) => (data & 0b1000) !== 0)
    .map((data) => data & 0b0111);
  if (scores.length === 0) return 0;
  return scores.reduce((acc, v) => acc + v) / scores.length;
}

function groupAttemptAmounts(calendar: number[]) {
  const result: Record<number, number> = {};

  calendar.forEach((data) => {
    if ((data & 0b1000) !== 0) {
      const attempts = data & 0b0111;
      if (result[attempts] === undefined) {
        result[attempts] = 1;
      } else {
        result[attempts]++;
      }
    }
  });

  return result;
}

function ChartBar({ value, maxValue }: { value: number; maxValue: number }) {
  const barRef = React.useRef<HTMLDivElement | null>(null);
  const labelRef = React.useRef<HTMLSpanElement | null>(null);

  React.useEffect(() => {
    const updateLabelPosition = () => {
      if (barRef.current && labelRef.current) {
        if (barRef.current.offsetWidth < labelRef.current.offsetWidth) {
          labelRef.current.style.color = "#ddd";
          labelRef.current.style.marginLeft = "100%";
        } else {
          labelRef.current.style.color = "#333";
          labelRef.current.style.marginLeft = "";
        }
      }
    };

    const observer = new ResizeObserver(updateLabelPosition);
    if (barRef.current) {
      observer.observe(barRef.current);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={barRef}
      className="bg-gray-300 rounded duration-200 text-right"
      style={{
        width: `${(value / maxValue) * 100}%`,
      }}
    >
      <span
        ref={labelRef}
        className="px-2 text-xs font-bold duration-200 text-[#333]"
      >
        {value}
      </span>
    </div>
  );
}

function Chart<T extends Record<string, number>>({
  data,
  title,
}: {
  data: T;
  title?: string;
}) {
  const chartRef = React.useRef<HTMLDivElement | null>(null);

  const maxValue = Object.values(data).reduce(
    (acc, v) => (v > acc ? v : acc),
    1,
  );

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-3xl font-thin mt-4 sm:mt-8 text-center">{title}</h3>
      )}
      <div className="grid grid-cols-[auto_1fr] gap-2 p-2" ref={chartRef}>
        {Object.entries(data).map(([type, value], index) => {
          return (
            <React.Fragment key={index}>
              <div className="text-gray-300 text-right">{type}</div>
              <ChartBar value={value} maxValue={maxValue} />
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

function AttemptNumbers({ data }: { data: Calendars }) {
  const [tab, setTab] = React.useState<Game | "total">("total");

  const allCalendars: Record<Game | "total", number[]> = {
    ...data,
    total: Object.values(data).flat(),
  };

  const groups = groupAttemptAmounts(allCalendars[tab]);
  const averageAttempts = getAverageWinAttempts(allCalendars[tab]);

  return (
    <Section title="Your attempt numbers">
      <TabSelector includeTotal onTabChange={setTab} />

      {averageAttempts === 0 && <Comment>No rounds won so far.</Comment>}
      {averageAttempts !== 0 && (
        <div className="flex flex-col-reverse md:flex-row gap-0 md:gap-4 items-center w-full">
          <BigNumberWIthLabel
            num={averageAttempts.toFixed(2)}
            label="average win attempts"
            className="md:mx-16 text-center"
          />
          <Chart data={groups} />
        </div>
      )}
    </Section>
  );
}

function SpinnerTrack({
  finalCharacter,
  active,
}: {
  finalCharacter: string;
  active: boolean;
}) {
  const [minTrackLength] = React.useState(50);
  const [maxTrackLength] = React.useState(80);
  const [trackLength] = React.useState(
    Math.floor(
      Math.random() * (maxTrackLength - minTrackLength) + minTrackLength,
    ),
  );

  const characters = ["?"].concat(
    Array(trackLength - 1)
      .fill("0")
      .map(() => Math.round(Math.random() * 9).toString())
      .concat([finalCharacter]),
  );

  const style: React.CSSProperties = active
    ? {
        translate: `0rem -${3 * trackLength}rem`,
      }
    : {};

  return (
    <div
      className="inline-block align-top duration-[3s] ease-in-out"
      style={style}
    >
      {characters.map((char, index) => (
        <span key={index} className="block h-12 tracking-tighter">
          {char}
        </span>
      ))}
    </div>
  );
}

function Spinner({ finalNumber }: { finalNumber: string }) {
  const [active, setActive] = React.useState(false);
  const spinnerRef = React.useRef<HTMLDivElement>(null);

  const minCharacters = 5;

  React.useEffect(() => {
    if (!spinnerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setActive(true);
        }
      },
      { rootMargin: "-30%" },
    );
    observer.observe(spinnerRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={spinnerRef}
      className="text-5xl font-black h-12 overflow-hidden text-center"
    >
      {finalNumber
        .padEnd(minCharacters, "\u00A0")
        .split("")
        .map((char, index) => (
          <SpinnerTrack key={index} finalCharacter={char} active={active} />
        ))}
    </div>
  );
}

function AverageDailyPlayers() {
  return (
    <Section title="Average daily players">
      <div className="flex flex-row items-baseline gap-2 sm:gap-4">
        <span className="text-sm sm:text-xl text-gray-300">about</span>
        <Spinner finalNumber="1.69" />
      </div>
      <Comment>Huge</Comment>
    </Section>
  );
}

function TotalPlayers() {
  return (
    <Section title="Total players">
      <div className="flex flex-row items-baseline gap-2 sm:gap-4">
        <span className="text-sm sm:text-xl text-gray-300">at least</span>
        <Spinner finalNumber="3" />
      </div>
      <Comment>Share the game with other unfortunate souls</Comment>
    </Section>
  );
}

function countBy<T>(items: T[], accessFn: (s: T) => any): Map<string, number> {
  const map = new Map<string, number>();

  items.forEach((item) => {
    const key = accessFn(item);
    const value = map.get(key);
    if (value) {
      map.set(key, value + 1);
    } else {
      map.set(key, 1);
    }
  });

  return map;
}

function TrackSelectionSummary() {
  const { data, pending, error } = useHistory(true);

  const [tab, setTab] = React.useState<Game>("genshinImpact");

  const histories = React.useMemo(() => {
    const histories: Record<
      Game,
      {
        album: string;
        song: Song;
      }[]
    > = {
      genshinImpact: [],
      honkaiStarRail: [],
      zenlessZoneZero: [],
    };

    if (data === null) return histories;

    data
      .filter(({ date }) => `${YEAR}-01-01` <= date && date <= `${YEAR}-12-31`)
      .forEach((item) => {
        let result = idToSong(item.genshinImpact, genshinImpactAlbums);
        if (result) histories.genshinImpact.push(result);
        result = idToSong(item.honkaiStarRail, honkaiStarRailAlbums);
        if (result) histories.honkaiStarRail.push(result);
        result = idToSong(item.zenlessZoneZero, zenlessZoneZeroAlbums);
        if (result) histories.zenlessZoneZero.push(result);
      });

    return histories;
  }, [data]);

  const albumSummary = Object.fromEntries(
    countBy(histories[tab], (item) => item.album),
  );
  const typeSummary = Object.fromEntries(
    countBy(histories[tab], (item) => item.song.type),
  );
  const regionSummary = Object.fromEntries(
    countBy(histories[tab], (item) => item.song.region),
  );

  return (
    <Section title="Track selection summary" maxWidth>
      {pending && <CgSpinner className="animate-spin" />}
      {error && <span className="text-red-500">{error.message}</span>}
      {data && (
        <>
          <TabSelector includeTotal={false} onTabChange={setTab} />

          <Chart data={albumSummary} title="Albums" />
          <Chart data={typeSummary} title="Types" />
          <Chart data={regionSummary} title="Regions" />
          <Comment>
            I can't wait for yet another obscure daily open-world/quest track
          </Comment>
        </>
      )}
    </Section>
  );
}

function AlbumsAndTracksAdded() {
  const addedAlbums: Record<Game, string[]> = {
    genshinImpact: [
      "The Stellar Moments Vol. 6",
      "When Lanterns Echo the Moon",
      "Where Roads Are Pledged to Cross",
      "Footprints of the Traveler Vol. 5",
      "The Shimmering Voyage Vol. 6",
      "Where Mercy Endures",
      "A Letter From the Wind",
      "A Lyght of the Mone for Thee",
    ],
    honkaiStarRail: [
      "Experience the Paths Vol. 5",
      "Astral Theater Vol. 3",
      "Ravings",
      "Let There Be Laughter (Part 1)",
      "Side Quest King (Honkai: Star Rail Third Anniversary Theme Song)",
      "Let There Be Laughter (Part 2)",
      "Experience the Paths Vol. 6",
      "Only by Chasing the Wind",
    ],
    zenlessZoneZero: [
      "Tiny Giant",
      "A Thousand First Meetings",
      "ReDreaming Angel",
      "Hyper Commission 2.0: Character Teaser Soundtrack Collection",
      "Turn Heartbeats Into Tempo",
      "Hyper Commission 2.0",
      "Angel Loading...^_−☆",
      "Fantastical-Colored Heartbeat",
      "Billy Mode",
      "Prophecy",
      "chaos.exe",
      "Two to Tango",
      "Link Up",
      "1% Battery Girl",
      "Gambit",
      "Triple Threat",
    ],
  };

  const albumsToSongAmount = (allAlbums: Album[], relevantAlbums: string[]) =>
    allAlbums
      .filter((album) => relevantAlbums.includes(album.title))
      .map((album) => album.songs.length)
      .reduce((acc, v) => acc + v, 0);

  const gameLabels: Record<Game, string> = {
    genshinImpact: "Genshin Impact",
    honkaiStarRail: "Honkai: Star Rail",
    zenlessZoneZero: "Zenless Zone Zero",
  };

  const data: Record<"albums" | "tracks", Record<string, number>> = {
    albums: {
      [gameLabels.genshinImpact]: addedAlbums.genshinImpact.length,
      [gameLabels.honkaiStarRail]: addedAlbums.honkaiStarRail.length,
      [gameLabels.zenlessZoneZero]: addedAlbums.zenlessZoneZero.length,
    },
    tracks: {
      [gameLabels.genshinImpact]: albumsToSongAmount(
        genshinImpactAlbums,
        addedAlbums.genshinImpact,
      ),
      [gameLabels.honkaiStarRail]: albumsToSongAmount(
        honkaiStarRailAlbums,
        addedAlbums.honkaiStarRail,
      ),
      [gameLabels.zenlessZoneZero]: albumsToSongAmount(
        zenlessZoneZeroAlbums,
        addedAlbums.zenlessZoneZero,
      ),
    },
  };

  return (
    <Section title="Albums and tracks added">
      <div className="grid grid-rows-2 sm:grid-rows-1 sm:grid-cols-2 gap-4 text-center w-full">
        <div>
          <Chart data={data.albums} title="Albums" />
          <BigNumberWIthLabel
            num={Object.values(data.albums).reduce((acc, v) => acc + v, 0)}
            label="total new albums"
          />
        </div>
        <div>
          <Chart data={data.tracks} title="Tracks" />
          <BigNumberWIthLabel
            num={Object.values(data.tracks).reduce((acc, v) => acc + v, 0)}
            label="total new tracks"
          />
        </div>
      </div>
      <Comment>
        How are they creating <em>THIS</em> many tracks?
      </Comment>
    </Section>
  );
}

function UpdateAmount() {
  return (
    <Section title="Total updates">
      <BigNumberWIthLabel num={39} label="updates" />
      <Comment>GitHub CPU minutes well-wasted</Comment>
    </Section>
  );
}

function ServerUptime() {
  return (
    <Section title="Server uptime">
      <BigNumberWIthLabel num={"50%"} label="estimated uptime" />
      <Comment>
        Thanks, Cloudflare <FaCloudflare className="inline" />
      </Comment>
    </Section>
  );
}
