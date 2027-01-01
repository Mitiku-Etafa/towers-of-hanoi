import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  getGameSession,
  getHint,
  jumpToMove,
  moveDisk,
  redoMove,
  saveGameProgress,
  startGame,
  undoMove,
} from "../api/gameApi";
import {
  playAiMoveSound,
  playClickSound,
  playInvalidSound,
  playMoveSound,
} from "../utils/sound";

import Button from "../components/common/Button";
import Loading from "../components/common/Loading";
import AiPlayerControls from "../components/game/AiPlayerControls";
import Controls from "../components/game/Controls";
import GameBoard from "../components/game/GameBoard";
import GameInfo from "../components/game/GameInfo";
import MoveHistory from "../components/game/MoveHistory";
import ReplayControls from "../components/game/ReplayControls";
import WinModal from "../components/game/WinModal";

const TOWER_NAMES = ["Tower A", "Tower B", "Tower C"];

const PRESET_DIFFICULTIES = [
  { value: 3, label: "Easy (3)" },
  { value: 4, label: "Medium (4)" },
  { value: 5, label: "Hard (5)" },
  { value: 6, label: "Expert (6)" },
];

const AI_SPEED_DELAY = {
  slow: 900,
  normal: 450,
  fast: 180,
};

function clampDisks(value) {
  if (!Number.isFinite(value)) return 3;
  return Math.min(10, Math.max(3, Math.trunc(value)));
}

function buildTowersAtStep(diskCount, moves, step) {
  const towers = [
    Array.from({ length: diskCount }, (_, idx) => diskCount - idx),
    [],
    [],
  ];
  const limit = Math.min(step, moves.length);
  for (let i = 0; i < limit; i += 1) {
    const [src, dst] = moves[i];
    if (towers[src]?.length) {
      const disk = towers[src].pop();
      towers[dst].push(disk);
    }
  }
  return towers;
}

export default function Game() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlDisks = Number(searchParams.get("disks"));
  const urlSessionId = Number(searchParams.get("sessionId"));
  const initialDisks =
    urlDisks >= 3 && urlDisks <= 10 ? Math.trunc(urlDisks) : 3;

  const [game, setGame] = useState(null);
  const [selectedTower, setSelectedTower] = useState(null);
  const [error, setError] = useState(null);
  const [hint, setHint] = useState(null);
  const [won, setWon] = useState(false);

  const [difficulty, setDifficulty] = useState(initialDisks);
  const [customDisks, setCustomDisks] = useState(initialDisks);
  const [showCustom, setShowCustom] = useState(initialDisks > 6);
  const [time, setTime] = useState(0);

  // AI Player state
  const [aiStatus, setAiStatus] = useState("idle"); // "idle" | "running" | "paused"
  const [aiSpeed, setAiSpeed] = useState("normal");
  const [aiHighlight, setAiHighlight] = useState(null);
  const [aiMessage, setAiMessage] = useState("");

  // Replay Mode state
  const [replayActive, setReplayActive] = useState(false);
  const [replayMoves, setReplayMoves] = useState([]);
  const [replayStep, setReplayStep] = useState(0);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState("normal");
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const gameRef = useRef(game);
  const timeRef = useRef(time);
  const aiStatusRef = useRef(aiStatus);
  const aiStepBusyRef = useRef(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    timeRef.current = time;
  }, [time]);

  useEffect(() => {
    aiStatusRef.current = aiStatus;
  }, [aiStatus]);

  const stopAi = useCallback(() => {
    setAiStatus("idle");
    setAiHighlight(null);
    setAiMessage("");
  }, []);

  const exitReplay = useCallback(() => {
    setReplayActive(false);
    setReplayPlaying(false);
    setReplayMoves([]);
    setReplayStep(0);
  }, []);

  const createGame = useCallback(
    async (diskCount = difficulty) => {
      try {
        stopAi();
        exitReplay();
        setError(null);
        setHint(null);
        setWon(false);
        setSelectedTower(null);
        setTime(0);

        const data = await startGame(diskCount);
        setGame(data);
        setDifficulty(data.disk_count);
        setCustomDisks(data.disk_count);
        setShowCustom(data.disk_count > 6);
        setSearchParams(
          { disks: String(data.disk_count), sessionId: String(data.id) },
          { replace: true }
        );
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to start game.");
      }
    },
    [difficulty, exitReplay, setSearchParams, stopAi]
  );

  const loadSavedSession = useCallback(
    async (sessionId) => {
      try {
        stopAi();
        exitReplay();
        setError(null);
        setHint(null);
        setSelectedTower(null);

        const data = await getGameSession(sessionId);
        setGame(data);
        setDifficulty(data.disk_count);
        setCustomDisks(data.disk_count);
        setShowCustom(data.disk_count > 6);
        setTime(data.elapsed_time || 0);
        setWon(data.status === "COMPLETED");
        setSearchParams(
          { disks: String(data.disk_count), sessionId: String(data.id) },
          { replace: true }
        );
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Could not load saved game; starting a new session."
        );
        await createGame(initialDisks);
      }
    },
    [createGame, exitReplay, initialDisks, setSearchParams, stopAi]
  );

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    if (urlSessionId > 0) {
      loadSavedSession(urlSessionId);
    } else {
      createGame(initialDisks);
    }
  }, [createGame, initialDisks, loadSavedSession, urlSessionId]);

  // Periodically auto-save elapsed time while game is in progress
  useEffect(() => {
    if (!game?.id || won || replayActive) return;

    const interval = setInterval(() => {
      if (timeRef.current > 0) {
        saveGameProgress(game.id, timeRef.current).catch(() => {});
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [game?.id, replayActive, won]);

  const selectDifficulty = (nextDisks, isCustomMode = false) => {
    const validDisks = clampDisks(nextDisks);
    setShowCustom(isCustomMode);
    setCustomDisks(validDisks);
    createGame(validDisks);
  };

  const executeMove = useCallback(async (source, destination, isAi = false) => {
    const currentGame = gameRef.current;
    if (!currentGame) return null;

    try {
      setError(null);
      setHint(null);
      const updated = await moveDisk(
        currentGame.id,
        source,
        destination,
        timeRef.current
      );
      setGame(updated);
      if (isAi) {
        playAiMoveSound();
      } else {
        playMoveSound();
      }
      setLiveAnnouncement(
        `Moved disk from ${TOWER_NAMES[source]} to ${TOWER_NAMES[destination]}. Move count ${updated.move_count}.`
      );

      if (updated.status === "COMPLETED") {
        setWon(true);
        setAiStatus("idle");
        setAiHighlight(null);
        setLiveAnnouncement("Puzzle solved!");
      }

      return updated;
    } catch (err) {
      playInvalidSound();
      const msg = err.response?.data?.detail || "Invalid move.";
      setError(msg);
      setLiveAnnouncement(msg);
      return null;
    } finally {
      setSelectedTower(null);
    }
  }, []);

  async function handleTowerClick(index) {
    if (won || aiStatus === "running" || replayActive) return;

    if (selectedTower === null) {
      if (!game.towers[index]?.length) {
        return;
      }
      setError(null);
      setSelectedTower(index);
      return;
    }

    if (selectedTower === index) {
      setSelectedTower(null);
      return;
    }

    await executeMove(selectedTower, index);
  }

  async function handleDragMove(source, destination) {
    if (won || aiStatus === "running" || replayActive) return;
    await executeMove(source, destination);
  }

  async function handleUndo() {
    if (aiStatus === "running" || replayActive) return;
    try {
      stopAi();
      setError(null);
      setHint(null);
      const updated = await undoMove(game.id);
      setGame(updated);
      setWon(updated.status === "COMPLETED");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to undo move.");
    }
  }

  async function handleRedo() {
    if (aiStatus === "running" || replayActive) return;
    try {
      stopAi();
      setError(null);
      setHint(null);
      const updated = await redoMove(game.id);
      setGame(updated);
      setWon(updated.status === "COMPLETED");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to redo move.");
    }
  }

  async function handleHint() {
    if (won || aiStatus === "running" || replayActive) return;
    try {
      setError(null);
      const data = await getHint(game.id);
      setHint(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to get hint.");
    }
  }

  async function handleJumpToMove(moveIndex) {
    if (aiStatus === "running") return;
    try {
      stopAi();
      exitReplay();
      setError(null);
      setHint(null);
      const updated = await jumpToMove(game.id, moveIndex);
      setGame(updated);
      setWon(updated.status === "COMPLETED");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to jump to move.");
    }
  }

  function startReplay(startStep = 0) {
    if (!game) return;
    stopAi();
    const fullMoves = [
      ...(game.history || []),
      ...[...(game.redo_stack || [])].reverse(),
    ];
    if (fullMoves.length === 0) return;

    setHint(null);
    setSelectedTower(null);
    setReplayMoves(fullMoves);
    setReplayStep(Math.min(startStep, fullMoves.length));
    setReplayActive(true);
    setReplayPlaying(true);
  }

  const runSingleAiMove = useCallback(async () => {
    const currentGame = gameRef.current;
    if (
      !currentGame ||
      currentGame.status === "COMPLETED" ||
      aiStepBusyRef.current
    ) {
      return false;
    }

    aiStepBusyRef.current = true;
    try {
      const hintData = await getHint(currentGame.id);
      if (!hintData?.next_move) {
        setAiStatus("idle");
        setAiHighlight(null);
        setAiMessage("");
        return false;
      }

      const [source, destination] = hintData.next_move;
      const sourceStack = currentGame.towers[source] || [];
      const movingDisk = sourceStack[sourceStack.length - 1];

      setAiHighlight({ source, destination, disk: movingDisk });
      setAiMessage(
        `Moving Disk ${movingDisk} from ${TOWER_NAMES[source]} → ${TOWER_NAMES[destination]}`
      );

      const highlightPause = Math.min(
        240,
        Math.floor(AI_SPEED_DELAY[aiSpeed] * 0.45)
      );
      await new Promise((resolve) => setTimeout(resolve, highlightPause));

      if (gameRef.current?.id !== currentGame.id) {
        return false;
      }

      const updated = await executeMove(source, destination, true);
      setAiHighlight(null);

      if (!updated || updated.status === "COMPLETED") {
        setAiStatus("idle");
        setAiMessage("");
        return false;
      }

      return true;
    } catch (err) {
      setError(err.response?.data?.detail || "AI move failed.");
      setAiStatus("idle");
      setAiHighlight(null);
      return false;
    } finally {
      aiStepBusyRef.current = false;
    }
  }, [aiSpeed, executeMove]);

  useEffect(() => {
    if (aiStatus !== "running" || won || replayActive) return;

    let cancelled = false;
    const delay = AI_SPEED_DELAY[aiSpeed];

    const timer = setTimeout(async () => {
      if (cancelled || aiStatusRef.current !== "running") return;
      await runSingleAiMove();
    }, delay);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [aiStatus, aiSpeed, game?.move_count, won, replayActive, runSingleAiMove]);

  // Replay Mode auto-playback timer
  useEffect(() => {
    if (!replayActive || !replayPlaying) return;
    if (replayStep >= replayMoves.length) {
      setReplayPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setReplayStep((prev) => Math.min(replayMoves.length, prev + 1));
    }, AI_SPEED_DELAY[replaySpeed]);

    return () => clearTimeout(timer);
  }, [replayActive, replayPlaying, replayStep, replayMoves.length, replaySpeed]);

  const replayTowers = useMemo(() => {
    if (!replayActive || !game) return null;
    return buildTowersAtStep(game.disk_count, replayMoves, replayStep);
  }, [replayActive, game, replayMoves, replayStep]);

  const replayStepHighlight = useMemo(() => {
    if (!replayActive || replayStep <= 0) return null;
    const move = replayMoves[replayStep - 1];
    if (!move) return null;
    return { source: move[0], destination: move[1] };
  }, [replayActive, replayMoves, replayStep]);

  const hintHighlight = useMemo(() => {
    if (!hint?.next_move || replayActive) return null;
    return {
      source: hint.next_move[0],
      destination: hint.next_move[1],
      disk: hint.disk,
    };
  }, [hint, replayActive]);

  // Keyboard accessibility controls (1/2/3 or A/B/C for towers, Z Undo, Y Redo, H Hint)
  useEffect(() => {
    function handleKeyDown(e) {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "select" || tag === "textarea") return;
      if (!gameRef.current || replayActive || aiStatusRef.current === "running") return;

      const key = e.key.toLowerCase();
      if (key === "1" || key === "a") {
        playClickSound();
        handleTowerClick(0);
      } else if (key === "2" || key === "b") {
        playClickSound();
        handleTowerClick(1);
      } else if (key === "3" || key === "c") {
        playClickSound();
        handleTowerClick(2);
      } else if (key === "z" || key === "u") {
        handleUndo();
      } else if (key === "y") {
        handleRedo();
      } else if (key === "h") {
        handleHint();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  if (!game) {
    return <Loading />;
  }

  const previewMinMoves = 2 ** customDisks - 1;
  const displayedTowers = replayActive ? replayTowers : game.towers;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-5 shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                Towers of Hanoi
              </h1>
              <span className="rounded-full border border-indigo-400/25 bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-200">
                Session #{game.id}
              </span>
            </div>
            <p className="mt-1 text-sm text-indigo-200/75">
              Drag the top disk onto a valid tower or click two towers to move.
              Progress saves automatically after every move.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PRESET_DIFFICULTIES.map((preset) => {
              const active = !showCustom && difficulty === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => selectDifficulty(preset.value, false)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer sm:text-sm ${
                    active
                      ? "bg-amber-400 text-slate-950 shadow-md"
                      : "border border-indigo-300/20 bg-[#221c4d]/80 text-indigo-100 hover:bg-[#2c2563]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowCustom((prev) => !prev)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer sm:text-sm ${
                showCustom || difficulty > 6
                  ? "bg-indigo-500 text-white shadow-md"
                  : "border border-indigo-300/20 bg-[#221c4d]/80 text-indigo-100 hover:bg-[#2c2563]"
              }`}
            >
              Custom (3–10)
            </button>
          </div>
        </div>

        {(showCustom || difficulty > 6) && (
          <div className="flex flex-col gap-3 rounded-xl border border-indigo-400/20 bg-[#120e30] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <label
                htmlFor="custom-disks"
                className="text-sm font-semibold text-white whitespace-nowrap"
              >
                Custom Disks:{" "}
                <span className="text-amber-400">{customDisks}</span>
              </label>

              <input
                id="custom-disks"
                type="range"
                min={3}
                max={10}
                value={customDisks}
                onChange={(e) => setCustomDisks(Number(e.target.value))}
                className="w-full max-w-xs accent-amber-400 cursor-pointer"
              />

              <span className="text-xs text-indigo-200/80">
                Estimated minimum:{" "}
                <strong className="text-amber-300">
                  {previewMinMoves.toLocaleString()} moves
                </strong>
              </span>
            </div>

            <Button
              variant="primary"
              onClick={() => selectDifficulty(customDisks, true)}
              className="px-4 py-2 text-xs sm:text-sm"
            >
              Start {customDisks}-Disk Game
            </Button>
          </div>
        )}
      </div>

      <GameInfo
        moves={replayActive ? replayStep : game.move_count}
        diskCount={game.disk_count}
        remainingOptimalMoves={game.remaining_optimal_moves}
        time={time}
        setTime={setTime}
        paused={won || replayActive}
      />

      {error && (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-200">
          {error}
        </div>
      )}

      {hint?.next_move && !replayActive && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-sm font-medium text-indigo-100">
          <span>
            💡{" "}
            <strong className="text-amber-300">
              {hint.explanation ||
                `Move Disk ${hint.disk ?? ""} from ${
                  TOWER_NAMES[hint.next_move[0]]
                } to ${TOWER_NAMES[hint.next_move[1]]}.`}
            </strong>
          </span>
          <span className="text-xs text-indigo-200/80">
            Remaining optimal path cost:{" "}
            <strong className="text-white">{hint.remaining_path_cost}</strong>{" "}
            {hint.remaining_path_cost === 1 ? "move" : "moves"}
          </span>
        </div>
      )}

      {replayActive && (
        <ReplayControls
          currentStep={replayStep}
          totalSteps={replayMoves.length}
          isPlaying={replayPlaying}
          speed={replaySpeed}
          onChangeSpeed={setReplaySpeed}
          onTogglePlay={() => {
            if (replayStep >= replayMoves.length) {
              setReplayStep(0);
              setReplayPlaying(true);
            } else {
              setReplayPlaying((prev) => !prev);
            }
          }}
          onStepBackward={() => {
            setReplayPlaying(false);
            setReplayStep((prev) => Math.max(0, prev - 1));
          }}
          onStepForward={() => {
            setReplayPlaying(false);
            setReplayStep((prev) => Math.min(replayMoves.length, prev + 1));
          }}
          onSeek={(step) => {
            setReplayPlaying(false);
            setReplayStep(step);
          }}
          onExit={exitReplay}
        />
      )}

      <GameBoard
        towers={displayedTowers}
        diskCount={game.disk_count}
        selectedTower={replayActive ? null : selectedTower}
        disabled={won || aiStatus === "running" || replayActive}
        aiHighlight={replayActive ? replayStepHighlight : aiHighlight}
        hintHighlight={hintHighlight}
        onTowerClick={handleTowerClick}
        onMoveDisk={handleDragMove}
        onInvalidDrop={(msg) => {
          playInvalidSound();
          setError(msg);
          setLiveAnnouncement(msg);
        }}
      />

      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      <p className="text-center text-[11px] text-indigo-200/55 theme-text-secondary">
        Keyboard shortcuts: <kbd className="rounded bg-white/10 px-1.5 py-0.5">1</kbd>{" "}
        <kbd className="rounded bg-white/10 px-1.5 py-0.5">2</kbd>{" "}
        <kbd className="rounded bg-white/10 px-1.5 py-0.5">3</kbd> (or A/B/C) select towers •{" "}
        <kbd className="rounded bg-white/10 px-1.5 py-0.5">Z</kbd> Undo •{" "}
        <kbd className="rounded bg-white/10 px-1.5 py-0.5">Y</kbd> Redo •{" "}
        <kbd className="rounded bg-white/10 px-1.5 py-0.5">H</kbd> Hint
      </p>

      {!replayActive && (
        <>
          <Controls
            undo={handleUndo}
            redo={handleRedo}
            onHint={handleHint}
            onRestart={() => createGame(difficulty)}
            disabled={aiStatus === "running"}
          />

          <AiPlayerControls
            aiStatus={aiStatus}
            speed={aiSpeed}
            onChangeSpeed={setAiSpeed}
            onNextMove={() => {
              setAiStatus("idle");
              runSingleAiMove();
            }}
            onAutoSolve={() => {
              setSelectedTower(null);
              setHint(null);
              setAiStatus("running");
            }}
            onPause={() => setAiStatus("paused")}
            onResume={() => {
              setSelectedTower(null);
              setHint(null);
              setAiStatus("running");
            }}
            disabled={won}
            aiMessage={aiMessage}
          />
        </>
      )}

      <MoveHistory
        history={game.history || []}
        redoStack={game.redo_stack || []}
        currentMoveIndex={replayActive ? replayStep : game.history?.length || 0}
        onJumpToMove={handleJumpToMove}
        onReplayFromMove={(step) => startReplay(step)}
        disabled={aiStatus === "running"}
      />

      {won && !replayActive && (
        <WinModal
          moves={game.move_count}
          optimalMoves={2 ** game.disk_count - 1}
          diskCount={game.disk_count}
          time={time}
          onRestart={() => createGame(difficulty)}
          onReplay={() => startReplay(0)}
        />
      )}
    </div>
  );
}
