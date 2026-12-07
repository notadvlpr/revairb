# RevAirb

A real-time **Spectral Cloud, Freeze & Scale-Quantized Shimmer Reverb** built in [Cmajor](https://cmajor.dev/).

This effect was derived directly from the spectral resynthesis architecture of my **Pad Lock** synthesizer, adapted into a live 4096-point FFT/IFFT processor with a 64-frame spectral feedback ring, phase-decorrelated stereo overlap-add synthesis, and real-time harmonic scale quantization. Generated with **Gemini 4 Hydrogen**.

## Features

* **Spectral Cloud & Freeze:** Capture and smear live incoming audio across a 64-frame spectral buffer with adjustable **Decay**, **Diffusion**, **Pre-Delay** (`0–100 ms`), **Tilt / Damp**, **Stereo Width**, and an instant **Freeze** toggle.
* **Pitch-Shifted Shimmer Feedback:** Regenerate spectral frames pitched by `-12`, `-7`, `+5`, `+7`, or `+12` semitones via the **Shimmer** and interval controls.
* **Scale-Quantized Tail (Spectral Autotune):** Constrain reverb partials to a chosen root and scale (8 scales) in real time using **Off**, **Snap**, or **Delete** modes, paired with **Retune**, **HF Protect**, and **Sub Clean** controls.
* **Live Waterfall Visualizer:** Compact real-time spectral history display in the bottom bar (which also doubles as a horizontal drag scrub for **Pre-Delay**).

## How to Use

1. **Download Cmajor:** Install the Cmajor tools/plugin from [cmajor.dev](https://cmajor.dev/) (or the Cmajor extension in VS Code).
2. **Download the code:** Clone this repository or download and unzip the release files (keep `RevAirb.cmajorpatch`, `RevAirb.cmajor`, and `index.js` in the same folder).
3. **Load the patch:** Open `RevAirb.cmajorpatch` in Cmajor or load it as an audio effect inside the Cmajor plugin in your host/DAW.

## Known Limitations & Notes

* **Shimmer engine:** The current bin-interpolation shimmer feedback is a first-pass implementation and is slated for a complete redesign.
* **Visuals & UI:** The current interface and logo are a result of my creative bankrupcy and are due for a proper visual overhaul (alongside shared Cmajor wrapper window/drag quirks).
* **Cmajor wrapper format:** Shipped as a raw Cmajor patch rather than a compiled native plugin binary, so standard VST3/CLAP host integration features depend on the Cmajor wrapper.
* The code is full of typical for AI weird terms, technobabble or general verbosity.

## Roadmap

* Completely redesign the shimmer engine behavior and pitch-shifting architecture.
* Overhaul the UI design and logo.
* Make bin count count editable
* Export and ship native **VST3** and **CLAP** builds in a future release.

## License

MIT