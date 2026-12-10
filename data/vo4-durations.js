'use strict';
// how long each voice clip is, in seconds. key = voKey(line) (see src/sound.js), file = vo4/<key>.mp3
// voices: Gemini 3.8 Flash TTS. cleo = Achernar, jess = Leda, mr. pickett = Umbriel. tools/voice-gen.py has every line and its direction
const VO_DUR = {"v142f9id": 0.31, "v19t9118": 1.1, "v1bvf354": 3.48, "v1ck27bq": 1.32, "v1ma8bfe": 1.34, "v1u7nuz0": 0.5, "vb0v40m": 2.18, "veod40h": 1.32, "vr0jzl2": 1.3, "vrn4zft": 1.25, "vsxv77g": 1.06, "vwxuq7p": 0.53};
