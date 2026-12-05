import { useEffect, useState } from "react";
import { DBResult } from "./types";
import { getTodayDateString } from "./utils";

const localApiUrl = "http://localhost:8787/";
const prodApiUrl = "https://hoyo-mixle-server.acors.workers.dev/";

const isDev = import.meta.env?.DEV ?? process.env?.NODE_ENV === "development";
const apiUrl = isDev ? localApiUrl : prodApiUrl;

export async function fetchDailySongs() {
  const todayDateString = getTodayDateString();
  const fetchUrl = new URL(apiUrl);
  fetchUrl.searchParams.append("date", todayDateString);

  try {
    const response = await fetch(fetchUrl);

    if (!response.ok) {
      console.error("Failed to fetch daily songs");
      return null;
    }

    const data = (await response.json()) as DBResult;

    if (data.length === 0) {
      console.error("No daily songs available");
      return null;
    }

    return data[0];
  } catch {
    return null;
  }
}

let history: DBResult | null = null;
let historyPromise: Promise<Response> | null = null;

async function getHistory() {
  if (history !== null) {
    return history;
  }

  if (historyPromise === null) {
    const fetchUrl = new URL(apiUrl);
    fetchUrl.searchParams.append("all", "true");
    historyPromise = fetch(fetchUrl);
  }

  const response = await historyPromise;
  if (!response.ok) {
    throw new Error();
  }
  history = (await response.clone().json()) as DBResult;
  historyPromise = null;

  return history;
}

export function useHistory(doFetch: boolean): {
  data: DBResult | null;
  pending: boolean;
  error: Error | null;
} {
  const [data, setData] = useState<DBResult | null>(null);
  const [pending, setPending] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let ignore = false;
    if (doFetch) {
      setPending(true);
      getHistory()
        .then(() => {
          if (!ignore) setData(history);
        })
        .catch(() => {
          if (!ignore)
            setError(new Error("Failed to fetch history. Try again later."));
        })
        .finally(() => {
          if (!ignore) setPending(false);
        });
    }
    return () => {
      ignore = true;
    };
  }, [doFetch]);

  return { data, pending, error };
}
