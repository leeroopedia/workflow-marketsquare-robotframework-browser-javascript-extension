#!/usr/bin/env python3
"""
Run Robot Framework tests for the JavaScript extension examples.

Usage:
    python scripts/run_tests.py
    python scripts/run_tests.py --suite test_custom_keywords
    python scripts/run_tests.py --help
"""

import argparse
import logging
import subprocess
import sys
from pathlib import Path

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parent.parent
TESTS_DIR = PROJECT_ROOT / "tests"
OUTPUT_DIR = PROJECT_ROOT / "output"


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "--suite",
        type=str,
        default=None,
        help="Run a specific test suite (e.g., test_custom_keywords)",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=OUTPUT_DIR,
        help=f"Output directory for results (default: {OUTPUT_DIR})",
    )
    parser.add_argument(
        "--browser",
        type=str,
        default="chromium",
        choices=["chromium", "firefox", "webkit"],
        help="Browser to use for tests (default: chromium)",
    )
    parser.add_argument(
        "--headed",
        action="store_true",
        help="Run tests in headed (visible browser) mode",
    )
    parser.add_argument(
        "--verbose",
        action="store_true",
        help="Enable verbose Robot Framework output",
    )
    args = parser.parse_args()

    args.output_dir.mkdir(parents=True, exist_ok=True)

    cmd = [
        sys.executable,
        "-m",
        "robot",
        "--outputdir",
        str(args.output_dir),
    ]

    if args.verbose:
        cmd.extend(["--loglevel", "DEBUG"])

    if args.suite:
        cmd.extend(["--suite", args.suite])

    cmd.append(str(TESTS_DIR))

    logger.info("Running: %s", " ".join(cmd))
    result = subprocess.run(cmd)
    if result.returncode == 0:
        logger.info("All tests passed!")
    else:
        logger.error("Tests failed with return code %d", result.returncode)
    logger.info("Results saved to %s", args.output_dir)
    return result.returncode


if __name__ == "__main__":
    sys.exit(main())
