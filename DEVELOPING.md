Requirements
------------

- Node LTS (refer to `.nvmrc`)
- NPM

Installation
------------

NPM install takes care of everything for you.

    npm install

Building
--------

To build the distribution:

    npm run build

Running tests
-------------

We use [Karma](https://karma-runner.github.io/latest/index.html) for running our [Jasmine](https://jasmine.github.io/) tests.

To run tests in watch mode:

    npm run karma

Running tests with saucelabs
----------------------------

Tests are automatically run in Sauce Labs from Bitbucket Pipelines. They run using all supported browsers. You can run these yourself as follows:

Set your Sauce Labs credentials using the SAUCE_USERNAME and SAUCE_ACCESS_KEY environment variables.

Then run the tests using:

    SAUCE_LABS=true npm test

Alternatively you can enter Sauce Labs credentials at run time with:

    SAUCE_LABS=true SAUCE_USERNAME=XXXXX SAUCE_ACCESS_KEY=XXXXX npm test

Linting && Coding Style Checks
------------------------------

ACJS follows the Atlassian Front-End Code Quality guidelines.

    npm run lint

Point IntelliJ / Sublime / your editor of choice at the .eslintrc for linting as you edit.

Code Coverage
-------------

We use [Istanbul](https://istanbul.js.org/) for code coverage statistics.

To run tests and generate coverage results:

    COVERAGE=true npm run karma-ci

Then point your browser at:

    file:///<path to atlassian-connect-js>/coverage/index.html

Commands
--------

To see a wider range of gulp commands run:

    gulp --tasks

Dev loop
--------

To automatically re-create the dist directory on code change, run:

    gulp watch

To have your changes automatically loaded onto a locally running JIRA or Confluence instance, first make sure that you
include `-Dconnect-js-v5=true` in your command to start the product. Then you can deploy the contents of your dist directory:

    gulp deploy

By default, this will deploy to the v5 resources directory inside your local `atlassian-connect` project, i.e.
`/<path/to/my/projects>/atlassian-connect/jsapi-v5/src/main/resources/v5`. Changes will be automatically picked up by the
running product.