"""Audio control module for Ubuntu."""

import subprocess
import re
from typing import Optional, List


class AudioController:
    """Controls audio muting on Ubuntu using PulseAudio."""

    def __init__(self, mute_method: str = "system"):
        """
        Initialize audio controller.

        Args:
            mute_method: "system" for system-wide mute, "tab" for browser tab (if supported)
        """
        self.mute_method = mute_method
        self.was_muted = False
        self.original_volume = None
        self.browser_sink = None

    def get_default_sink(self) -> Optional[str]:
        """Get the default audio sink."""
        try:
            result = subprocess.run(
                ['pactl', 'info'],
                capture_output=True,
                text=True,
                check=True
            )

            for line in result.stdout.split('\n'):
                if 'Default Sink:' in line:
                    return line.split(':', 1)[1].strip()

            return None
        except subprocess.CalledProcessError:
            print("Error getting default sink. Is PulseAudio installed?")
            return None
        except FileNotFoundError:
            print("pactl command not found. Please install PulseAudio utilities.")
            return None

    def get_sink_inputs(self) -> List[dict]:
        """Get list of active audio streams (sink inputs)."""
        try:
            result = subprocess.run(
                ['pactl', 'list', 'sink-inputs'],
                capture_output=True,
                text=True,
                check=True
            )

            inputs = []
            current_input = {}

            for line in result.stdout.split('\n'):
                line = line.strip()

                if line.startswith('Sink Input #'):
                    if current_input:
                        inputs.append(current_input)
                    current_input = {'id': line.split('#')[1]}

                elif 'application.name' in line:
                    match = re.search(r'"([^"]+)"', line)
                    if match:
                        current_input['app'] = match.group(1)

                elif 'application.process.binary' in line:
                    match = re.search(r'"([^"]+)"', line)
                    if match:
                        current_input['binary'] = match.group(1)

                elif 'Mute:' in line:
                    current_input['muted'] = 'yes' in line.lower()

            if current_input:
                inputs.append(current_input)

            return inputs

        except (subprocess.CalledProcessError, FileNotFoundError):
            return []

    def find_browser_sink(self) -> Optional[str]:
        """Find the sink input for a browser."""
        inputs = self.get_sink_inputs()

        # Common browser binary names
        browsers = ['firefox', 'chrome', 'chromium', 'brave', 'opera', 'edge']

        for inp in inputs:
            binary = inp.get('binary', '').lower()
            app = inp.get('app', '').lower()

            for browser in browsers:
                if browser in binary or browser in app:
                    return inp.get('id')

        return None

    def mute_system(self):
        """Mute system audio."""
        sink = self.get_default_sink()
        if not sink:
            print("Could not find default sink")
            return

        try:
            # Check if already muted
            result = subprocess.run(
                ['pactl', 'get-sink-mute', sink],
                capture_output=True,
                text=True,
                check=True
            )
            self.was_muted = 'yes' in result.stdout.lower()

            # Mute
            subprocess.run(
                ['pactl', 'set-sink-mute', sink, '1'],
                check=True,
                capture_output=True
            )
            print("System audio muted")

        except subprocess.CalledProcessError as e:
            print(f"Error muting system audio: {e}")

    def unmute_system(self):
        """Unmute system audio."""
        # Only unmute if it wasn't muted before
        if self.was_muted:
            return

        sink = self.get_default_sink()
        if not sink:
            return

        try:
            subprocess.run(
                ['pactl', 'set-sink-mute', sink, '0'],
                check=True,
                capture_output=True
            )
            print("System audio unmuted")
        except subprocess.CalledProcessError as e:
            print(f"Error unmuting system audio: {e}")

    def mute_browser(self):
        """Mute browser tab (if possible)."""
        sink_input = self.find_browser_sink()

        if not sink_input:
            print("Could not find browser audio stream, falling back to system mute")
            self.mute_system()
            return

        try:
            # Check if already muted
            result = subprocess.run(
                ['pactl', 'list', 'sink-inputs'],
                capture_output=True,
                text=True,
                check=True
            )

            # Mute the sink input
            subprocess.run(
                ['pactl', 'set-sink-input-mute', sink_input, '1'],
                check=True,
                capture_output=True
            )
            print(f"Browser audio muted (sink input {sink_input})")
            self.browser_sink = sink_input

        except subprocess.CalledProcessError as e:
            print(f"Error muting browser: {e}")
            self.mute_system()

    def unmute_browser(self):
        """Unmute browser tab."""
        if not self.browser_sink:
            self.unmute_system()
            return

        try:
            subprocess.run(
                ['pactl', 'set-sink-input-mute', self.browser_sink, '0'],
                check=True,
                capture_output=True
            )
            print(f"Browser audio unmuted (sink input {self.browser_sink})")
            self.browser_sink = None

        except subprocess.CalledProcessError as e:
            print(f"Error unmuting browser: {e}")
            self.unmute_system()

    def mute(self):
        """Mute audio using configured method."""
        if self.mute_method == "tab":
            self.mute_browser()
        else:
            self.mute_system()

    def unmute(self):
        """Unmute audio using configured method."""
        if self.mute_method == "tab":
            self.unmute_browser()
        else:
            self.unmute_system()

    def is_muted(self) -> bool:
        """Check if audio is currently muted."""
        sink = self.get_default_sink()
        if not sink:
            return False

        try:
            result = subprocess.run(
                ['pactl', 'get-sink-mute', sink],
                capture_output=True,
                text=True,
                check=True
            )
            return 'yes' in result.stdout.lower()
        except subprocess.CalledProcessError:
            return False
