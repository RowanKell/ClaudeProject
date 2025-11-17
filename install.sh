#!/bin/bash
# Installation script for Sports Ad Blocker

echo "========================================="
echo "Sports Ad Blocker Installation"
echo "========================================="
echo ""

# Check if running on Ubuntu/Debian
if ! command -v apt-get &> /dev/null; then
    echo "Warning: This script is designed for Ubuntu/Debian."
    echo "You may need to install dependencies manually on other distributions."
    echo ""
fi

# Check Python version
PYTHON_VERSION=$(python3 --version 2>&1 | awk '{print $2}' | cut -d. -f1,2)
REQUIRED_VERSION="3.8"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$PYTHON_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    echo "Error: Python 3.8 or higher is required."
    echo "Current version: $PYTHON_VERSION"
    exit 1
fi

echo "✓ Python version: $PYTHON_VERSION"
echo ""

# Install system dependencies
echo "Installing system dependencies..."
sudo apt-get update
sudo apt-get install -y pulseaudio pulseaudio-utils python3-tk python3-dev python3-pip

# Create virtual environment
echo ""
echo "Creating virtual environment..."
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate

# Upgrade pip
echo ""
echo "Upgrading pip..."
pip install --upgrade pip

# Install Python dependencies
echo ""
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Make scripts executable
chmod +x sports-ad-blocker.py
chmod +x install.sh
chmod +x run-collect.sh
chmod +x run-train.sh
chmod +x run-detect.sh

echo ""
echo "========================================="
echo "Installation Complete!"
echo "========================================="
echo ""
echo "Next steps:"
echo "1. Activate the virtual environment: source venv/bin/activate"
echo "2. Collect training data: ./run-collect.sh"
echo "3. Train the model: ./run-train.sh"
echo "4. Run the ad blocker: ./run-detect.sh"
echo ""
echo "Or run manually:"
echo "  python3 sports-ad-blocker.py --mode collect"
echo "  python3 sports-ad-blocker.py --mode train"
echo "  python3 sports-ad-blocker.py --mode detect"
echo ""
