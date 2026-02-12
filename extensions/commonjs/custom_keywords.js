/**
 * Custom JavaScript keywords for the Robot Framework Browser library.
 *
 * Each exported async function becomes a Robot Framework keyword.
 * Reserved parameter names (page, context, browser, logger, playwright)
 * are auto-injected by the Browser library at runtime.
 *
 * Usage in Robot Framework:
 *   Library  Browser  jsextension=${CURDIR}/custom_keywords.js
 */

/**
 * Gets the text content of an element and logs it.
 *
 * @param {string} selector - CSS or Playwright selector for the element
 * @param {Object} page - Playwright Page object (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 * @returns {string} The text content of the matched element
 */
async function getElementText(selector, page, logger) {
    logger(`Getting text content for selector: ${selector}`);
    const element = await page.locator(selector);
    const text = await element.textContent();
    logger(`Found text: ${text}`);
    return text;
}
getElementText.rfdoc = `Gets the text content of a single element using a Playwright selector.

Returns the text content as a string.

Example:
| \${text}= | Get Element Text | h1 |
| Should Be Equal | \${text} | Hello World |
`;

/**
 * Sets the text content of an element by evaluating JavaScript in the page.
 *
 * @param {string} selector - CSS or Playwright selector for the element
 * @param {string} text - The text to set
 * @param {Object} page - Playwright Page object (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 * @returns {string} The new text content
 */
async function setElementText(selector, text, page, logger) {
    logger(`Setting text content for selector: ${selector}`);
    const element = await page.locator(selector);
    const result = await element.evaluate((el, newText) => {
        el.textContent = newText;
        return el.textContent;
    }, text);
    logger(`Text set to: ${result}`);
    return result;
}
setElementText.rfdoc = `Sets the text content of an element to the given value.

Returns the new text content after setting.

Example:
| \${result}= | Set Element Text | h1 | New Title |
| Should Be Equal | \${result} | New Title |
`;

/**
 * Scrolls an element into the viewport.
 *
 * @param {string} selector - CSS or Playwright selector for the element
 * @param {string} behavior - Scroll behavior: "smooth" or "auto" (default: "smooth")
 * @param {Object} page - Playwright Page object (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 */
async function scrollIntoView(selector, behavior = "smooth", page, logger) {
    logger(`Scrolling element into view: ${selector}`);
    const element = await page.locator(selector);
    await element.evaluate((el, scrollBehavior) => {
        el.scrollIntoView({ behavior: scrollBehavior, block: "center" });
    }, behavior);
    logger("Scroll complete");
}
scrollIntoView.rfdoc = `Scrolls the specified element into the visible area of the browser viewport.

Supports smooth and auto scroll behavior.

Example:
| Scroll Into View | #footer |
| Scroll Into View | #footer | auto |
`;

/**
 * Gets all attributes of an element as a dictionary.
 *
 * @param {string} selector - CSS or Playwright selector for the element
 * @param {Object} page - Playwright Page object (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 * @returns {Object} A dictionary of attribute name-value pairs
 */
async function getElementAttributes(selector, page, logger) {
    logger(`Getting attributes for: ${selector}`);
    const element = await page.locator(selector);
    const attributes = await element.evaluate((el) => {
        const attrs = {};
        for (const attr of el.attributes) {
            attrs[attr.name] = attr.value;
        }
        return attrs;
    });
    logger(`Found ${Object.keys(attributes).length} attributes`);
    return attributes;
}
getElementAttributes.rfdoc = `Returns all HTML attributes of the matched element as a dictionary.

Example:
| \${attrs}= | Get Element Attributes | input#email |
| Should Be Equal | \${attrs}[type] | email |
`;

/**
 * Highlights an element temporarily for visual debugging.
 *
 * @param {string} selector - CSS or Playwright selector for the element
 * @param {number} duration - Highlight duration in milliseconds (default: 2000)
 * @param {Object} page - Playwright Page object (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 */
async function highlightElement(selector, duration = 2000, page, logger) {
    logger(`Highlighting element: ${selector} for ${duration}ms`);
    const element = await page.locator(selector);
    await element.evaluate((el, ms) => {
        const originalStyle = el.getAttribute("style") || "";
        el.setAttribute(
            "style",
            `${originalStyle}; outline: 3px solid red !important; background-color: rgba(255,0,0,0.1) !important;`
        );
        return new Promise((resolve) => {
            setTimeout(() => {
                el.setAttribute("style", originalStyle);
                resolve();
            }, ms);
        });
    }, duration);
    logger("Highlight complete");
}
highlightElement.rfdoc = `Temporarily highlights an element with a red outline for visual debugging.

The highlight disappears after the specified duration (default 2000ms).

Example:
| Highlight Element | button#submit |
| Highlight Element | .error-message | 5000 |
`;

/**
 * Waits for a specific DOM mutation on an element.
 *
 * @param {string} selector - CSS or Playwright selector for the element to observe
 * @param {number} timeout - Maximum wait time in milliseconds (default: 5000)
 * @param {Object} page - Playwright Page object (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 * @returns {boolean} True if a mutation was observed within the timeout
 */
async function waitForDomChange(selector, timeout = 5000, page, logger) {
    logger(`Waiting for DOM change on: ${selector} (timeout: ${timeout}ms)`);
    const result = await page.evaluate(
        ({ sel, ms }) => {
            return new Promise((resolve) => {
                const target = document.querySelector(sel);
                if (!target) {
                    resolve(false);
                    return;
                }
                const observer = new MutationObserver(() => {
                    observer.disconnect();
                    resolve(true);
                });
                observer.observe(target, {
                    childList: true,
                    attributes: true,
                    characterData: true,
                    subtree: true,
                });
                setTimeout(() => {
                    observer.disconnect();
                    resolve(false);
                }, ms);
            });
        },
        { sel: selector, ms: timeout }
    );
    logger(`DOM change detected: ${result}`);
    return result;
}
waitForDomChange.rfdoc = `Waits for any DOM mutation (attribute, child, or text change) on the specified element.

Returns True if a mutation occurred within the timeout, False otherwise.

Example:
| \${changed}= | Wait For Dom Change | #dynamic-content | 3000 |
| Should Be True | \${changed} |
`;

// CommonJS exports - required for Browser library keyword discovery
exports.__esModule = true;
exports.getElementText = getElementText;
exports.setElementText = setElementText;
exports.scrollIntoView = scrollIntoView;
exports.getElementAttributes = getElementAttributes;
exports.highlightElement = highlightElement;
exports.waitForDomChange = waitForDomChange;
