*** Settings ***
Documentation       Tests for ES2015+ JavaScript extension (transpiled via Babel).
...                 This demonstrates using the transpiled CommonJS output from the
...                 es2015/lib/ directory, not the raw es2015/src/ source.
Library             Browser    jsextension=${CURDIR}/../extensions/es2015/lib/index.js
Resource            ${CURDIR}/common.resource

*** Test Cases ***
Get Element Bounding Box
    [Documentation]    Verify the Get Element Bounding Box keyword from the ES2015 module.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    ${box}=    Get Element Bounding Box    h1
    Should Not Be Equal    ${box}    ${None}
    Should Be True    ${box}[width] > 0
    Should Be True    ${box}[height] > 0
    [Teardown]    Close Browser

Console Error Collection
    [Documentation]    Verify the console error collection keywords from the ES2015 module.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    Start Collecting Console Errors
    ${errors}=    Get Console Errors
    Should Be Empty    ${errors}
    [Teardown]    Close Browser
