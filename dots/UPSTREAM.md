Copied from https://github.com/cuSTEMized/Connect-The-Dots-Generator (MIT, see license.md),
commit 208dcd8c785dd614068f64f962307c44a9721c23.

index.html keeps the generator's script and its example drawing. Changed for maze-builder:
the controls are laid out with this project's styles instead of Bootstrap, jQuery is no
longer loaded (the file input is bound directly), paths and lines are looked up inside the
drawing only, and the sliders redraw while they are dragged.
The example drawing of a dog was replaced by Christmas drawings (pictures/), which are
drawn for this project, with buttons to pick one, and the sheet got a Christmas frame.
The three show/hide buttons were replaced by one choice, dots only or with lines; the
outline itself is never shown, and the lines are never printed.
Each Christmas drawing is a single line (the path with the class "route"; pictures/make.py
draws them). The page puts a dot on every corner of the line and spreads the rest evenly, as
many as the Number of points slider says. The show/hide buttons became one Show lines checkbox.
PNG and JPG uploads are added: trace.js (written for this project) finds the outline of the
main shape and turns it into one line, with the picture faintly behind it until switched off.
