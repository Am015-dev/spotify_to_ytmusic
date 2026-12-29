#!/usr/bin/env python3
"""Half-size copies for phones (game.js: L.SMALL): the street paints its surfaces 432 points wide there, so 1024 is only loading time.   python3 live/pack-small.py   -> live/s/
-n pictures hold two square pictures, one over the other: each is made smaller alone, so that they do not run into each other. Same sources and licences as the large ones: data/SOURCES.md, ../film/scan-ground/SOURCES.md (all CC0)."""
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); D, G = H + '/data/', H + '/../film/scan-ground/'; os.makedirs(H + '/s', exist_ok=True); a = b = 0
for d, n in [(D, 'concrete_wall_006'), (G, 'brick_wall_10'), (D, 'worn_plaster_wall'), (G, 'green_metal_rust'), (G, 'rusty_metal_02'), (G, 'asphalt_02'), (D, 'factory_brick'), (G, 'concrete_pavement_02'), (G, 'rusted_shutter'), (G, 'concrete_wall_007'), (G, 'damaged_plaster'), (D, 'aerial_asphalt_01'), (D, 'marks'),
             (G, 'p-metal_trash_can'), (G, 'p-trashbag'), (G, 'p-exterior_aircon_unit'), (G, 'p-fire_hydrant'), (G, 'p-utility_box_02'), (G, 'p-cardboard_box_01'), (G, 'p-wooden_crate_01'), (D, 'p-concrete_road_barrier'), (D, 'cars')]:
    for k in ('', '-c', '-n', '-r'):
        f = f'{n}{k}.webp'
        if not os.path.exists(d + f): continue
        i = Image.open(d + f).convert('RGB'); w, h = i.size; o = Image.new('RGB', (w // 2, h // 2))
        for y in range(0, h, w): o.paste(i.crop((0, y, w, y + w)).resize((w // 2, w // 2), Image.LANCZOS), (0, y // 2))
        o.save(f'{H}/s/{f}', quality=74 if k == '-c' else 70, method=6); a += os.path.getsize(d + f); b += os.path.getsize(f'{H}/s/{f}')
print(a >> 10, 'KB ->', b >> 10, 'KB')
