#!/bin/bash
# Run training data collection

echo "========================================="
echo "Sports Ad Blocker - Training Data Collection"
echo "========================================="
echo ""
echo "Instructions:"
echo "1. Start playing a sports game in your browser"
echo "2. Press G when game footage is showing"
echo "3. Press A when an ad is playing"
echo "4. Press S to skip a frame"
echo "5. Press Q to quit"
echo ""
echo "Tip: Collect at least 50-100 frames of each type"
echo ""
read -p "Press Enter to start..."

# Activate venv if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi

python3 sports-ad-blocker.py --mode collect
