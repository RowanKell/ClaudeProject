"""GUI overlay module for blocking video content."""

import tkinter as tk
from typing import Tuple, Optional
import threading


class BlackBoxOverlay:
    """Creates a black box overlay over a specified screen region."""

    def __init__(self, region: Tuple[int, int, int, int],
                 color: Tuple[int, int, int] = (0, 0, 0),
                 opacity: float = 1.0):
        """
        Initialize overlay.

        Args:
            region: Tuple (x, y, width, height) for overlay position
            color: RGB color tuple
            opacity: Opacity from 0.0 to 1.0
        """
        self.region = region
        self.color = color
        self.opacity = opacity
        self.window = None
        self.is_visible = False
        self.root = None
        self._thread = None

    def _create_window(self):
        """Create the overlay window (runs in separate thread)."""
        x, y, width, height = self.region

        self.root = tk.Tk()
        self.root.overrideredirect(True)  # Remove window decorations
        self.root.attributes('-topmost', True)  # Always on top
        self.root.attributes('-alpha', self.opacity)  # Set transparency

        # Set window geometry
        self.root.geometry(f"{width}x{height}+{x}+{y}")

        # Set background color
        color_hex = '#{:02x}{:02x}{:02x}'.format(*self.color)
        self.root.configure(bg=color_hex)

        # Add a label with text (optional)
        label = tk.Label(
            self.root,
            text="AD BLOCKED",
            fg="white" if sum(self.color) < 384 else "black",
            bg=color_hex,
            font=("Arial", 24, "bold")
        )
        label.place(relx=0.5, rely=0.5, anchor="center")

        # Start hidden
        self.root.withdraw()

        self.root.mainloop()

    def start(self):
        """Start the overlay window in a separate thread."""
        if self._thread is None or not self._thread.is_alive():
            self._thread = threading.Thread(target=self._create_window, daemon=True)
            self._thread.start()

            # Wait for window to be created
            import time
            timeout = 5
            elapsed = 0
            while self.root is None and elapsed < timeout:
                time.sleep(0.1)
                elapsed += 0.1

    def show(self):
        """Show the overlay."""
        if self.root is not None and not self.is_visible:
            self.root.after(0, self.root.deiconify)
            self.is_visible = True

    def hide(self):
        """Hide the overlay."""
        if self.root is not None and self.is_visible:
            self.root.after(0, self.root.withdraw)
            self.is_visible = False

    def update_region(self, region: Tuple[int, int, int, int]):
        """Update the overlay region."""
        self.region = region
        if self.root is not None:
            x, y, width, height = region
            self.root.after(0, lambda: self.root.geometry(f"{width}x{height}+{x}+{y}"))

    def destroy(self):
        """Destroy the overlay window."""
        if self.root is not None:
            self.root.after(0, self.root.quit)
            self.root = None
            self.is_visible = False


class OverlayManager:
    """Manages overlay creation and lifecycle."""

    def __init__(self):
        self.overlay: Optional[BlackBoxOverlay] = None
        self.current_region = None

    def create_overlay(self, region: Tuple[int, int, int, int],
                      color: Tuple[int, int, int] = (0, 0, 0),
                      opacity: float = 1.0):
        """Create and start an overlay."""
        if self.overlay is not None:
            self.destroy_overlay()

        self.overlay = BlackBoxOverlay(region, color, opacity)
        self.overlay.start()
        self.current_region = region

    def show_overlay(self):
        """Show the overlay."""
        if self.overlay is not None:
            self.overlay.show()

    def hide_overlay(self):
        """Hide the overlay."""
        if self.overlay is not None:
            self.overlay.hide()

    def update_region(self, region: Tuple[int, int, int, int]):
        """Update overlay region."""
        if self.overlay is not None and region != self.current_region:
            self.overlay.update_region(region)
            self.current_region = region

    def destroy_overlay(self):
        """Destroy the overlay."""
        if self.overlay is not None:
            self.overlay.destroy()
            self.overlay = None
            self.current_region = None

    def is_showing(self) -> bool:
        """Check if overlay is currently visible."""
        return self.overlay is not None and self.overlay.is_visible
