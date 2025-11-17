"""Main application for Sports Ad Blocker."""

import time
import yaml
import argparse
from pathlib import Path
from typing import Optional

from .capture import ScreenCapture
from .detector import AdDetector
from .overlay import OverlayManager
from .audio import AudioController
from .trainer import run_training_mode


class SportsAdBlocker:
    """Main application class for Sports Ad Blocker."""

    def __init__(self, config_path: str = "config.yaml"):
        """
        Initialize the ad blocker.

        Args:
            config_path: Path to configuration file
        """
        # Load configuration
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)

        # Initialize components
        self.capturer = None
        self.detector = None
        self.overlay_manager = None
        self.audio_controller = None

        # State
        self.is_running = False
        self.ad_detected = False
        self.last_check_time = 0
        self.consecutive_ad_frames = 0
        self.consecutive_game_frames = 0

        # Configuration
        self.fps = self.config['capture']['fps']
        self.check_interval = 1.0 / self.fps

        # Thresholds
        self.ad_threshold = 2  # Consecutive frames to confirm ad
        self.game_threshold = 2  # Consecutive frames to confirm game

    def initialize(self):
        """Initialize all components."""
        print("Initializing Sports Ad Blocker...")

        # Initialize screen capture
        region = self.config['capture'].get('region')
        if region:
            region = tuple(region)

        self.capturer = ScreenCapture(region=region)

        # Auto-detect video region if not specified
        if not region:
            print("\nAuto-detecting video region...")
            print("Please make sure a video is playing in your browser...")
            time.sleep(2)

            detected = self.capturer.auto_detect_video_region()
            if detected:
                region = (detected['left'], detected['top'],
                         detected['width'], detected['height'])
                self.capturer.region = region
            else:
                print("Could not auto-detect video region. Using full screen.")
                region = self.capturer.get_capture_region()

        # Initialize ML detector
        model_config = self.config['model']
        self.detector = AdDetector(
            model_path=model_config['path'],
            confidence_threshold=model_config['confidence_threshold'],
            input_size=tuple(model_config['input_size'])
        )

        # Initialize overlay
        self.overlay_manager = OverlayManager()
        overlay_config = self.config['overlay']
        self.overlay_manager.create_overlay(
            region=region,
            color=tuple(overlay_config['color']),
            opacity=overlay_config['opacity']
        )

        # Initialize audio controller
        audio_config = self.config['audio']
        self.audio_controller = AudioController(
            mute_method=audio_config['mute_method']
        )

        print("Initialization complete!")
        print(f"Monitoring region: {region}")
        print(f"Check interval: {self.check_interval:.2f}s ({self.fps} FPS)")
        print(f"Model: {model_config['path']}")
        print("")

    def handle_ad_detected(self):
        """Handle ad detection."""
        if not self.ad_detected:
            print("⚠️  AD DETECTED - Blocking...")
            self.ad_detected = True

            # Show overlay
            self.overlay_manager.show_overlay()

            # Mute audio
            self.audio_controller.mute()

    def handle_game_resumed(self):
        """Handle game resuming."""
        if self.ad_detected:
            print("✓ Game resumed - Unblocking...")
            self.ad_detected = False

            # Hide overlay
            self.overlay_manager.hide_overlay()

            # Unmute audio
            time.sleep(self.config['audio'].get('unmute_delay', 0.5))
            self.audio_controller.unmute()

    def detection_loop(self):
        """Main detection loop."""
        print("Starting detection loop...")
        print("Press Ctrl+C to stop\n")

        try:
            while self.is_running:
                current_time = time.time()

                # Check at specified interval
                if current_time - self.last_check_time >= self.check_interval:
                    self.last_check_time = current_time

                    # Capture frame
                    try:
                        frame = self.capturer.capture_frame()

                        # Detect ad
                        is_ad, confidence = self.detector.detect(frame)

                        # Update consecutive frame counters
                        if is_ad:
                            self.consecutive_ad_frames += 1
                            self.consecutive_game_frames = 0
                        else:
                            self.consecutive_game_frames += 1
                            self.consecutive_ad_frames = 0

                        # Make decision based on consecutive frames
                        if self.consecutive_ad_frames >= self.ad_threshold:
                            self.handle_ad_detected()

                        if self.consecutive_game_frames >= self.game_threshold:
                            self.handle_game_resumed()

                        # Debug output
                        status = "AD" if is_ad else "GAME"
                        blocking = "🔴 BLOCKING" if self.ad_detected else "🟢 PLAYING"
                        print(f"[{status}] Confidence: {confidence:.2f} | {blocking} | "
                              f"Ad frames: {self.consecutive_ad_frames} | "
                              f"Game frames: {self.consecutive_game_frames}", end='\r')

                    except Exception as e:
                        print(f"\nError capturing/processing frame: {e}")

                # Small sleep to prevent excessive CPU usage
                time.sleep(0.01)

        except KeyboardInterrupt:
            print("\n\nStopping detection loop...")

    def start(self):
        """Start the ad blocker."""
        self.initialize()
        self.is_running = True
        self.detection_loop()

    def stop(self):
        """Stop the ad blocker."""
        self.is_running = False

        print("\nCleaning up...")

        # Clean up components
        if self.overlay_manager:
            self.overlay_manager.destroy_overlay()

        if self.audio_controller and self.ad_detected:
            self.audio_controller.unmute()

        if self.capturer:
            self.capturer.close()

        print("Sports Ad Blocker stopped.")


def train_model(config_path: str):
    """Train the ML model."""
    with open(config_path, 'r') as f:
        config = yaml.safe_load(f)

    training_data_path = config['training']['data_dir']
    model_path = config['model']['path']

    print("Training model...")
    print(f"Training data: {training_data_path}")
    print(f"Output model: {model_path}")

    model_config = config['model']
    detector = AdDetector(
        model_path=model_path,
        input_size=tuple(model_config['input_size'])
    )

    detector.create_simple_model(training_data_path, model_path)
    print("Training complete!")


def main():
    """Main entry point."""
    parser = argparse.ArgumentParser(
        description="Sports Ad Blocker - ML-based ad detection and blocking"
    )
    parser.add_argument(
        '--config',
        default='config.yaml',
        help='Path to configuration file'
    )
    parser.add_argument(
        '--mode',
        choices=['detect', 'train', 'collect'],
        default='detect',
        help='Operating mode: detect (run ad blocker), train (train model), collect (collect training data)'
    )

    args = parser.parse_args()

    # Ensure config exists
    if not Path(args.config).exists():
        print(f"Error: Config file not found: {args.config}")
        return

    try:
        if args.mode == 'detect':
            # Run ad blocker
            blocker = SportsAdBlocker(args.config)
            blocker.start()
            blocker.stop()

        elif args.mode == 'train':
            # Train model
            train_model(args.config)

        elif args.mode == 'collect':
            # Run training data collection
            with open(args.config, 'r') as f:
                config = yaml.safe_load(f)
            run_training_mode(config)

    except KeyboardInterrupt:
        print("\nInterrupted by user")
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()


if __name__ == '__main__':
    main()
