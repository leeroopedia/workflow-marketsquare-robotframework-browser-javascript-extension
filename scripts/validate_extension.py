#!/usr/bin/env python3
"""
Validate a JavaScript extension module for compatibility with the Browser library.

Checks that a JavaScript file follows the required CommonJS export patterns
for the Browser library's jsextension loader.

Usage:
    python scripts/validate_extension.py extensions/commonjs/custom_keywords.js
    python scripts/validate_extension.py --all
    python scripts/validate_extension.py --help
"""

import argparse
import logging
import re
import sys
from pathlib import Path

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Reserved parameter names that the Browser library auto-injects
RESERVED_PARAMS = {"page", "context", "browser", "logger", "playwright"}

# Forbidden parameter names
FORBIDDEN_PARAMS = {"self"}


def validate_js_file(filepath: Path) -> list[str]:
    """Validate a JavaScript file for Browser library compatibility.

    Args:
        filepath: Path to the JavaScript file to validate.

    Returns:
        List of validation error messages. Empty list means valid.
    """
    errors: list[str] = []

    if not filepath.exists():
        errors.append(f"File not found: {filepath}")
        return errors

    if not filepath.suffix == ".js":
        errors.append(f"Expected .js file, got: {filepath.suffix}")
        return errors

    content = filepath.read_text(encoding="utf-8")

    # Check for __esModule export
    if "__esModule" not in content:
        errors.append(
            "Missing exports.__esModule = true (or Object.defineProperty equivalent). "
            "This is required for the Browser library to recognize the module."
        )

    # Check for at least one exports.xxx assignment
    export_pattern = re.compile(r"exports\.(\w+)\s*=")
    export_matches = export_pattern.findall(content)
    non_meta_exports = [e for e in export_matches if e != "__esModule"]

    if not non_meta_exports:
        errors.append(
            "No exported functions found. "
            "Use exports.functionName = functionName to export keywords."
        )

    # Check for function definitions
    func_pattern = re.compile(
        r"(?:async\s+)?function\s+(\w+)\s*\(([^)]*)\)|"
        r"(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>"
    )
    functions = func_pattern.findall(content)

    for match in functions:
        func_name = match[0] or match[2]
        params_str = match[1] if match[0] else ""

        if not func_name:
            continue

        # Check for 'self' parameter (forbidden)
        if params_str:
            params = [p.strip().split("=")[0].strip() for p in params_str.split(",")]
            for param in params:
                if param in FORBIDDEN_PARAMS:
                    errors.append(
                        f"Function '{func_name}' uses forbidden parameter name "
                        f"'{param}'. This will cause a SyntaxError."
                    )

    # Check for ES2015 import/export syntax (not valid CommonJS)
    if re.search(r"^\s*import\s+", content, re.MULTILINE):
        errors.append(
            "ES2015 'import' syntax detected. The Browser library requires "
            "CommonJS format. Transpile with Babel first."
        )
    if re.search(r"^\s*export\s+(const|function|class|default)", content, re.MULTILINE):
        errors.append(
            "ES2015 'export' syntax detected. The Browser library requires "
            "CommonJS format. Transpile with Babel first."
        )

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "files",
        nargs="*",
        type=Path,
        help="JavaScript files to validate",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Validate all CommonJS .js files in extensions/commonjs/ and extensions/es2015/lib/",
    )
    args = parser.parse_args()

    files: list[Path] = []
    if args.all:
        commonjs_dir = PROJECT_ROOT / "extensions" / "commonjs"
        es2015_lib_dir = PROJECT_ROOT / "extensions" / "es2015" / "lib"
        for d in [commonjs_dir, es2015_lib_dir]:
            if d.exists():
                files.extend(d.glob("*.js"))
    elif args.files:
        files = [Path(f) for f in args.files]
    else:
        parser.print_help()
        return 1

    if not files:
        logger.warning("No JavaScript files found to validate")
        return 1

    all_valid = True
    for filepath in files:
        filepath = filepath.resolve()
        logger.info("Validating: %s", filepath)
        errors = validate_js_file(filepath)
        if errors:
            all_valid = False
            for error in errors:
                logger.error("  ERROR: %s", error)
        else:
            logger.info("  VALID")

    if all_valid:
        logger.info("All files are valid!")
        return 0
    else:
        logger.error("Validation failed for one or more files")
        return 1


if __name__ == "__main__":
    sys.exit(main())
