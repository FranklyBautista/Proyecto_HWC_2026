extends Control
## Menú de inicio: título y los botones Jugar, Récords y Salir.

@onready var fondo: ColorRect = $Fondo
@onready var titulo: Label = $Centro/Caja/Titulo
@onready var subtitulo: Label = $Centro/Caja/Subtitulo
@onready var jugar: Button = $Centro/Caja/Jugar
@onready var records: Button = $Centro/Caja/Records
@onready var salir: Button = $Centro/Caja/Salir


func _ready() -> void:
	# Colores de la paleta global.
	fondo.color = Game.COLOR_FONDO
	titulo.add_theme_color_override("font_color", Game.COLOR_ACENTO)
	subtitulo.add_theme_color_override("font_color", Game.COLOR_TEXTO_SUAVE)
	for boton in [jugar, records, salir]:
		Game.estilizar_boton(boton)

	# Cada botón avisa con la señal "pressed" cuando se pulsa.
	jugar.pressed.connect(Game.nueva_partida)
	salir.pressed.connect(get_tree().quit)

	# "Jugar" tiene el foco: Enter o Espacio lo activan sin usar el ratón.
	jugar.grab_focus()
