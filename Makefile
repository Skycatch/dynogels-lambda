REPORTER ?= list
SRC = $(shell find index.js lib -name "*.js" -type f | sort)
TESTSRC = $(shell find test -name "*.js" -type f | sort)

default: test

lint:
	npm run lint

test-unit: lint
	@node node_modules/.bin/mocha \
		--reporter $(REPORTER) \
		--ui bdd \
		test/*-test.js

test-integration: lint
	@node node_modules/.bin/mocha \
		--reporter spec \
		--ui bdd \
		test/integration/*-test.js

test-cov: lint
	@node_modules/.bin/istanbul cover \
		--report lcov \
		node_modules/mocha/bin/mocha.js -- $(TESTSRC)

test-cov-html: lint
	@node_modules/.bin/istanbul cover \
		--report html \
		node_modules/mocha/bin/mocha.js -- $(TESTSRC)

coverage: lint
	@node_modules/.bin/istanbul cover node_modules/mocha/bin/mocha.js -- $(TESTSRC)
	@node_modules/.bin/istanbul check-coverage

test-io: lint
	@node node_modules/.bin/mocha \
		--reporter $(REPORTER) \
		--ui bdd \
		--grep "stream data after handling retryable error" \
		test/*-test.js

test: test-unit test-integration

.PHONY: test test-cov test-cov-html
