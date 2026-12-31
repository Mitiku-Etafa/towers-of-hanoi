import api from "./axios";

export const getLeaderboard = async () => {
    const response = await api.get(
        "/scores/leaderboard"
    );

    return response.data;
};