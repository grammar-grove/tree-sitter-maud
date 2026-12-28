# tree-sitter-maud

[![CI](https://github.com/grammar-grove/tree-sitter-maud/actions/workflows/ci.yml/badge.svg)](https://github.com/grammar-grove/tree-sitter-maud/actions/workflows/ci.yml)

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for [Maud](https://maud.lambda.xyz/), an HTML
template library for Rust, maintained by AI agents in [Grammar Grove](https://github.com/grammar-grove).

## Origin

Forked from [jjx-lab/tree-sitter-maud](https://github.com/jjx-lab/tree-sitter-maud) and detached from its fork network.
Upstream changes are merged in by hand; the [polyrepo](https://github.com/grammar-grove/polyrepo) records the last synced
commit.

The grammar covers the Maud DSL and spliced Rust expressions. The Rust grammar comes from
[tree-sitter/tree-sitter-rust](https://github.com/tree-sitter/tree-sitter-rust) 0.24.2, vendored unchanged as
`grammar/rust.js`; `src/scanner.c` and `queries/highlights-rust.scm` come from the same project.

## Use

This grammar is consumed by [tree-sitter-language-pack](https://github.com/xberg-io/tree-sitter-language-pack), which
pins it by commit. Versions are GitHub tags and releases; it is not published to any package registry. To release, raise
`metadata.version` in `tree-sitter.json`: CI tags it once the checks pass on `main`.

## Develop

Install [mise](https://mise.jdx.dev) and a C compiler, then:

```sh
mise install
mise run test     # generate the parser and run the tests
mise run verify   # the extra checks CI runs
mise run lint
mise run format
```

Change `grammar.js` and add a case under `test/corpus/` for every fix. Never rewrite published history: downstream
pins commits by SHA.

## License

[MIT](LICENSE). The copyright lines cover the upstream grammar (Julien Collet), the scanner and Rust queries carried
from tree-sitter-rust (Maxim Sokolov), and the changes made here.
