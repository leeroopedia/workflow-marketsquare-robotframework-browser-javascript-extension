# Robot Framework Browser Library - JavaScript Extension

> Extend the Browser library with custom JavaScript keywords that run directly in the Playwright page context.

## Overview

### What is this?

This project demonstrates how to create custom JavaScript keyword modules for the [Robot Framework Browser library](https://github.com/MarketSquare/robotframework-browser). These JavaScript functions run inside the Playwright Node.js process and become fully usable Robot Framework keywords, giving you direct access to the Playwright Page, Context, and Browser APIs.

### Why use this?

The Browser library ships with a comprehensive set of keywords, but there are scenarios where you need direct Playwright API access — custom mouse gestures, complex DOM manipulations, interactions with browser APIs (WebGL, Canvas, Web Audio), or performance measurements. Writing a JavaScript extension is the simplest way to add these capabilities without building a full Python plugin.

### When to use this?

Use JavaScript extensions when you need to:
- Call Playwright page methods not exposed by built-in keywords
- Execute complex client-side JavaScript with access to the Playwright `page` object
- Create reusable automation utilities shared across test suites
- Measure page performance metrics or inspect network resources
- Interact with browser-specific APIs (clipboard, notifications, etc.)

**Example use cases:**
- Custom scroll behaviors and viewport manipulation
- Performance metric collection (Core Web Vitals, resource timing)
- DOM mutation observation and waiting for dynamic content
- Cookie and storage management beyond built-in keywords
- Element highlighting for visual debugging during test development

---

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- Robot Framework Browser library installed and initialized

### Installation

```bash
git clone https://github.com/leeroopedia/workflow-marketsquare-robotframework-browser-javascript-extension.git
cd workflow-marketsquare-robotframework-browser-javascript-extension
pip install -r requirements.txt
rfbrowser init
```

### Basic Usage

Use a JavaScript extension by passing the `jsextension` parameter when importing the Browser library in your Robot Framework test:

```robotframework
*** Settings ***
Library    Browser    jsextension=${CURDIR}/../extensions/commonjs/custom_keywords.js

*** Test Cases ***
Get Page Title Text
    New Browser    chromium    headless=true
    New Page    https://example.com
    ${text}=    Get Element Text    h1
    Should Be Equal    ${text}    Example Domain
    [Teardown]    Close Browser
```

---

## Project Structure

```
workflow-marketsquare-robotframework-browser-javascript-extension/
├── README.md
├── requirements.txt
├── .gitignore
├── extensions/
│   ├── commonjs/                      # Ready-to-use CommonJS modules
│   │   ├── custom_keywords.js         # DOM interaction keywords
│   │   └── network_helpers.js         # Network/performance keywords
│   └── es2015/                        # ES2015+ module example
│       ├── src/
│       │   └── index.js               # ES2015 source (import/export)
│       ├── lib/
│       │   └── index.js               # Transpiled CommonJS output
│       ├── babel.config.json           # Babel configuration
│       └── package.json               # Babel dev dependencies
├── tests/
│   ├── common.resource                # Shared test variables
│   ├── test_custom_keywords.robot     # Tests for custom_keywords.js
│   ├── test_multiple_extensions.robot # Tests for loading multiple JS files
│   └── test_es2015_extension.robot    # Tests for the ES2015 transpiled module
└── scripts/
    ├── run_tests.py                   # Test runner with CLI options
    ├── transpile_es2015.py            # Babel transpilation helper
    └── validate_extension.py          # JS module validation checker
```

**Why this structure?** JavaScript extensions are organized by module format (CommonJS vs ES2015+) since the format distinction is the key decision developers face. Tests mirror the extensions they exercise. Scripts provide tooling for the two main developer tasks: validation and transpilation.

---

## Configuration

### Loading a Single Extension

```robotframework
Library    Browser    jsextension=${CURDIR}/my_extension.js
```

### Loading Multiple Extensions

Comma-separated paths:
```robotframework
Library    Browser    jsextension=${CURDIR}/module1.js,${CURDIR}/module2.js
```

Or as a list variable:
```robotframework
*** Variables ***
@{JS_EXTENSIONS}    ${CURDIR}/module1.js    ${CURDIR}/module2.js

*** Settings ***
Library    Browser    jsextension=${JS_EXTENSIONS}
```

### Key Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `jsextension` | Path(s) to CommonJS JavaScript modules | `None` |
| `timeout` | Global keyword timeout | `10s` |
| `retry_assertions_for` | Assertion retry polling window | `1s` |

---

## Detailed Usage

### Step 1: Create a JavaScript Module

Write a CommonJS module with exported async functions. Each function becomes a Robot Framework keyword.

```javascript
async function clickAndWait(selector, waitMs = 1000, page, logger) {
    logger(`Clicking ${selector} and waiting ${waitMs}ms`);
    await page.click(selector);
    await page.waitForTimeout(waitMs);
    logger("Done");
}
clickAndWait.rfdoc = "Clicks an element and waits for a specified duration.";

exports.__esModule = true;
exports.clickAndWait = clickAndWait;
```

**Reserved parameter names** (auto-injected by the Browser library, excluded from the Robot Framework keyword signature):

| Parameter | Injected Object |
|-----------|----------------|
| `page` | Playwright [Page](https://playwright.dev/docs/api/class-page) |
| `context` | Playwright [BrowserContext](https://playwright.dev/docs/api/class-browsercontext) |
| `browser` | Playwright [Browser](https://playwright.dev/docs/api/class-browser) |
| `logger` | Function that writes to the Robot Framework log |
| `playwright` | The Playwright module itself |

**Forbidden parameter names:** `self` (causes a SyntaxError).

**Default value mapping** (JavaScript to Python):

| JavaScript | Python |
|-----------|--------|
| `true` | `True` |
| `false` | `False` |
| `null` | `None` |
| `undefined` | `None` |
| `NaN` | `float('nan')` |
| `Infinity` | `float('inf')` |

**Keyword naming:** camelCase function names are converted to space-separated keywords. For example, `myFunkyKeyword` becomes `My Funky Keyword` in Robot Framework.

### Step 2: Transpile ES2015+ (If Needed)

If you prefer modern `import`/`export` syntax, transpile to CommonJS with Babel:

```bash
cd extensions/es2015
npm install
npx babel src --out-dir lib
```

Or use the helper script:

```bash
python scripts/transpile_es2015.py --install-deps
```

Reference the **transpiled output** (`lib/`) in your test, not the source:

```robotframework
Library    Browser    jsextension=${CURDIR}/../extensions/es2015/lib/index.js
```

### Step 3: Validate Your Extension

Check that your JavaScript module follows the required patterns:

```bash
python scripts/validate_extension.py extensions/commonjs/custom_keywords.js
python scripts/validate_extension.py --all
```

### Step 4: Run Tests

```bash
python scripts/run_tests.py
python scripts/run_tests.py --suite test_custom_keywords
python scripts/run_tests.py --verbose
```

### Adding Documentation to Keywords

Set the `.rfdoc` property on your function to provide documentation visible in Robot Framework's keyword docs:

```javascript
async function myKeyword(arg1, page, logger) {
    // implementation
}
myKeyword.rfdoc = `Description of what this keyword does.

Arguments:
- arg1: What this argument is for.

Example:
| \${result}= | My Keyword | some_value |
`;
```

Generate library documentation including your extension keywords:

```bash
python -m robot.libdoc "Browser::jsextension=extensions/commonjs/custom_keywords.js" docs/keywords.html
```

---

## Development

### Writing New Extensions

1. Create a `.js` file in `extensions/commonjs/`
2. Export async functions using `exports.functionName = functionName`
3. Include `exports.__esModule = true`
4. Validate with `python scripts/validate_extension.py your_file.js`
5. Add test cases in `tests/`

### Running Tests

```bash
# All tests
python scripts/run_tests.py

# Specific suite
python scripts/run_tests.py --suite test_custom_keywords

# Verbose output
python scripts/run_tests.py --verbose
```

---

## References

- [Robot Framework Browser Library](https://github.com/MarketSquare/robotframework-browser) - Source repository
- [Browser Library Keyword Documentation](https://marketsquare.github.io/robotframework-browser/Browser.html) - Full keyword reference
- [Babel ES2015 Example](https://github.com/MarketSquare/robotframework-browser/tree/main/docs/examples/babelES2015) - Official transpilation example
- [Playwright API Documentation](https://playwright.dev/docs/api/class-page) - Page API reference
- [Robot Framework User Guide](https://robotframework.org/robotframework/latest/RobotFrameworkUserGuide.html) - RF documentation

---

## License

MIT
