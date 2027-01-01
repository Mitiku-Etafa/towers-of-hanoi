import api from "./axios";

export const startGame = async (diskCount) => {
  const response = await api.post("/game/start", {
    disk_count: diskCount,
  });
  return response.data;
};

export const getGameSession = async (sessionId) => {
  const response = await api.get(`/game/${sessionId}`);
  return response.data;
};

export const listSavedSessions = async (status = "IN_PROGRESS") => {
  const response = await api.get("/game/sessions", {
    params: { status },
  });
  return response.data;
};

export const saveGameProgress = async (sessionId, elapsedTime) => {
  const response = await api.patch(`/game/${sessionId}/save`, {
    elapsed_time: elapsedTime,
  });
  return response.data;
};

export const deleteGameSession = async (sessionId) => {
  const response = await api.delete(`/game/${sessionId}`);
  return response.data;
};

export const moveDisk = async (
  sessionId,
  source,
  destination,
  elapsedTime = null
) => {
  const payload = { source, destination };
  if (elapsedTime !== null && elapsedTime !== undefined) {
    payload.elapsed_time = elapsedTime;
  }

  const response = await api.post(`/game/${sessionId}/move`, payload);
  return response.data;
};

export const undoMove = async (sessionId) => {
  const response = await api.post(`/game/${sessionId}/undo`);
  return response.data;
};

export const redoMove = async (sessionId) => {
  const response = await api.post(`/game/${sessionId}/redo`);
  return response.data;
};

export const jumpToMove = async (sessionId, moveIndex) => {
  const response = await api.post(`/game/${sessionId}/jump/${moveIndex}`);
  return response.data;
};

export const getHint = async (sessionId) => {
  const response = await api.get(`/game/${sessionId}/hint`);
  return response.data;
};

export const getSolution = async (sessionId) => {
  const response = await api.get(`/game/${sessionId}/solve`);
  return response.data;
};

export const getUserStats = async () => {
  const response = await api.get("/game/stats");
  return response.data;
};
