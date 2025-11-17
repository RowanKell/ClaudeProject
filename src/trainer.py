"""Training mode for collecting labeled data."""

import os
import time
from pathlib import Path
from datetime import datetime
import tkinter as tk
from tkinter import ttk
from typing import Optional
import threading

from .capture import ScreenCapture


class TrainingMode:
    """Interactive training mode for collecting labeled screenshots."""

    def __init__(self, data_dir: str = "data/training", capture_interval: float = 1.0):
        """
        Initialize training mode.

        Args:
            data_dir: Directory to save training data
            capture_interval: Seconds between captures
        """
        self.data_dir = Path(data_dir)
        self.capture_interval = capture_interval
        self.capturer = None
        self.is_running = False

        # Create directories
        self.game_dir = self.data_dir / "game"
        self.ad_dir = self.data_dir / "ads"
        self.game_dir.mkdir(parents=True, exist_ok=True)
        self.ad_dir.mkdir(parents=True, exist_ok=True)

        # Stats
        self.game_count = len(list(self.game_dir.glob("*.jpg")))
        self.ad_count = len(list(self.ad_dir.glob("*.jpg")))

        # GUI
        self.root = None
        self.status_label = None
        self.game_label = None
        self.ad_label = None

    def create_gui(self):
        """Create the training mode GUI."""
        self.root = tk.Tk()
        self.root.title("Sports Ad Blocker - Training Mode")
        self.root.geometry("400x300")
        self.root.attributes('-topmost', True)

        # Title
        title = tk.Label(
            self.root,
            text="Training Mode",
            font=("Arial", 16, "bold")
        )
        title.pack(pady=10)

        # Instructions
        instructions = tk.Label(
            self.root,
            text="Watch the game and label frames as they appear:\n"
                 "Press 'G' for Game footage\n"
                 "Press 'A' for Ad footage\n"
                 "Press 'S' to skip frame\n"
                 "Press 'Q' to quit",
            justify="left",
            font=("Arial", 10)
        )
        instructions.pack(pady=10)

        # Stats frame
        stats_frame = tk.LabelFrame(self.root, text="Collected Data", font=("Arial", 12, "bold"))
        stats_frame.pack(pady=10, padx=20, fill="both")

        self.game_label = tk.Label(
            stats_frame,
            text=f"Game frames: {self.game_count}",
            font=("Arial", 11)
        )
        self.game_label.pack(pady=5)

        self.ad_label = tk.Label(
            stats_frame,
            text=f"Ad frames: {self.ad_count}",
            font=("Arial", 11)
        )
        self.ad_label.pack(pady=5)

        # Status
        self.status_label = tk.Label(
            self.root,
            text="Status: Ready",
            font=("Arial", 10),
            fg="green"
        )
        self.status_label.pack(pady=10)

        # Bind keys
        self.root.bind('g', lambda e: self.label_current_frame('game'))
        self.root.bind('G', lambda e: self.label_current_frame('game'))
        self.root.bind('a', lambda e: self.label_current_frame('ad'))
        self.root.bind('A', lambda e: self.label_current_frame('ad'))
        self.root.bind('s', lambda e: self.skip_frame())
        self.root.bind('S', lambda e: self.skip_frame())
        self.root.bind('q', lambda e: self.stop())
        self.root.bind('Q', lambda e: self.stop())

        # Button frame
        button_frame = tk.Frame(self.root)
        button_frame.pack(pady=10)

        tk.Button(
            button_frame,
            text="Game (G)",
            command=lambda: self.label_current_frame('game'),
            width=10,
            bg="#4CAF50",
            fg="white"
        ).pack(side="left", padx=5)

        tk.Button(
            button_frame,
            text="Ad (A)",
            command=lambda: self.label_current_frame('ad'),
            width=10,
            bg="#f44336",
            fg="white"
        ).pack(side="left", padx=5)

        tk.Button(
            button_frame,
            text="Skip (S)",
            command=self.skip_frame,
            width=10
        ).pack(side="left", padx=5)

        self.current_frame = None
        self.last_capture_time = 0

    def update_status(self, message: str, color: str = "black"):
        """Update status label."""
        if self.status_label:
            self.status_label.config(text=f"Status: {message}", fg=color)

    def update_stats(self):
        """Update statistics labels."""
        if self.game_label:
            self.game_label.config(text=f"Game frames: {self.game_count}")
        if self.ad_label:
            self.ad_label.config(text=f"Ad frames: {self.ad_count}")

    def label_current_frame(self, label: str):
        """
        Save current frame with label.

        Args:
            label: 'game' or 'ad'
        """
        if self.current_frame is None:
            self.update_status("No frame to label", "orange")
            return

        # Generate filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        filename = f"{label}_{timestamp}.jpg"

        # Save to appropriate directory
        if label == "game":
            filepath = self.game_dir / filename
            self.game_count += 1
        else:
            filepath = self.ad_dir / filename
            self.ad_count += 1

        self.capturer.save_frame(str(filepath))

        self.update_status(f"Saved as {label}", "green")
        self.update_stats()

        # Clear current frame to force new capture
        self.current_frame = None

    def skip_frame(self):
        """Skip current frame without labeling."""
        self.current_frame = None
        self.update_status("Skipped", "blue")

    def capture_loop(self):
        """Main capture loop."""
        while self.is_running:
            current_time = time.time()

            # Capture at specified interval
            if current_time - self.last_capture_time >= self.capture_interval:
                if self.current_frame is None:  # Only capture if previous was labeled
                    try:
                        self.current_frame = self.capturer.capture_frame()
                        self.last_capture_time = current_time
                        self.update_status("Frame captured - waiting for label", "orange")
                    except Exception as e:
                        self.update_status(f"Error: {e}", "red")

            time.sleep(0.1)

    def start(self):
        """Start training mode."""
        print("\n" + "="*50)
        print("TRAINING MODE")
        print("="*50)
        print(f"Game frames collected: {self.game_count}")
        print(f"Ad frames collected: {self.ad_count}")
        print("\nStarting capture...")
        print("Use the GUI window to label frames.")
        print("="*50 + "\n")

        # Initialize capturer
        self.capturer = ScreenCapture()

        # Auto-detect video region
        print("Please start playing the video...")
        time.sleep(2)
        region_dict = self.capturer.auto_detect_video_region()

        if region_dict:
            region = (region_dict['left'], region_dict['top'],
                     region_dict['width'], region_dict['height'])
            self.capturer.region = region

        # Start capture loop in background
        self.is_running = True
        capture_thread = threading.Thread(target=self.capture_loop, daemon=True)
        capture_thread.start()

        # Create and run GUI
        self.create_gui()
        self.root.mainloop()

    def stop(self):
        """Stop training mode."""
        self.is_running = False

        print("\n" + "="*50)
        print("TRAINING MODE STOPPED")
        print("="*50)
        print(f"Total game frames: {self.game_count}")
        print(f"Total ad frames: {self.ad_count}")
        print(f"\nData saved to: {self.data_dir}")
        print("="*50 + "\n")

        if self.root:
            self.root.quit()
            self.root.destroy()

        if self.capturer:
            self.capturer.close()


def run_training_mode(config: dict):
    """
    Run training mode with configuration.

    Args:
        config: Configuration dictionary
    """
    training_config = config.get('training', {})
    data_dir = training_config.get('data_dir', 'data/training')
    capture_interval = training_config.get('capture_interval', 1.0)

    trainer = TrainingMode(data_dir, capture_interval)
    trainer.start()
