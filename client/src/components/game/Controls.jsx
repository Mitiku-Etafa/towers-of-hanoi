import Button from "../common/Button";

export default function Controls({
  undo,
  redo,
  onHint,
  onRestart,
  disabled = false,
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
      <Button variant="secondary" onClick={undo} disabled={disabled}>
        Undo
      </Button>

      <Button variant="secondary" onClick={redo} disabled={disabled}>
        Redo
      </Button>

      {onHint && (
        <Button variant="accent" onClick={onHint} disabled={disabled}>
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
