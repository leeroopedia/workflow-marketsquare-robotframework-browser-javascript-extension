/**
 * ES2015+ JavaScript extension example.
 *
 * This module uses modern JavaScript syntax (export, const, arrow functions).
 * It must be transpiled to CommonJS format using Babel before the Browser
 * library can load it.
 *
 * Transpile with: npx babel src --out-dir lib
 */

/**
 * Takes a screenshot of a specific element and returns its bounding box.
 */
export const getElementBoundingBox = async (selector, page, logger) => {
    logger(`Getting bounding box for: ${selector}`);
    const element = await page.locator(selector);
    const box = await element.boundingBox();
    if (!box) {
        logger("Element not visible or not found");
        return null;
    }
    logger(`Bounding box: ${JSON.stringify(box)}`);
    return box;
};
getElementBoundingBox.rfdoc = `Returns the bounding box of an element as a dictionary with x, y, width, height.

Returns null if the element is not visible.

Example:
| \${box}= | Get Element Bounding Box | #logo |
| Log | Width: \${box}[width], Height: \${box}[height] |
`;

/**
 * Checks if the page has any JavaScript console errors.
 */
export const getConsoleErrors = async (page, logger) => {
    logger("Checking for console errors");
    const errors = await page.evaluate(() => {
        // This checks for errors collected by a previously set up listener
        // In practice you'd set up the listener first via another keyword
        return window.__collectedConsoleErrors || [];
    });
    logger(`Found ${errors.length} console errors`);
    return errors;
};
getConsoleErrors.rfdoc = `Returns a list of console errors collected from the page.

Note: Requires a console error listener to be set up first using
Start Collecting Console Errors.

Example:
| \${errors}= | Get Console Errors |
| Should Be Empty | \${errors} |
`;

/**
 * Sets up a console error collector on the page.
 */
export const startCollectingConsoleErrors = async (page, logger) => {
    logger("Setting up console error collector");
    await page.evaluate(() => {
        window.__collectedConsoleErrors = [];
        const originalError = console.error;
        console.error = (...args) => {
            window.__collectedConsoleErrors.push(args.join(" "));
            originalError.apply(console, args);
        };
    });
    logger("Console error collector active");
};
startCollectingConsoleErrors.rfdoc = `Starts collecting console.error messages on the page.

Use Get Console Errors to retrieve collected errors.

Example:
| Start Collecting Console Errors |
| Click | button#trigger-error |
| \${errors}= | Get Console Errors |
`;
