import api from "./axios";

export const getLeaderboard = async ({
  scope = "global",
  period = "all",
  diskCount = null,
  limit = 10,
} = {}) => {
  const endpoint =
    scope === "personal" ? "/scores/personal" : "/scores/leaderboard";
  const params = { period, limit };
  if (diskCount) {
    params.disk_count = diskCount;
  }

  const response = await api.get(endpoint, { params });
  return response.data;
};
