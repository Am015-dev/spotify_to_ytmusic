Fixed: PC text floor 16px (root 16px plus px overrides for seats, left/tiles, status, start options, help, story) in carc skin.css.
Fixed: the "Your turn..." clip flag was the hidden screen-reader live region (inline overflow:hidden); now clipped by clip-path, so it no longer counts as clipped.
Status banner on phone already wraps in full (54px tall, two lines); no change needed.
Evidence: contact-sheet pc, phone, and phone 375x553 (includes rv-zoom and menu) all report "no flags" (0 tiny, 0 clipped).
Remaining: not deployed, no visual approval; the PC type bump is untested on tight 1024px layouts beyond the sheet cells.
