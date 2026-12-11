extends Control
## Game over: muestra el puntaje final y permite reiniciar o volver al menú.

@onready var fondo: ColorRect = $Fondo
@onready var titulo: Label = $Centro/Caja/Titulo
@onready var puntaje: Label = $Centro/Caja/Puntaje
@onready var reiniciar: Button = $Centro/Caja/Reiniciar
@onready var menu: Button = $Centro/Caja/Menu


func _ready() -> void:
	fondo.color = Game.COLOR_FONDO
	titulo.add_theme_color_override("font_color", Game.COLOR_ACENTO)
	puntaje.add_theme_color_override("font_color", Game.COLOR_TEXTO)
	puntaje.text = "Puntaje: %d" % Game.puntaje
	for boton in [reiniciar, menu]:
		Game.estilizar_boton(boton)

	reiniciar.pressed.connect(Game.nueva_partida)
	menu.pressed.connect(Game.ir_a.bind(Game.ESCENA_MENU))

	# "Reiniciar" tiene el foco: pulsar Enter vuelve a empezar al instante.
	reiniciar.grab_focus()
