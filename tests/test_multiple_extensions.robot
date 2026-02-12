*** Settings ***
Documentation       Tests for loading multiple JavaScript extensions simultaneously.
...                 Demonstrates the comma-separated jsextension syntax for loading
...                 both custom_keywords.js and network_helpers.js.
Library             Browser
...                 jsextension=${CURDIR}/../extensions/commonjs/custom_keywords.js,${CURDIR}/../extensions/commonjs/network_helpers.js
Resource            ${CURDIR}/common.resource

*** Test Cases ***
Use Keywords From Both Extensions
    [Documentation]    Verify keywords from both JS modules are available.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    # From custom_keywords.js
    ${text}=    Get Element Text    h1
    Should Not Be Empty    ${text}
    # From network_helpers.js
    ${metrics}=    Get Performance Metrics
    Should Not Be Empty    ${metrics}
    [Teardown]    Close Browser

Get Performance Metrics
    [Documentation]    Verify the Get Performance Metrics keyword returns timing data.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    ${metrics}=    Get Performance Metrics
    Should Be True    ${metrics}[domContentLoaded] >= 0
    [Teardown]    Close Browser

Count Network Requests With Pattern
    [Documentation]    Verify counting of network requests works.
    New Browser    chromium    headless=true
    New Page    ${TEST_PAGE}
    ${result}=    Count Network Requests    ${EMPTY}
    Should Be True    ${result}[total] >= 0
    [Teardown]    Close Browser
