import api from "./axios";

export const startGame = async (diskCount) => {
    const response = await api.post("/game/start", {
        disk_count: diskCount,
    });

    return response.data;
};

export const moveDisk = async (
    sessionId,
    source,
    destination
) => {
    const response = await api.post(
        `/game/${sessionId}/move`,
        {
            source,
            destination,
        }
    );

    return response.data;
};

export const undoMove = async (sessionId) => {
    const response = await api.post(
        `/game/${sessionId}/undo`
    );

    return response.data;
};

export const redoMove = async (sessionId) => {
    const response = await api.post(
        `/game/${sessionId}/redo`
    );

    return response.data;
};

export const getHint = async (sessionId) => {
    const response = await api.get(
        `/game/${sessionId}/hint`
    );

    return response.data;
};