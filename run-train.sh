#!/bin/bash
# Train the ML model

echo "========================================="
echo "Sports Ad Blocker - Model Training"
echo "========================================="
echo ""

# Check if training data exists
GAME_COUNT=$(find data/training/game -name "*.jpg" 2>/dev/null | wc -l)
AD_COUNT=$(find data/training/ads -name "*.jpg" 2>/dev/null | wc -l)

echo "Training data found:"
echo "  Game frames: $GAME_COUNT"
echo "  Ad frames: $AD_COUNT"
echo ""

if [ "$GAME_COUNT" -lt 10 ] || [ "$AD_COUNT" -lt 10 ]; then
    echo "Warning: You should have at least 10 frames of each type."
    echo "Recommend 50-100 frames for good accuracy."
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Aborted. Run ./run-collect.sh to collect more data."
        exit 1
    fi
fi

# Activate venv if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

echo "Starting training..."
python3 sports-ad-blocker.py --mode train

echo ""
if [ -f "models/ad_detector.h5" ]; then
    echo "✓ Model trained successfully!"
    echo "Run ./run-detect.sh to start blocking ads."
else
    echo "✗ Training failed. Check the output above for errors."
fi
