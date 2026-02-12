#!/usr/bin/env python3
"""
Transpile ES2015+ JavaScript extensions to CommonJS format using Babel.

This script manages the Babel transpilation of JavaScript extension modules
that use modern ES2015+ syntax (import/export) to CommonJS format required
by the Browser library's jsextension loader.

Usage:
    python scripts/transpile_es2015.py
    python scripts/transpile_es2015.py --install-deps
    python scripts/transpile_es2015.py --help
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
ES2015_DIR = PROJECT_ROOT / "extensions" / "es2015"


def install_deps() -> int:
    """Install Babel dependencies via npm."""
    logger.info("Installing Babel dependencies in %s", ES2015_DIR)
    result = subprocess.run(
        ["npm", "install"],
        cwd=str(ES2015_DIR),
    )
    if result.returncode != 0:
        logger.error("Failed to install npm dependencies")
        return result.returncode
    logger.info("Dependencies installed successfully")
    return 0


def transpile() -> int:
    """Transpile ES2015+ source to CommonJS."""
    src_dir = ES2015_DIR / "src"
    lib_dir = ES2015_DIR / "lib"

    if not src_dir.exists():
        logger.error("Source directory not found: %s", src_dir)
        return 1

    node_modules = ES2015_DIR / "node_modules"
    if not node_modules.exists():
        logger.warning("node_modules not found. Run with --install-deps first.")
        ret = install_deps()
        if ret != 0:
            return ret

    logger.info("Transpiling ES2015+ modules: %s -> %s", src_dir, lib_dir)
    result = subprocess.run(
        ["npx", "babel", "src", "--out-dir", "lib"],
        cwd=str(ES2015_DIR),
    )
    if result.returncode != 0:
        logger.error("Babel transpilation failed")
        return result.returncode

    js_files = list(lib_dir.glob("*.js"))
    logger.info("Transpilation complete. Output files: %s", [f.name for f in js_files])
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "--install-deps",
        action="store_true",
        help="Install Babel npm dependencies before transpiling",
    )
    args = parser.parse_args()

    if args.install_deps:
        ret = install_deps()
        if ret != 0:
            return ret

    return transpile()


if __name__ == "__main__":
    sys.exit(main())
