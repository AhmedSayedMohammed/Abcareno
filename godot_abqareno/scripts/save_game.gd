class_name SaveGame
extends RefCounted

const SAVE_PATH := "user://save.cfg"
const SECTION := "progress"
const FIRST_LEVEL := "res://scenes/level_1.tscn"

static var pending_continue: bool = false


static func save_progress(scene_path: String, checkpoint_pos: Vector2 = Vector2.ZERO, has_checkpoint: bool = false, section_title: String = "") -> void:
	if scene_path == "":
		return
	var cfg := ConfigFile.new()
	cfg.set_value(SECTION, "scene_path", scene_path)
	cfg.set_value(SECTION, "has_checkpoint", has_checkpoint)
	cfg.set_value(SECTION, "checkpoint_x", checkpoint_pos.x)
	cfg.set_value(SECTION, "checkpoint_y", checkpoint_pos.y)
	cfg.set_value(SECTION, "section_title", section_title)
	cfg.save(SAVE_PATH)


static func load_progress() -> Dictionary:
	var cfg := ConfigFile.new()
	if cfg.load(SAVE_PATH) != OK:
		return {}
	var scene_path: String = String(cfg.get_value(SECTION, "scene_path", ""))
	if scene_path == "" or not ResourceLoader.exists(scene_path):
		return {}
	var has_cp: bool = bool(cfg.get_value(SECTION, "has_checkpoint", false))
	var cx: float = float(cfg.get_value(SECTION, "checkpoint_x", 0.0))
	var cy: float = float(cfg.get_value(SECTION, "checkpoint_y", 0.0))
	var title: String = String(cfg.get_value(SECTION, "section_title", ""))
	return {
		"scene_path": scene_path,
		"has_checkpoint": has_cp,
		"checkpoint_pos": Vector2(cx, cy),
		"section_title": title,
	}


static func has_resumable_save() -> bool:
	var data := load_progress()
	if data.is_empty():
		return false
	return String(data["scene_path"]) != FIRST_LEVEL or bool(data["has_checkpoint"])


static func clear_save() -> void:
	pending_continue = false
	if FileAccess.file_exists(SAVE_PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(SAVE_PATH))
