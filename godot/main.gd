extends Node2D

# The game owns physics and move permissions. The exported files supply art and requests.
const Ground := 425.0
var player := AnimatedSprite2D.new()
var profile: Dictionary
var moves: Array[String] = []
var message := ""
var jumps := 0
var vy := 0.0
var facing := 1
var boost := 0.0
var wait := 0.0
var points: Array[Vector2] = []
var ready_to_play := false
var allowed: Array = []

func _ready() -> void:
    add_child(player)
    var rules = JSON.parse_string(FileAccess.get_file_as_string("res://rules.json"))
    if typeof(rules) == TYPE_DICTIONARY and typeof(rules.get("allowed")) == TYPE_ARRAY:
        allowed = rules.allowed
    if not load_player("res://character.json", "res://sheet.png"):
        message = "Invalid player bundle. Use the two files from a Jumpfolk export."
        push_error(message)
        return
    ready_to_play = true
    reset()
    print("Loaded Jumpfolk player ", profile.id, " / enabled ", moves, " / frames ", player.sprite_frames.get_frame_count("run"))

func load_player(card: String, sprite: String) -> bool:
    var file := FileAccess.open(card, FileAccess.READ)
    if not file or file.get_length() > 8192:
        return false
    var c = JSON.parse_string(file.get_as_text())
    if typeof(c) != TYPE_DICTIONARY or c.get("format") != "jumpfolk/1":
        return false
    if typeof(c.get("name")) != TYPE_STRING or c.name.length() > 24 or c.name.strip_edges().is_empty() or typeof(c.get("id")) != TYPE_STRING or c.id.length() > 64:
        return false
    if typeof(c.get("skills")) != TYPE_ARRAY or c.skills.size() > 3:
        return false
    if not ResourceLoader.exists(sprite):
        return false
    var tex := load(sprite) as Texture2D
    if not tex or tex.get_size() != Vector2(1536, 768):
        return false
    var frames := SpriteFrames.new()
    frames.remove_animation("default")
    var actions := ["idle", "run", "jump", "cheer"]
    for row in 4:
        var clip: String = actions[row]
        frames.add_animation(clip)
        frames.set_animation_speed(clip, [5, 16, 6, 12][row])
        frames.set_animation_loop(clip, true)
        for i in 8:
            var part := AtlasTexture.new()
            part.atlas = tex
            part.region = Rect2(192 * i, 192 * row, 192, 192)
            frames.add_frame(clip, part)
    player.sprite_frames = frames
    player.offset.y = -73
    player.scale = Vector2(0.73, 0.73)
    moves.clear()
    for move in ["dash","doubleJump"]:
        if allowed.has(move) and c.skills.has(move):
            moves.append(move)
    profile = c
    return true

func reset() -> void:
    player.position = Vector2(90, Ground)
    vy = 0
    wait = 0
    boost = 0
    jumps = 0
    points.assign([Vector2(190,370),Vector2(320,255),Vector2(480,370),Vector2(640,255),Vector2(800,370)])
    player.play("idle")
    message = "Move with left and right. Space jumps. R restarts."
    queue_redraw()

func try_jump() -> void:
    if jumps == 0 or (jumps == 1 and moves.has("doubleJump")):
        jumps += 1
        vy = -645

func try_dash() -> void:
    if wait <= 0 and moves.has("dash"):
        boost = 0.17
        wait = 1.5

func _unhandled_key_input(event: InputEvent) -> void:
    if not ready_to_play or not event.is_pressed() or event.is_echo():
        return
    if event.keycode == KEY_R:
        reset()
    if event.keycode == KEY_SPACE or event.keycode == KEY_UP:
        try_jump()
    if event.keycode == KEY_SHIFT:
        try_dash()

func _physics_process(delta: float) -> void:
    if not ready_to_play or points.is_empty():
        return
    var axis := Input.get_axis("ui_left","ui_right")
    if axis != 0:
        facing = int(sign(axis))
    wait -= delta
    boost -= delta
    player.position.x = clampf(player.position.x + (facing * 760 if boost > 0 else axis * 285) * delta, 48, 912)
    vy += 1540 * delta
    player.position.y += vy * delta
    if player.position.y >= Ground:
        player.position.y = Ground
        vy = 0
        jumps = 0
    player.flip_h = facing < 0
    player.play("jump" if jumps else ("run" if axis or boost > 0 else "idle"))
    for p in points.duplicate():
        if (player.position - Vector2(0,53)).distance_to(p) < 45:
            points.erase(p)
    if points.is_empty():
        player.play("cheer")
        message = "All five lanterns lit! Press R to play again."
    queue_redraw()

func _draw() -> void:
    var font := ThemeDB.fallback_font
    draw_rect(Rect2(0,0,960,540), Color("21203e"))
    draw_circle(Vector2(799,120),76,Color("ffeaad"))
    draw_circle(Vector2(770,92),71,Color("21203e"))
    for i in 45:
        draw_circle(Vector2((i * 219) % 954, 116 + (i * 137) % 274), 1.9,Color("ffe2aa"))
    for i in 7:
        draw_circle(Vector2(i * 170, 510 if i % 2 else 460),170,Color("354b68"))
    draw_rect(Rect2(0,425,960,115),Color("142835"))
    draw_rect(Rect2(0,425,960,8),Color("5ed9be"))
    for p in points:
        draw_circle(p,25,Color("ffe78040"))
        draw_circle(p,14,Color("ffbd48"))
        draw_circle(p - Vector2(3,4),6,Color("fffbc3"))
    draw_string(font,Vector2(35,53),"Pocket Trail   /   "+str(5-points.size())+" of 5",-1,-1,32)
    draw_string(font,Vector2(35,92),message,-1,890,20)
    if ready_to_play:
        var skill_names := PackedStringArray()
        if moves.has("dash"):
            skill_names.append("Shift to dash")
        if moves.has("doubleJump"):
            skill_names.append("Space twice for double jump")
        draw_string(font, Vector2(35,495), profile.name + "   /   " + ("Base moves" if skill_names.is_empty() else "   /   ".join(skill_names)),-1,890,20)

