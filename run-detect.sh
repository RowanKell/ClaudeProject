#!/bin/bash
# Run the ad blocker

echo "========================================="
echo "Sports Ad Blocker - Detection Mode"
echo "========================================="
echo ""

# Check if model exists
if [ ! -f "models/ad_detector.h5" ]; then
    echo "Warning: No trained model found!"
    echo "The ad blocker will use simple heuristic detection."
    echo "For better accuracy, run ./run-train.sh first."
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo "Instructions:"
echo "1. Start playing a sports game in your browser"
echo "2. The ad blocker will automatically detect and block ads"
echo "3. Press Ctrl+C to stop"
echo ""
read -p "Press Enter to start..."

# Activate venv if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

python3 sports-ad-blocker.py --mode detect
