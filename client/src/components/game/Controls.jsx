import Button from "../common/Button";

export default function Controls({ undo, redo, onHint, onRestart }) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      <Button variant="secondary" onClick={undo}>
        Undo
      </Button>

      <Button variant="secondary" onClick={redo}>
        Redo
      </Button>

      {onHint && (
        <Button variant="accent" onClick={onHint}>
          💡 Hint
        </Button>
      )}

      {onRestart && (
        <Button variant="primary" onClick={onRestart}>
          New Game
        </Button>
      )}
    </div>
  );
}
