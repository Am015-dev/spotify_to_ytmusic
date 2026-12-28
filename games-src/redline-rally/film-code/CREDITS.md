# Credits
All code, models, materials, signs and light in this folder are our own. No textures, no models from elsewhere, no engine, no library.
- Way of working and ideas (everything a function of time, layered wet materials, rooms behind panes, rings in puddles, lamps drawn by lot, weight from springs, grey preview with picture numbers): learned from "Cab 9 Chase" by ezjones, MIT licence, https://github.com/ezjones/cab-9-chase. The code here is newly written for WebGL2, but some short formulas follow the example closely (mirror strength of the water film `coatF`, layering of puddles, rings and rooms in materials.js), so its licence is kept below.
- Published formulas: pcg3d hash (Jarzynski and Olano 2020), PCG random numbers (O'Neill), GGX reflection (Walter et al. 2007), resampled light choice (Talbot et al. 2005), Moeller-Trumbore ray and triangle.
- Track, spaces, corner lines, car colours: ../src/data.js and ../src/track.js of our own game.

## Licence of the example
```
MIT License

Copyright (c) 2026 Ez Jones

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
