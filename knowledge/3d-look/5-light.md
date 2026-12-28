# 5. Light
## How the example does it
Path tracing: per pixel 64 rays at 64 moments, up to 3 bounces; smooth skins (roughness under 0.25) follow the mirror ray, rough ones ask the lamps directly. 40,000 lamps in cells of 20 m; at each point about 10 are tried and one is chosen by its brightness there, then one shadow ray. Bright strays are cut off (light above 9 after the first bounce), a denoiser cleans with the help of colour and direction of the surface.
**We do not copy that into a phone.** What we take are the decisions:
## Decisions that make the mood
1. **Many small lamps, no big one.** Street lamps on some streets warm (sodium), on others cold; signs, shop fronts, head and tail lamps, blue under the flying cars. No moon, no general light.
2. **Lamps have a size and a direction:** street lamps shine down in a wide cone, head lamps in a narrow one (cos 0.82 to 0.97), signs are areas.
3. **The hero lights itself:** its roof sign warms its own roof, its flames warm its tail.
4. **Extra warm glow near the ground** for the bounces nobody calculates: walls get 0.30/0.21/0.23 at the street, 0.11/0.11/0.17 up at 170 m. Warm below, blue above.
5. **Damp air:** density 0.003 a metre, thinner with height (130 m); every near lamp makes a halo in it, more towards the light (forward scattering 0.62). Far houses dissolve: depth without blur.
6. **Hits are lamps too:** for 0.2 to 0.4 s a warm light stands at the real contact point and flickers.
7. **Flashing** never faster than 1.25 a second, two cars out of step.
## Light in the page, cheap to rich
| Step | What | Where |
|---|---|---|
| a | base x (few coloured lamps, falling off with distance) + glow by height | phone |
| b | mirrors of the still set: look into a kept picture with the mirror ray, blurred by roughness (see `back()` in the demo) | phone and laptop |
| c | shadow maps for 1 or 2 lamps, contact shadow under every piece | both |
| d | while nothing moves: move lamps and rays a little each picture and ADD UP 24 to 200 pictures | laptop, phone maybe |
| e | real path tracing in the shader over a small list of shapes | laptop, still board only, on trial |
Step d is the cheapest way to "film": soft shadows, smooth edges, glossy mirrors, soft focus come out of the same simple shader. The demo adds up 24.
