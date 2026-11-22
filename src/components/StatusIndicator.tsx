import { ServerStatus } from "../types";
import { useServerStatus } from "../utils";

const statusMessages: Record<ServerStatus, string> = {
  online: "Daily songs available. All seems fine.",
  offline: "Pseudo-daily songs available. Refresh or try again later.",
  unknown: "Checking the status...",
};

const statusColors: Record<ServerStatus, string> = {
  online: "bg-green-400",
  offline: "bg-rose-400",
  unknown: "bg-gray-400",
};

export default function StatusIndicator() {
  const serverStatus = useServerStatus();

  return (
    <div
      className={`rounded-full w-full h-2 ${statusColors[serverStatus]}`}
      title={statusMessages[serverStatus]}
    ></div>
  );
}
