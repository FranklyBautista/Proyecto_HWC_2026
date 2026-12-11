extends Node
## Estado global de Capi (autoload "Game").
## Guarda el puntaje de la partida, la paleta de colores y es el único
## sitio desde el que se cambia de escena.

# --- Paleta (azul noche con acentos naranja). Cámbiala aquí y se ve en todo el juego.
const COLOR_FONDO := Color("0b1530")
const COLOR_PANEL := Color("16254d")
const COLOR_ACENTO := Color("f08a24")
const COLOR_TEXTO := Color("e8eefc")
const COLOR_TEXTO_SUAVE := Color("8fa3d6")

# --- Rutas de las escenas, para no repetir textos por el código.
const ESCENA_MENU := "res://game/menu/menu.tscn"
const ESCENA_TORRE := "res://game/torre/torre.tscn"
const ESCENA_GAMEOVER := "res://game/gameover/gameover.tscn"

## Puntaje de la partida en curso.
var puntaje: int = 0


## Cambia a otra escena. Todas las pantallas usan esta función.
func ir_a(ruta: String) -> void:
	get_tree().change_scene_to_file(ruta)


## Empieza una partida desde cero: puntaje en 0 y entra a la torre.
func nueva_partida() -> void:
	puntaje = 0
	ir_a(ESCENA_TORRE)


## Da a un botón el estilo del juego (fondo azul, borde naranja al enfocarlo).
func estilizar_boton(boton: Button) -> void:
	boton.add_theme_color_override("font_color", COLOR_TEXTO)
	boton.add_theme_color_override("font_focus_color", COLOR_FONDO)
	boton.add_theme_color_override("font_hover_color", COLOR_FONDO)
	boton.add_theme_color_override("font_disabled_color", COLOR_TEXTO_SUAVE)
	boton.add_theme_font_size_override("font_size", 22)
	boton.add_theme_stylebox_override("normal", _caja(COLOR_PANEL))
	boton.add_theme_stylebox_override("hover", _caja(COLOR_ACENTO))
	boton.add_theme_stylebox_override("focus", _caja(COLOR_ACENTO))
	boton.add_theme_stylebox_override("pressed", _caja(COLOR_ACENTO))
	boton.add_theme_stylebox_override("disabled", _caja(COLOR_PANEL.darkened(0.3)))


func _caja(color: Color) -> StyleBoxFlat:
	var caja := StyleBoxFlat.new()
	caja.bg_color = color
	caja.set_corner_radius_all(8)
	caja.set_content_margin_all(10)
	return caja
