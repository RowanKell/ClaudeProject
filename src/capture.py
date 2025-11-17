"""Screen capture module for monitoring video streams."""

import mss
import numpy as np
from PIL import Image
import time
import cv2
from typing import Optional, Tuple, Dict


class ScreenCapture:
    """Handles screen capture for video monitoring."""

    def __init__(self, region: Optional[Tuple[int, int, int, int]] = None):
        """
        Initialize screen capture.

        Args:
            region: Optional tuple (x, y, width, height) for capture region
        """
        self.sct = mss.mss()
        self.region = region
        self.last_frame = None

    def auto_detect_video_region(self) -> Optional[Dict[str, int]]:
        """
        Auto-detect video region by finding areas with rapid changes.
        This looks for the video player area on screen.

        Returns:
            Dictionary with 'left', 'top', 'width', 'height' or None
        """
        print("Auto-detecting video region...")
        print("Please make sure the video is playing...")

        # Capture a few frames and look for motion
        frames = []
        for _ in range(5):
            screenshot = self.sct.grab(self.sct.monitors[1])
            frame = np.array(screenshot)
            frames.append(cv2.cvtColor(frame, cv2.COLOR_BGRA2GRAY))
            time.sleep(0.5)

        # Calculate motion between frames
        motion_map = np.zeros_like(frames[0], dtype=np.float32)
        for i in range(len(frames) - 1):
            diff = cv2.absdiff(frames[i], frames[i + 1])
            motion_map += diff.astype(np.float32)

        motion_map = motion_map / (len(frames) - 1)

        # Threshold to find active regions
        _, binary = cv2.threshold(motion_map.astype(np.uint8), 30, 255, cv2.THRESH_BINARY)

        # Find contours
        contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        if not contours:
            print("Could not auto-detect video region")
            return None

        # Find the largest contour (likely the video)
        largest_contour = max(contours, key=cv2.contourArea)
        x, y, w, h = cv2.boundingRect(largest_contour)

        # Add some padding
        padding = 20
        x = max(0, x - padding)
        y = max(0, y - padding)
        w = min(self.sct.monitors[1]['width'] - x, w + 2 * padding)
        h = min(self.sct.monitors[1]['height'] - y, h + 2 * padding)

        region = {
            'left': x,
            'top': y,
            'width': w,
            'height': h
        }

        print(f"Detected video region: {region}")
        return region

    def capture_frame(self) -> np.ndarray:
        """
        Capture a single frame from the screen.

        Returns:
            numpy array of the captured frame (RGB)
        """
        if self.region:
            monitor = {
                'left': self.region[0],
                'top': self.region[1],
                'width': self.region[2],
                'height': self.region[3]
            }
        else:
            # Try to auto-detect if not set
            detected = self.auto_detect_video_region()
            if detected:
                monitor = detected
                self.region = (detected['left'], detected['top'],
                             detected['width'], detected['height'])
            else:
                # Use full screen
                monitor = self.sct.monitors[1]

        screenshot = self.sct.grab(monitor)
        frame = np.array(screenshot)
        # Convert BGRA to RGB
        frame = cv2.cvtColor(frame, cv2.COLOR_BGRA2RGB)
        self.last_frame = frame
        return frame

    def get_capture_region(self) -> Tuple[int, int, int, int]:
        """
        Get the current capture region.

        Returns:
            Tuple (x, y, width, height)
        """
        if self.region:
            return self.region

        # Return full screen dimensions
        monitor = self.sct.monitors[1]
        return (monitor['left'], monitor['top'], monitor['width'], monitor['height'])

    def save_frame(self, filename: str):
        """Save the last captured frame to file."""
        if self.last_frame is not None:
            img = Image.fromarray(self.last_frame)
            img.save(filename)
            return True
        return False

    def close(self):
        """Clean up resources."""
        self.sct.close()
