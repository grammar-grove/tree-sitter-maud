/* The MIT License (MIT)

Copyright (c) 2024 Ryan Halliwell

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. */

/**
 * Rust tree-sitter grammar extractor.
 *
 * Warning, this file is evil.
 *
 * @author Ryan Halliwell <git@rayliwell.com>
 * @license MIT
 */

const fs = require('node:fs')

/**
 * Tree-sitter grammar specification extractor. This function modifies
 * module.exports in the global scope.
 *
 * @param {string} code Valid JavaScript code containing a call to a function
 * called grammar.
 */
function extract(code) {
  'use strict'

  /**
   * This function leaks into the eval context and returns the object
   * that was used to specify the tree-sitter grammar.
   */
  const grammar = x => x

  eval(code)
}

const path = require.resolve('tree-sitter-rust/grammar')
const file = fs.readFileSync(path, {
  encoding: 'utf-8',
  flag: 'r',
})

extract(file)
// The module.exports object has already been mutated in the eval context.
