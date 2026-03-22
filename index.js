'use strict';

const { detectProject } = require('./lib/detector');
const { generateGitignore, findMissingEntries } = require('./lib/generator');
const { checkTrackedFiles } = require('./lib/checker');

module.exports = { detectProject, generateGitignore, findMissingEntries, checkTrackedFiles };
