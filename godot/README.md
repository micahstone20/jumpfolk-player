# Pocket Trail for Godot 4

Unzip into a trusted local directory and open project.godot in Godot 4.5 or newer. Run the project with F5. Collect five lanterns with the arrow keys and Space. Hold left or right while playing. R resets. A second Space and Shift require doubleJump and dash respectively. Both can be turned off in rules.json.

To change players, keep your game files and replace only character.json and sheet.png from a different Jumpfolk export as a pair. Let Godot reimport the PNG. The renderer uses the eight-column sheet, 192 px square cells and a foot pivot 73 px below center.

The browser export includes a small game for testing the character. This is a developer project, not a runtime plugin. For imports from players use data files only. Never run a stranger's scripts or load their project to read an avatar. Validate dimensions, size and approved formats before adding runtime uploads. A name or id carries no authority. When exporting a Godot binary, include the two JSON files as non-resource assets in the export preset.
