#!/usr/bin/env python3
"""
Sports Ad Blocker - ML-based ad detection and blocking for sports streams.

Usage:
    python sports-ad-blocker.py              # Run ad blocker
    python sports-ad-blocker.py --mode collect    # Collect training data
    python sports-ad-blocker.py --mode train      # Train ML model
"""

from src.main import main

if __name__ == '__main__':
    main()
