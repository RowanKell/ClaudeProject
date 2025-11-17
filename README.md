# Sports Ad Blocker

A machine learning-based ad blocker specifically designed for sports streaming. Automatically detects and blocks ads during live sports games using computer vision and ML, placing a black overlay over the video and muting audio during ad breaks.

## Features

- **Automatic Ad Detection**: Uses ML to distinguish between game footage and advertisements
- **Visual Blocking**: Places a black box overlay over ads in real-time
- **Audio Muting**: Automatically mutes audio during ads (supports system-wide or browser-specific muting)
- **Multi-Sport Support**: Works with baseball, football, basketball, and other sports
- **Training Mode**: Easy-to-use interface for collecting and labeling training data
- **Background Operation**: Runs unobtrusively while you watch games in your browser
- **Ubuntu Native**: Optimized for Ubuntu with PulseAudio support

## Requirements

- Ubuntu 18.04 or later
- Python 3.8+
- PulseAudio (usually pre-installed on Ubuntu)
- A modern web browser

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ClaudeProject
```

### 2. Install Python Dependencies

```bash
pip install -r requirements.txt
```

Or using a virtual environment (recommended):

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Install System Dependencies

```bash
# Install PulseAudio utilities (if not already installed)
sudo apt-get update
sudo apt-get install pulseaudio pulseaudio-utils

# Install additional dependencies for screen capture
sudo apt-get install python3-tk python3-dev
```

## Quick Start

### Step 1: Collect Training Data

Before the ad blocker can work effectively, you need to collect some training data:

```bash
python3 sports-ad-blocker.py --mode collect
```

This will:
1. Open a GUI window for labeling frames
2. Auto-detect the video region in your browser
3. Capture frames every second for you to label

**How to use:**
- Start playing a sports game in your browser
- Press **G** when game footage is showing
- Press **A** when an ad is playing
- Press **S** to skip a frame
- Press **Q** to quit

**Tip:** Collect at least 50-100 frames of each type (game and ads) for good results. The more data you collect, the better the accuracy.

### Step 2: Train the Model

Once you've collected enough data:

```bash
python3 sports-ad-blocker.py --mode train
```

This will train a CNN model on your labeled data and save it to `models/ad_detector.h5`.

### Step 3: Run the Ad Blocker

Now you're ready to block ads:

```bash
python3 sports-ad-blocker.py --mode detect
```

The ad blocker will:
1. Auto-detect the video region
2. Monitor the video stream
3. Automatically detect and block ads
4. Unmute and remove the overlay when the game resumes

Press **Ctrl+C** to stop.

## Configuration

Edit `config.yaml` to customize behavior:

```yaml
# Screen capture settings
capture:
  fps: 2  # How many times per second to check for ads (lower = less CPU)
  region: null  # Auto-detect, or set [x, y, width, height]

# ML Model settings
model:
  confidence_threshold: 0.7  # Higher = more strict ad detection
  input_size: [224, 224]  # Don't change unless retraining

# Overlay settings
overlay:
  color: [0, 0, 0]  # RGB color (black)
  opacity: 1.0  # 0.0 to 1.0

# Audio settings
audio:
  mute_method: "tab"  # "tab" for browser only, "system" for all audio
  unmute_delay: 0.5  # Seconds to wait before unmuting

# Training mode
training:
  data_dir: "data/training"
  capture_interval: 1.0  # Seconds between captures
```

## How It Works

### Architecture

1. **Screen Capture** (`src/capture.py`): Uses `mss` library to capture frames from the screen, with automatic video region detection using motion analysis.

2. **ML Detection** (`src/detector.py`):
   - Uses a CNN (Convolutional Neural Network) to classify frames as "game" or "ad"
   - Falls back to heuristic detection if no model is trained
   - Analyzes visual features like borders, color saturation, and text regions

3. **Overlay System** (`src/overlay.py`):
   - Uses Tkinter to create a transparent, always-on-top window
   - Positioned exactly over the video region
   - Shows "AD BLOCKED" message

4. **Audio Control** (`src/audio.py`):
   - Uses PulseAudio (`pactl`) to control audio
   - Can mute specific browser tabs or system-wide
   - Automatically detects browser audio streams

5. **Main Loop** (`src/main.py`):
   - Captures frames at configured FPS
   - Runs ML detection on each frame
   - Uses consecutive frame counting to avoid false positives
   - Coordinates overlay and audio muting

### Machine Learning Model

The default model is a simple CNN with:
- 3 convolutional layers with max pooling
- Dropout for regularization
- 2-class classification (game vs ad)
- Input: 224x224 RGB images
- Output: Confidence scores for each class

## Usage Tips

### Improving Accuracy

1. **Collect diverse training data**: Include different types of ads and various game situations
2. **Balance your dataset**: Collect similar amounts of game and ad frames
3. **Adjust confidence threshold**: Lower if missing ads, higher if false positives
4. **Re-train periodically**: Ads change over time, so collect new data and re-train

### Troubleshooting

**Ad blocker not detecting ads:**
- Collect more training data
- Lower the confidence threshold in config.yaml
- Check that the video region is correctly detected

**Audio not muting:**
- Ensure PulseAudio is running: `pulseaudio --check`
- Try changing mute_method to "system" in config.yaml
- Check audio controls: `pactl list sink-inputs`

**Overlay not showing:**
- Check that the video region is correct
- Make sure your window manager supports always-on-top windows
- Try running with `sudo` (not recommended, but useful for testing)

**High CPU usage:**
- Lower the FPS in config.yaml (try 1-2 FPS)
- Use a smaller input_size for the model (requires retraining)

**False positives (blocking game footage):**
- Collect more training data of game footage
- Increase confidence_threshold in config.yaml
- Increase ad_threshold in the code (requires editing src/main.py)

## Project Structure

```
ClaudeProject/
├── README.md                   # This file
├── requirements.txt            # Python dependencies
├── config.yaml                 # Configuration file
├── sports-ad-blocker.py        # Main CLI entry point
├── src/
│   ├── __init__.py
│   ├── main.py                 # Main application logic
│   ├── capture.py              # Screen capture module
│   ├── detector.py             # ML detection module
│   ├── overlay.py              # GUI overlay system
│   ├── audio.py                # Audio control (PulseAudio)
│   └── trainer.py              # Training data collection
├── data/
│   └── training/
│       ├── game/               # Game footage screenshots
│       └── ads/                # Ad screenshots
└── models/
    └── ad_detector.h5          # Trained ML model (created after training)
```

## Advanced Usage

### Manual Video Region

If auto-detection doesn't work, manually specify the region in `config.yaml`:

```yaml
capture:
  region: [100, 200, 1280, 720]  # [x, y, width, height]
```

To find your video region:
1. Take a screenshot: `gnome-screenshot -i`
2. Open in image viewer and note the coordinates
3. Update config.yaml

### Custom Model Architecture

Edit `src/detector.py` in the `create_simple_model` method to experiment with different architectures:

```python
# Example: Deeper network
model = keras.Sequential([
    layers.Input(shape=(self.input_size[0], self.input_size[1], 3)),
    layers.Conv2D(32, 3, activation='relu'),
    layers.MaxPooling2D(),
    layers.Conv2D(64, 3, activation='relu'),
    layers.MaxPooling2D(),
    layers.Conv2D(128, 3, activation='relu'),
    layers.MaxPooling2D(),
    layers.Conv2D(256, 3, activation='relu'),  # Additional layer
    layers.MaxPooling2D(),
    layers.Flatten(),
    layers.Dropout(0.5),
    layers.Dense(256, activation='relu'),  # Larger dense layer
    layers.Dropout(0.5),
    layers.Dense(2, activation='softmax')
])
```

### Running in Background

To run the ad blocker in the background:

```bash
nohup python3 sports-ad-blocker.py --mode detect > adblocker.log 2>&1 &
```

To stop:
```bash
pkill -f sports-ad-blocker.py
```

## Limitations

- Only works on Ubuntu (or other Linux with PulseAudio)
- Requires training data for each streaming service/sport combination
- May have false positives/negatives depending on training data quality
- Works best with full-screen video
- CPU usage increases with higher FPS settings

## Future Improvements

- [ ] Support for other Linux distributions
- [ ] Pre-trained models for popular sports/streaming services
- [ ] GPU acceleration for ML inference
- [ ] Browser extension integration
- [ ] Support for multiple monitors
- [ ] Audio fingerprinting for ad detection
- [ ] Transfer learning from pre-trained models
- [ ] Automatic training data collection based on user feedback

## License

MIT License - See LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Disclaimer

This tool is for personal use only. Please respect the terms of service of streaming platforms you use. This project is for educational purposes and to demonstrate ML-based content detection.
