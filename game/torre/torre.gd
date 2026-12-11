extends Control
## Torre provisional: muestra el piso y el puntaje.
## Aquí irá la pelea (Fase 2). Mientras tanto, dos teclas de prueba:
##   Espacio = suma 100 puntos      Esc = perder la partida

const PUNTOS_POR_PRUEBA := 100

@onready var fondo: ColorRect = $Fondo
@onready var piso: Label = $Piso
@onready var puntaje: Label = $Puntaje
@onready var ayuda: Label = $Ayuda


func _ready() -> void:
	fondo.color = Game.COLOR_FONDO
	piso.add_theme_color_override("font_color", Game.COLOR_ACENTO)
	puntaje.add_theme_color_override("font_color", Game.COLOR_TEXTO)
	ayuda.add_theme_color_override("font_color", Game.COLOR_TEXTO_SUAVE)
	_actualizar_puntaje()


## Godot llama a esta función con cada tecla pulsada que nadie más usó.
func _unhandled_input(evento: InputEvent) -> void:
	if not (evento is InputEventKey and evento.pressed and not evento.echo):
		return
	if evento.keycode == KEY_SPACE:
		Game.puntaje += PUNTOS_POR_PRUEBA
		_actualizar_puntaje()
	elif evento.keycode == KEY_ESCAPE:
		Game.ir_a(Game.ESCENA_GAMEOVER)


func _actualizar_puntaje() -> void:
	puntaje.text = "Puntaje: %d" % Game.puntaje
