from app.game.engine import GameEngine

game = GameEngine(3)

game.move_disk(0, 2)
game.move_disk(0, 1)

print(game.get_state())

game.undo_move()

print(game.get_state())

game.redo_move()

print(game.get_state())

print(game.get_available_moves())

print(game.get_statistics())