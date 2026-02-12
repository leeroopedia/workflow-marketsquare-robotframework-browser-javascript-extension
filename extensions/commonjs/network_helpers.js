/**
 * Network-related JavaScript keywords for the Robot Framework Browser library.
 *
 * Provides custom keywords for advanced network operations such as intercepting
 * requests, measuring performance, and extracting network data.
 *
 * Usage in Robot Framework:
 *   Library  Browser  jsextension=${CURDIR}/network_helpers.js
 */

/**
 * Gets performance timing data for the current page.
 *
 * @param {Object} page - Playwright Page object (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 * @returns {Object} Performance timing metrics
 */
async function getPerformanceMetrics(page, logger) {
    logger("Collecting performance metrics");
    const metrics = await page.evaluate(() => {
        const timing = performance.timing;
        const navigation = performance.getEntriesByType("navigation")[0];
        if (navigation) {
            return {
                domContentLoaded: Math.round(navigation.domContentLoadedEventEnd - navigation.startTime),
                loadComplete: Math.round(navigation.loadEventEnd - navigation.startTime),
                domInteractive: Math.round(navigation.domInteractive - navigation.startTime),
                responseTime: Math.round(navigation.responseEnd - navigation.requestStart),
                dnsLookup: Math.round(navigation.domainLookupEnd - navigation.domainLookupStart),
                tlsHandshake: Math.round(navigation.connectEnd - navigation.secureConnectionStart),
                transferSize: navigation.transferSize,
                encodedBodySize: navigation.encodedBodySize,
                decodedBodySize: navigation.decodedBodySize,
            };
        }
        return {
            domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
            loadComplete: timing.loadEventEnd - timing.navigationStart,
            domInteractive: timing.domInteractive - timing.navigationStart,
            responseTime: timing.responseEnd - timing.requestStart,
        };
    });
    logger(`Performance metrics collected: DOM loaded in ${metrics.domContentLoaded}ms`);
    return metrics;
}
getPerformanceMetrics.rfdoc = `Collects and returns page performance timing metrics.

Returns a dictionary with timing information including DOM content loaded time,
full load time, DOM interactive time, and response time.

Example:
| \${metrics}= | Get Performance Metrics |
| Log | Page loaded in \${metrics}[loadComplete]ms |
`;

/**
 * Gets all cookies for the current page as a list.
 *
 * @param {Object} context - Playwright BrowserContext (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 * @returns {Array} List of cookie objects
 */
async function getAllCookies(context, logger) {
    logger("Getting all cookies from browser context");
    const cookies = await context.cookies();
    logger(`Found ${cookies.length} cookies`);
    return cookies;
}
getAllCookies.rfdoc = `Returns all cookies from the current browser context.

Each cookie is a dictionary with keys: name, value, domain, path, expires,
httpOnly, secure, sameSite.

Example:
| \${cookies}= | Get All Cookies |
| Log | Number of cookies: \${cookies.__len__()} |
`;

/**
 * Gets the value of a specific cookie by name.
 *
 * @param {string} name - The name of the cookie to retrieve
 * @param {Object} context - Playwright BrowserContext (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 * @returns {string|null} The cookie value or null if not found
 */
async function getCookieValue(name, context, logger) {
    logger(`Looking for cookie: ${name}`);
    const cookies = await context.cookies();
    const cookie = cookies.find((c) => c.name === name);
    if (cookie) {
        logger(`Found cookie ${name}=${cookie.value}`);
        return cookie.value;
    }
    logger(`Cookie ${name} not found`);
    return null;
}
getCookieValue.rfdoc = `Returns the value of a cookie by its name, or null if not found.

Example:
| \${value}= | Get Cookie Value | session_id |
| Should Not Be Equal | \${value} | ${None} |
`;

/**
 * Measures the number of network requests made during a page action.
 *
 * @param {string} urlPattern - URL pattern to filter requests (substring match)
 * @param {Object} page - Playwright Page object (auto-injected)
 * @param {Function} logger - Robot Framework logger (auto-injected)
 * @returns {Object} Request count and list of matched URLs
 */
async function countNetworkRequests(urlPattern, page, logger) {
    logger(`Counting network requests matching: ${urlPattern}`);
    const entries = await page.evaluate((pattern) => {
        const resources = performance.getEntriesByType("resource");
        const matched = resources.filter((r) => r.name.includes(pattern));
        return {
            total: resources.length,
            matched: matched.length,
            urls: matched.map((r) => r.name),
        };
    }, urlPattern);
    logger(`Found ${entries.matched} requests matching pattern out of ${entries.total} total`);
    return entries;
}
countNetworkRequests.rfdoc = `Counts network resource requests matching a URL pattern.

Returns a dictionary with total request count, matched count, and list of matched URLs.

Example:
| \${result}= | Count Network Requests | /api/ |
| Log | API calls: \${result}[matched] |
`;

// CommonJS exports
exports.__esModule = true;
exports.getPerformanceMetrics = getPerformanceMetrics;
exports.getAllCookies = getAllCookies;
exports.getCookieValue = getCookieValue;
exports.countNetworkRequests = countNetworkRequests;
