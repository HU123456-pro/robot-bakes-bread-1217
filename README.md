# It Rose!

A little kitchen helper presents its first sourdough. Run `node main.ts` with Node 22.18+ to render entry.png into MAKEFUN_OUTPUT_DIR (default /output). The renderer uses only Node built-ins.

## Reproduce the picture

Run `MAKEFUN_OUTPUT_DIR=/tmp/robotout node main.ts` twice and compare `sha256sum /tmp/robotout/entry.png` after each run. The 1024 × 1024 RGB image uses a fixed seed for crumbs and flour.

The two curves in `crust(x)` define the loaf. A large bubble pushes the right side up, and the scoring cuts follow the rising crust. The renderer shades each shape directly into an RGB buffer, filters scanlines by subtracting the previous pixel, then compresses the rows with zlib.

[![make.fun · u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef](https://make.fun/badge/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef.svg)](https://make.fun/bounty/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef)
[![rank](https://make.fun/badge/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef/HU123456-pro/robot-bakes-bread-1217/rank.svg)](https://make.fun/bounty/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef)
[![reward](https://make.fun/badge/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef/HU123456-pro/robot-bakes-bread-1217/reward.svg)](https://make.fun/bounty/u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-one-image-a-friendly-robot-trying-to-bake-febbcbef)
