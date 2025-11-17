"""ML-based ad detection module."""

import os
import numpy as np
import cv2
from typing import Tuple, Optional
from pathlib import Path


class AdDetector:
    """Detects ads in video frames using machine learning."""

    def __init__(self, model_path: str, confidence_threshold: float = 0.7,
                 input_size: Tuple[int, int] = (224, 224)):
        """
        Initialize ad detector.

        Args:
            model_path: Path to trained model file
            confidence_threshold: Minimum confidence for ad detection
            input_size: Input image size for model
        """
        self.model_path = model_path
        self.confidence_threshold = confidence_threshold
        self.input_size = input_size
        self.model = None
        self.use_simple_model = False

        # Try to load model
        self.load_model()

    def load_model(self):
        """Load the ML model."""
        if not os.path.exists(self.model_path):
            print(f"Model not found at {self.model_path}")
            print("Using simple heuristic detector. Train a model for better accuracy.")
            self.use_simple_model = True
            return

        try:
            import tensorflow as tf
            self.model = tf.keras.models.load_model(self.model_path)
            print(f"Loaded model from {self.model_path}")
        except Exception as e:
            print(f"Error loading model: {e}")
            print("Falling back to simple heuristic detector")
            self.use_simple_model = True

    def preprocess_frame(self, frame: np.ndarray) -> np.ndarray:
        """
        Preprocess frame for model input.

        Args:
            frame: Input frame (RGB)

        Returns:
            Preprocessed frame
        """
        # Resize to model input size
        resized = cv2.resize(frame, self.input_size)

        # Normalize to [0, 1]
        normalized = resized.astype(np.float32) / 255.0

        # Add batch dimension
        batch = np.expand_dims(normalized, axis=0)

        return batch

    def detect_ad_ml(self, frame: np.ndarray) -> Tuple[bool, float]:
        """
        Detect ad using ML model.

        Args:
            frame: Input frame (RGB)

        Returns:
            Tuple (is_ad, confidence)
        """
        if self.model is None:
            return False, 0.0

        # Preprocess
        processed = self.preprocess_frame(frame)

        # Predict
        prediction = self.model.predict(processed, verbose=0)[0]

        # prediction[0] = probability of game, prediction[1] = probability of ad
        ad_confidence = float(prediction[1] if len(prediction) > 1 else prediction[0])

        is_ad = ad_confidence >= self.confidence_threshold

        return is_ad, ad_confidence

    def detect_ad_simple(self, frame: np.ndarray) -> Tuple[bool, float]:
        """
        Simple heuristic-based ad detection.
        Looks for common ad patterns:
        - Static frames (ads often freeze or have less motion)
        - Specific color patterns
        - Black borders
        - Lower thirds with text

        Args:
            frame: Input frame (RGB)

        Returns:
            Tuple (is_ad, confidence)
        """
        # This is a placeholder implementation
        # Real heuristics would be much more sophisticated

        features = []

        # Check for black borders (common in ads)
        h, w = frame.shape[:2]
        border_size = 20
        top_border = frame[:border_size, :, :]
        bottom_border = frame[-border_size:, :, :]
        left_border = frame[:, :border_size, :]
        right_border = frame[:, -border_size:, :]

        # Check if borders are mostly black
        borders = [top_border, bottom_border, left_border, right_border]
        black_border_count = sum(1 for border in borders if np.mean(border) < 30)
        features.append(black_border_count / 4.0)

        # Check for lower third text area (bright text on dark background)
        lower_third = frame[int(h * 0.75):, :, :]
        lower_mean = np.mean(lower_third)
        upper_mean = np.mean(frame[:int(h * 0.75), :, :])

        # Ads often have bright lower thirds
        if lower_mean > upper_mean * 1.2:
            features.append(0.3)
        else:
            features.append(0.0)

        # Check for color saturation (ads often more saturated)
        hsv = cv2.cvtColor(frame, cv2.COLOR_RGB2HSV)
        saturation = np.mean(hsv[:, :, 1])
        if saturation > 100:  # High saturation
            features.append(0.2)
        else:
            features.append(0.0)

        # Combine features
        confidence = sum(features) / len(features) if features else 0.0

        # Simple threshold
        is_ad = confidence > 0.3

        return is_ad, confidence

    def detect(self, frame: np.ndarray) -> Tuple[bool, float]:
        """
        Detect if frame contains an ad.

        Args:
            frame: Input frame (RGB)

        Returns:
            Tuple (is_ad, confidence)
        """
        if self.use_simple_model:
            return self.detect_ad_simple(frame)
        else:
            return self.detect_ad_ml(frame)

    def create_simple_model(self, training_data_path: str, output_path: str):
        """
        Create and train a simple CNN model for ad detection.

        Args:
            training_data_path: Path to training data directory
            output_path: Path to save trained model
        """
        try:
            import tensorflow as tf
            from tensorflow import keras
            from tensorflow.keras import layers
        except ImportError:
            print("TensorFlow not installed. Cannot train model.")
            return

        print("Creating and training model...")

        # Load training data
        game_dir = Path(training_data_path) / "game"
        ad_dir = Path(training_data_path) / "ads"

        if not game_dir.exists() or not ad_dir.exists():
            print(f"Training data directories not found: {game_dir}, {ad_dir}")
            return

        X_train = []
        y_train = []

        # Load game images (label 0)
        for img_path in game_dir.glob("*.jpg"):
            img = cv2.imread(str(img_path))
            if img is not None:
                img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
                img = cv2.resize(img, self.input_size)
                X_train.append(img)
                y_train.append(0)

        # Load ad images (label 1)
        for img_path in ad_dir.glob("*.jpg"):
            img = cv2.imread(str(img_path))
            if img is not None:
                img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
                img = cv2.resize(img, self.input_size)
                X_train.append(img)
                y_train.append(1)

        if len(X_train) < 10:
            print(f"Not enough training data. Found {len(X_train)} images. Need at least 10.")
            return

        X_train = np.array(X_train, dtype=np.float32) / 255.0
        y_train = np.array(y_train)

        print(f"Loaded {len(X_train)} training images")
        print(f"Game images: {np.sum(y_train == 0)}, Ad images: {np.sum(y_train == 1)}")

        # Create simple CNN model
        model = keras.Sequential([
            layers.Input(shape=(self.input_size[0], self.input_size[1], 3)),
            layers.Conv2D(32, 3, activation='relu'),
            layers.MaxPooling2D(),
            layers.Conv2D(64, 3, activation='relu'),
            layers.MaxPooling2D(),
            layers.Conv2D(128, 3, activation='relu'),
            layers.MaxPooling2D(),
            layers.Flatten(),
            layers.Dropout(0.5),
            layers.Dense(128, activation='relu'),
            layers.Dropout(0.5),
            layers.Dense(2, activation='softmax')
        ])

        model.compile(
            optimizer='adam',
            loss='sparse_categorical_crossentropy',
            metrics=['accuracy']
        )

        # Train model
        model.fit(X_train, y_train, epochs=20, batch_size=32, validation_split=0.2)

        # Save model
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        model.save(output_path)
        print(f"Model saved to {output_path}")

        self.model = model
        self.use_simple_model = False
