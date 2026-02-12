*** Settings ***
Documentation       Tests for custom JavaScript extension keywords.
...                 Demonstrates loading a single CommonJS module as a jsextension
...                 and using the custom keywords it provides.
Library             Browser    jsextension=${CURDIR}/../extensions/commonjs/custom_keywords.js
Resource            ${CURDIR}/common.resource

*** Test Cases ***
Get Element Text From Page
    [Documentation]    Verify the Get Element Text custom keyword works.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    ${text}=    Get Element Text    h1
    Should Not Be Empty    ${text}
    [Teardown]    Close Browser

Set Element Text On Page
    [Documentation]    Verify the Set Element Text custom keyword works.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    ${result}=    Set Element Text    h1    Custom Title
    Should Be Equal    ${result}    Custom Title
    [Teardown]    Close Browser

Get Element Attributes
    [Documentation]    Verify the Get Element Attributes custom keyword returns a dictionary.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    ${attrs}=    Get Element Attributes    html
    Should Not Be Empty    ${attrs}
    [Teardown]    Close Browser

Scroll Into View With Default Behavior
    [Documentation]    Verify the Scroll Into View keyword with default smooth scrolling.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    Scroll Into View    body
    [Teardown]    Close Browser

Highlight Element For Debugging
    [Documentation]    Verify the Highlight Element keyword does not error.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    Highlight Element    h1    500
    [Teardown]    Close Browser
