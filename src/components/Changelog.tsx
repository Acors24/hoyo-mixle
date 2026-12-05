import { useStorage } from "../StorageContext";
import { FiFileText } from "react-icons/fi";
import Dialog from "./Dialog";

const history = [
  {
    date: "2026-12-05",
    changes: [
      "Temporarily added the yearly recap (content availability may vary depending on the server provider's mood). Check it out by clicking its icon in the sidebar!",
      'Adjusted YouTube ID of "Star Odyssey" for a better thumbnail (Genshin Impact)'
    ],
  },
  {
    date: "2026-12-01",
    changes: [
      'Added "Gambit" album (Zenless Zone Zero)',
      'Added "Triple Threat" album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-11-22",
    changes: [
      'Added a server status indicator in the bottom-left corner; green = "all good", red = "server didn\'t respond (history and proper dailies unavailable)"',
    ],
  },
  {
    date: "2026-11-13",
    changes: ['Added "A Lyght of the Mone for Thee" album (Genshin Impact)'],
  },
  {
    date: "2026-10-31",
    changes: ['Added "Only by Chasing the Wind" album (Honkai: Star Rail)'],
  },
  {
    date: "2026-10-26",
    changes: [
      'Fixed "played at" attribute for "Sway to My Beat in Cosmos" (Honkai: Star Rail)',
      "Fixed the date of the previous entry in the changelog"
    ],
  },
  {
    date: "2026-10-22",
    changes: [
      'Added "A Letter From the Wind" album (Genshin Impact)',
      'Added "1% Battery Girl" album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-09-27",
    changes: ['Added "Where Mercy Endures" album (Genshin Impact)'],
  },
  {
    date: "2026-09-10",
    changes: ['Added "Link Up" album (Zenless Zone Zero)'],
  },
  {
    date: "2026-08-06",
    changes: [
      "Updated and improved context across all albums of all games to be more consistent and clearer",
      'Added context to "The Shimmering Voyage Vol. 6" (Genshin Impact), "Let There Be Laughter (Part 2)", "Experience the Paths Vol. 6" (Honkai: Star Rail), and "Two to Tango" (Zenless Zone Zero) albums',
    ],
  },
  {
    date: "2026-08-05",
    changes: [
      'Added "Experience the Paths Vol. 6" album (Honkai: Star Rail)',
      'Added "Two to Tango" album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-08-01",
    changes: [
      'Added "Let There Be Laughter (Part 2)" album (Honkai: Star Rail)',
    ],
  },
  {
    date: "2026-07-30",
    changes: [
      'Added "The Shimmering Voyage Vol. 6" album (Genshin Impact)',
      'Updated some tracks in "Radiance Aflame" album due to wrong region and/or excess tags (Genshin Impact)',
    ],
  },
  {
    date: "2026-07-12",
    changes: [
      'Added "Footprints of the Traveler Vol. 5" album (Genshin Impact)',
      'Added "Prophecy" and "chaos.exe" albums (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-07-06",
    changes: ["Fixed YouTube IDs of a few songs"],
  },
  {
    date: "2026-07-05",
    changes: [
      'Added "Where Roads Are Pledged to Cross" album (Genshin Impact)',
    ],
  },
  {
    date: "2026-06-04",
    changes: ['Added context to "Billy Mode" album (Zenless Zone Zero)'],
  },
  {
    date: "2026-05-30",
    changes: [
      'Added context to "Side Quest King (Honkai: Star Rail Third Anniversary Theme Song)" album (Honkai: Star Rail)',
      'Added "Billy Mode" album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-04-14",
    changes: [
      'Added "Side Quest King (Honkai: Star Rail Third Anniversary Theme Song)" album (Honkai: Star Rail)',
    ],
  },
  {
    date: "2026-04-13",
    changes: [
      'Added "Fantastical-Colored Heartbeat" album (Zenless Zone Zero)',
      'Added missing Fandom links to the tracks in "Shining Promise in the Sky of Dawn" album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-03-29",
    changes: [
      'Added context to "Let There Be Laughter (Part 1)" album (Honkai: Star Rail)',
      'Adjusted existing context of several "Honkai: Star Rail" tracks',
      'Adjusted context of several "Genshin Impact" tracks',
      'Adjusted context of a "Zenless Zone Zero" track',
    ],
  },
  {
    date: "2026-03-24",
    changes: [
      'Added "Let There Be Laughter (Part 1)" album (Honkai: Star Rail)',
      "Fixed the YouTube ID of a Genshin Impact track",
      'Added context to the new "Stars of Lyra+" tracks (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-03-20",
    changes: ["Fixed the YouTube ID of today's ZZZ track"],
  },
  {
    date: "2026-03-12",
    changes: [
      `Fixed "Stars of Lyra+" album, adjusted its tracks' types, and added 2 tracks to it (Zenless Zone Zero)`,
      'Added Fandom links to the tracks in "Ravings" album (Honkai: Star Rail)',
    ],
  },
  {
    date: "2026-03-11",
    changes: [
      'Added 2 variants of "Shining Promise in the Sky of Dawn" to its album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-03-09",
    changes: ['Added "Ravings" album (Honkai: Star Rail)'],
  },
  {
    date: "2026-03-07",
    changes: ['Added "Angel Loading...^_−☆" album (Zenless Zone Zero)'],
  },
  {
    date: "2026-02-26",
    changes: [
      'Fixed the YouTube link for "Turn Heartbeats Into Tempo (Instrumental)" (Zenless Zone Zero)',
      'Added "When Lanterns Echo the Moon" album (Genshin Impact)',
    ],
  },
  {
    date: "2026-02-19",
    changes: [
      'Added "Hyper Commission 2.0" album (Zenless Zone Zero)',
      "Index now correctly displays context consisting of multiple items",
      'Added a link to ease reporting issues and improvements, visible in the "About" dialog',
      "Adjusted styling of highlighted sections in some dialogs",
    ],
  },
  {
    date: "2026-02-11",
    changes: [
      'Added "ReDreaming Angel" album (Zenless Zone Zero)',
      'Added "Hyper Commission 2.0: Character Teaser Soundtrack Collection" album (Zenless Zone Zero)',
      'Added "Turn Heartbeats Into Tempo" album (Zenless Zone Zero)',
      'Added Fandom links for "Loading..." album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-01-30",
    changes: ['Added "Astral Theater Vol. 3" album (Honkai: Star Rail)'],
  },
  {
    date: "2026-01-21",
    changes: [
      'Added "The Stellar Moments Vol. 6" album (Genshin Impact)',
      "Adjusted regions of several tracks",
    ],
  },
  {
    date: "2026-01-12",
    changes: ["Adjusted Fandom URL of today's HSR track"],
  },
  {
    date: "2026-01-10",
    changes: [
      'Added "Tiny Giant" album (Zenless Zone Zero)',
      'Added "A Thousand First Meetings" album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2026-01-06",
    changes: [
      'Added "Experience the Paths Vol. 5" album (Honkai: Star Rail)',
      "Updated the type of a certain track for consistency",
      "The content of the control bar of Index can no longer be selected",
      "Fixed the Spotify ID of a track and added some missing Fandom URLs",
    ],
  },
  {
    date: "2026-01-01",
    changes: [
      "Added an option to change the displayed year in the Calendar",
      "Fixed an issue with the Calendar",
      "Page-change transition should look smoother now",
    ],
  },
  {
    date: "2025-12-20",
    changes: ["Adjusted track data"],
  },
  {
    date: "2025-12-18",
    changes: ['Added "I Ask" album (Zenless Zone Zero)'],
  },
  {
    date: "2025-12-11",
    changes: ["Adjusted today's track data"],
  },
  {
    date: "2025-12-02",
    changes: ["Adjusted today's track data", "Fixed the index failing to load"],
  },
  {
    date: "2025-11-28",
    changes: [
      "Added an ability to see which songs were drawn in the past. Click a day in the Calendar dialog to try it out. (The history is not complete and currently starts on 2025-09-29)",
    ],
  },
  {
    date: "2025-11-23",
    changes: [
      'Added "Allegory of the Cave (Part 3)" album (Honkai: Star Rail)',
      "Fixed and added a few fandom URLs",
    ],
  },
  {
    date: "2025-11-12",
    changes: ['Added "Ripples of Past Reverie" album (Honkai: Star Rail)'],
  },
  {
    date: "2025-10-20",
    changes: [
      'Added "Outside It Is Growing Dark" album (Genshin Impact)',
      'Added "DAMIDAMI" album (Zenless Zone Zero)',
      "Adjusted some track data",
      "Guesses will no longer reset when albums change",
    ],
  },
  {
    date: "2025-10-17",
    changes: [
      "Fixed and even improved the way the background works",
      "Added a fade-in animation for the index and the game",
    ],
  },
  {
    date: "2025-10-14",
    changes: [
      "Added a countdown to the daily reset; visible after finishing a round",
    ],
  },
  {
    date: "2025-10-13",
    changes: ["Daily songs should be properly random now"],
  },
  {
    date: "2025-10-11",
    changes: [
      "The daily songs should now update at 0:00 UTC, not at 0:00/12:00 AM of your local time",
      "Adjusted Zenless Zone Zero styling",
      "Adjusted general styling",
    ],
  },
  {
    date: "2025-10-09",
    changes: [
      'Replaced "/star-rail" route with "/honkai-star-rail"',
      "Replaced copying/pasting with downloading/uploading in the Export/Import dialog",
    ],
  },
  {
    date: "2025-10-05",
    changes: ["Adjusted some track titles", "Fixed the context of a song"],
  },
  {
    date: "2025-09-30",
    changes: ['Added "The Long Way Home" album (Genshin Impact)'],
  },
  {
    date: "2025-09-28",
    changes: ["Adjusted some more track data"],
  },
  {
    date: "2025-09-27",
    changes: [
      'Replaced "Album Stats" dialog with "Index" route, listing all available tracks',
      "While playing, you can now additionally filter the song list by album, region and context, if they're visible",
      "Adjusted some track data",
    ],
  },
  {
    date: "2025-09-26",
    changes: ['Added "FURYON" album (Zenless Zone Zero)'],
  },
  {
    date: "2025-08-23",
    changes: ['Added "The Shimmering Voyage Vol. 5" album (Genshin Impact)'],
  },
  {
    date: "2025-08-09",
    changes: ["Fixed the region of a song"],
  },
  {
    date: "2025-08-05",
    changes: [
      'Added "Footprints of the Traveler Vol. 4" album (Genshin Impact)',
      "Fixed YouTube IDs of some songs",
    ],
  },
  {
    date: "2025-07-16",
    changes: ['Added "Wonderland Trickery" album (Zenless Zone Zero)'],
  },
  {
    date: "2025-07-04",
    changes: [
      'Added "Flares of the Blazing Sun" album (Honkai: Star Rail)',
      'Added "Through food, we learn the world so wide, to train the heart, the self inside" album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2025-06-22",
    changes: [
      'Added "Star Odyssey" album (Genshin Impact)',
      'Added "Allegory of the Cave (Part 2)" album (Honkai: Star Rail)',
    ],
  },
  {
    date: "2025-06-06",
    changes: [
      'Added "Hyper Commission" album (Zenless Zone Zero) with unofficial title translations by Lugunium',
      "Adjusted ZZZ styling",
    ],
  },
  {
    date: "2025-06-05",
    changes: ['Added "Almost" album (Zenless Zone Zero)'],
  },
  {
    date: "2025-06-04",
    changes: ["Fixed ZZZ album data"],
  },
  {
    date: "2025-06-03",
    changes: [
      "Added a tool to export and import your game data, e.g. to move it to a different browser or device, or to back it up before clearing your browser's data.",
    ],
  },
  {
    date: "2025-05-14",
    changes: ['Added "My Curse, My Fate" album (Zenless Zone Zero)'],
  },
  {
    date: "2025-05-12",
    changes: [
      "Improved playback feedback on slower networks",
      "Adjusted Genshin Impact styling",
      "Adjusted dialog styling",
    ],
  },
  {
    date: "2025-05-07",
    changes: [
      'Added "Radiance Aflame" album (Genshin Impact)',
      'Added "On the Journey (Honkai: Star Rail Two-Year Anniversary Commemoration Song)" album (Honkai: Star Rail)',
    ],
  },
  {
    date: "2025-05-05",
    changes: [
      "Volume control slider is now displayed after finishing a round too",
      "Adjusted HSR song card styling",
      "Fixed a link in the About dialog",
    ],
  },
  {
    date: "2025-05-04",
    changes: [
      "Added missing Fandom links for some songs",
      'Added "Experience the Paths Vol. 4" album (Honkai: Star Rail)',
      "Adjusted context for some Honkai: Star Rail songs",
      "Added context for Zenless Zone Zero songs",
      "Adjusted some Zenless Zone Zero album data",
      '"Fixed" "ZENLESS" having no thumbnail',
      "Adjusted Zenless Zone Zero styling",
      'Added "Shining Promise in the Sky of Dawn" album (Zenless Zone Zero)',
    ],
  },
  {
    date: "2025-05-01",
    changes: ["Optimized calendar logic"],
  },
  {
    date: "2025-04-30",
    changes: ["Added a calendar to track your progress"],
  },
  {
    date: "2025-04-29",
    changes: [
      "Fixed certain styling issues",
      "Added an entry/exit transition for dialogs",
      "Added some missing About text",
    ],
  },
  {
    date: "2025-04-28",
    changes: ["Added unique styling for each mode", "Adjusted general styling"],
  },
  {
    date: "2025-04-23",
    changes: ["Fixed the YouTube ID of a song"],
  },
  {
    date: "2025-04-16",
    changes: ["Fixed some Fandom URLs"],
  },
  {
    date: "2025-04-06",
    changes: [
      "Possibly fixed the midnight DST bug",
      "Added album stats dialog",
    ],
  },
  {
    date: "2025-04-03",
    changes: ['Added "Zenless Zone Zero" mode'],
  },
  {
    date: "2025-03-29",
    changes: [
      'Added "Allegory of the Cave (Part 1)" album (Honkai: Star Rail) (missing some Fandom links)',
    ],
  },
  {
    date: "2025-02-15",
    changes: ['Added "Azure Lantern, Jade Inkstone" album (Genshin Impact)'],
  },
  {
    date: "2025-02-01",
    changes: ["Added context for Honkai: Star Rail songs"],
  },
  {
    date: "2025-01-30",
    changes: [
      "Improved guess table styling on narrow screens",
      "Possibly improved the navbar layout on mobile",
    ],
  },
  {
    date: "2025-01-28",
    changes: [
      "Added a missing Genshin Impact song",
      "Albums are now always visible in the song filter",
      "Added context for Genshin Impact songs (thanks to Lugunium), revealed after 3 incorrect guesses",
    ],
  },
  {
    date: "2025-01-26",
    changes: ['Added "The Stellar Moments Vol. 5" album (Genshin Impact)'],
  },
  {
    date: "2025-01-25",
    changes: ["Possibly drastically improved the RNG"],
  },
  {
    date: "2025-01-12",
    changes: [
      'Added "Land of Tleyaoyotl" album (Genshin Impact)',
      'Added "Eternal Sun, Eternal Want" album (Genshin Impact)',
      'Added "Blazing Heart" album (Genshin Impact)',
      "Fixed About dialog not opening under certain conditions",
    ],
  },
  {
    date: "2025-01-10",
    changes: ["Improved the appearance of the trackbar"],
  },
  {
    date: "2025-01-06",
    changes: [
      "Adjusted HSR album data",
      "Adjusted song card styling",
      "Added a button for clearing the song filter input",
      "Improved navbar and dialog styling",
      "Split How to Play and About into separate dialogs",
      "Replaced Endless Mode checkbox with a switch",
      "Adjusted the appearance of the volume slider",
    ],
  },
  {
    date: "2025-01-05",
    changes: [
      "Adjusted indicator styling",
      'Added "WHITE NIGHT" album (Honkai: Star Rail)',
      'Added "Experience the Paths Vol. 2" album (Honkai: Star Rail)',
      'Added "INSIDE" album (Honkai: Star Rail)',
      'Added "The Flapper Sinthome (Part 1)" album (Honkai: Star Rail)',
      "Adjusted song card styling",
      'Added "Had I Not Seen The Sun" album (Honkai: Star Rail)',
      'Added "The Flapper Sinthome (Part 2)" album (Honkai: Star Rail)',
      'Added "Experience the Paths Vol. 3" album (Honkai: Star Rail)',
      'Added "No Dazzle, No Break" album (Honkai: Star Rail)',
      'Added "Astral Theater Vol. 2" album (Honkai: Star Rail)',
      'Added "Nameless Faces" album (Honkai: Star Rail)',
    ],
  },
  {
    date: "2025-01-04",
    changes: [
      "Added type and region to the song card",
      "Improved the trackbar",
    ],
  },
  {
    date: "2025-01-02",
    changes: [
      "Improved the appearance of the scrollbars and the guess table",
      "Optimized the song list (maybe)",
    ],
  },
  {
    date: "2025-01-01",
    changes: ["Fix incorrect song selection on the 5th guess"],
  },
  {
    date: "2024-12-31",
    changes: [
      `Added "The Shimmering Voyage Vol. 2" album (Genshin Impact)`,
      `Added "Footprints of the Traveler" album (Genshin Impact)`,
      `Added "Forest of Jnana and Vidya" album (Genshin Impact)`,
      `Added "The Stellar Moments Vol. 3" album (Genshin Impact)`,
      `Added "The Unfathomable Sand Dunes" album (Genshin Impact)`,
      `Added "Footprints of the Traveler Vol. 2" album (Genshin Impact)`,
      `Added "The Shimmering Voyage Vol. 3" album (Genshin Impact)`,
      `Added "Fountain of Belleau" album (Genshin Impact)`,
      `Added "La vaguelette" album (Genshin Impact)`,
      `Added "The Stellar Moments Vol. 4" album (Genshin Impact)`,
      `Added "Pelagic Primaevality" album (Genshin Impact)`,
      `Added "Jadeite Redolence" album (Genshin Impact)`,
      `Added "Emberfire" album (Genshin Impact)`,
      `Added "Cantus Aeternus" album (Genshin Impact)`,
      `Added "The Road Not Taken" album (Genshin Impact)`,
      `Added "The Shimmering Voyage Vol. 4" album (Genshin Impact)`,
      `Added "Footprints of the Traveler Vol. 3" album (Genshin Impact)`,
      `Added "Passing Memories" album (Genshin Impact)`,
      "Added song info buttons for the guessed songs",
      "Added song filtering without knowing all attributes",
    ],
  },
  {
    date: "2024-12-29",
    changes: [
      `Added "Millelith's Watch" album (Genshin Impact)`,
      'Adjusted "Honkai: Star Rail" album data',
      'Added "Astral Theater" album (Honkai: Star Rail)',
      "Improved changelog logic",
    ],
  },
  {
    date: "2024-12-24",
    changes: [
      "Improved the appearance of the song list",
      "Improved changelog logic and appearance",
    ],
  },
  {
    date: "2024-12-22",
    changes: [
      'Added "Islands of the Lost and Forgotten" album (Genshin Impact)',
      'Replaced "Ambient" category name with "Open-World"',
    ],
  },
  {
    date: "2024-12-10",
    changes: [
      'Added "Fleeting Colors in Flight" album (Genshin Impact)',
      'Added "The Stellar Moments Vol. 2" album (Genshin Impact)',
    ],
  },
  {
    date: "2024-12-09",
    changes: ["Added changelog"],
  },
  {
    date: "2024-11-24",
    changes: ['Added "Realm of Tranquil Eternity" album (Genshin Impact)'],
  },
  {
    date: "2024-11-23",
    changes: ['Added "Experience the Paths Vol. 1" album (Honkai: Star Rail)'],
  },
  {
    date: "2024-11-21",
    changes: ["Fixed control icon display"],
  },
  {
    date: "2024-11-16",
    changes: [
      'Added "The Shimmering Voyage" album (Genshin Impact)',
      "Songs are now sorted by their title",
      "Song choice is now severely limited after 4 incorrect guesses",
    ],
  },
  {
    date: "2024-11-15",
    changes: ['Added "Interstellar Journey" album (Honkai: Star Rail)'],
  },
  {
    date: "2024-11-14",
    changes: ['Added "Svah Sanishyu" album (Honkai: Star Rail)'],
  },
  {
    date: "2024-11-13",
    changes: ['Added "Vortex of Legends" album (Genshin Impact)'],
  },
  {
    date: "2024-11-12",
    changes: ["Guessed songs are no longer available for selection"],
  },
  {
    date: "2024-11-10",
    changes: [
      "After finishing a round, a trackbar will be shown, indicating sample locations and enabling seeking",
    ],
  },
  {
    date: "2024-11-08",
    changes: [
      'Added "Out of Control" album (Honkai: Star Rail)',
      'Added "Honkai: Star Rail" mode',
    ],
  },
  {
    date: "2024-11-07",
    changes: [
      'Added "The Stellar Moments" album (Genshin Impact)',
      "Adjusted styling",
      "Adjusted sampling for very short songs",
    ],
  },
  {
    date: "2024-11-05",
    changes: [
      "Added an ad warning",
      '"Fixed" the sample player breaking occasionally',
      `Added "Jade Moon Upon a Sea of Clouds" album (Genshin Impact)`,
      "Improved styling",
      "Improved sampling",
    ],
  },
  {
    date: "2024-11-04",
    changes: [
      "Songs known to be incorrect are now automatically removed from the song list",
      "Adjusted album data yet again",
      "Adjusted How-To-Play dialog yet again",
    ],
  },
  {
    date: "2024-11-03",
    changes: [
      "Improved player control logic",
      'Added "City of Winds and Idylls" album (Genshin Impact)',
      "Adjusted How-To-Play dialog again",
      "Adjusted album data again",
    ],
  },
  {
    date: "2024-11-02",
    changes: [
      "Adjusted UI layout",
      "Added a navbar and How-To-Play dialog",
      "Improved daily song selection logic",
      "Added endless mode",
      "Adjusted How-To-Play dialog",
      "Adjusted album data",
    ],
  },
  {
    date: "2024-11-01",
    changes: [
      "Initial release",
      "Changed the album data structure - replaced the song pools with individual songs",
      "Added hints appearing after incorrect guesses",
    ],
  },
];

function getChangelogVersion() {
  const latestEntry = history[0];
  return `${latestEntry.date}+${latestEntry.changes.length}`;
}

export default function Changelog() {
  const { state, dispatch } = useStorage();

  const onClose = () => {
    dispatch({
      type: "SET_LAST_CHANGELOG_SEEN",
      payload: getChangelogVersion(),
    });
  };

  return (
    <Dialog
      title="Changelog"
      icon={<FiFileText />}
      onClose={onClose}
      showIndicator={getChangelogVersion() !== state.config.lastChangelogSeen}
    >
      <div>
        {history.map(({ date, changes }) => {
          const lastChangelogDateSeen =
            state.config.lastChangelogSeen.split("+")[0] ?? "";
          const lastChangelogChangesSeen = parseInt(
            state.config.lastChangelogSeen.split("+")[1] ?? "0",
          );
          const highlight =
            date > lastChangelogDateSeen ||
            (date === lastChangelogDateSeen &&
              changes.length !== lastChangelogChangesSeen);

          return (
            <ChangeGroup
              key={date}
              title={date}
              changes={changes}
              highlight={highlight}
            />
          );
        })}
      </div>
    </Dialog>
  );
}

function ChangeGroup({
  title,
  changes,
  highlight,
}: {
  title: string;
  changes: string[];
  highlight: boolean;
}) {
  return (
    <div
      className={`p-4 border-l-2 ${highlight ? "border-l-sky-300 bg-gradient-to-r from-sky-300/15" : "border-l-transparent"}`}
    >
      <h2 className="font-bold text-xl">{title}</h2>
      <ul className="list-disc list-inside">
        {changes.map((change) => (
          <li key={change}>{change}</li>
        ))}
      </ul>
    </div>
  );
}
