# tree-sitter-maud

[![MIT License](https://img.shields.io/badge/license-MIT-blue)](https://opensource.org/licenses/MIT)

A [tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for [Maud](https://maud.lambda.xyz/), an HTML template library for Rust.

It allows highlighting of both the Maud DSL and spliced Rust code.

## Usage

This grammar should to be [injected](https://tree-sitter.github.io/tree-sitter/3-syntax-highlighting.html?highlight=injection#language-injection) into the `html!` macro content capture node of the [tree-sitter-rust](https://github.com/tree-sitter/tree-sitter-rust) grammar, with an injection query like this (to be added to the `injections.scm` file of your Rust tree-sitter configuration):

```
((macro_invocation
   macro:
     [
       (scoped_identifier
         name: (_) @_macro_name)
       (identifier) @_macro_name
     ]
   (token_tree) @injection.content)
 (#eq? @_macro_name "html")
 (#set! injection.language "maud")
 (#set! injection.include-children))
```

## Editor support

### Helix

To add the Maud language to your Helix configuration (located in `~/.config/helix/config/` on Linux and Mac and `%AppData%\helix\` on Windows):

1. Declare the Maud language and grammar in your `languages.toml` configuration file by adding:

```ini
[[language]]
name = "maud"
scope = "source.maud"
file-types = []

[[grammar]]
name = "maud"
source = { git = "https://github.com/jjx-lab/tree-sitter-maud.git", rev = "COMMIT_ID" }
```

, where COMMIT_ID is the commit ID of the release (a [bug](https://github.com/helix-editor/helix/issues/5111) in Helix prevents tag-based fetching of grammars).

2. Fetch and build the grammar by running `hx --grammar fetch` and `hx --grammar build`. You can check that it is working by running `hx --health`, whose output should include the following line:

```
maud          None          None          None          ✓             ✘             ✘
```

3. Configure `runtime/queries/rust/injections.scm` to inject the Maud grammar at the `html!` macro. Helix default configuration already includes an injection for the `html!` macro, which must be modified. Look for the following block:
```
((macro_invocation
   macro:
     [
       (scoped_identifier
         name: (_) @_macro_name)
       (identifier) @_macro_name
     ]
   (token_tree) @injection.content)
 (#eq? @_macro_name "html")
 (#set! injection.language "html")
 (#set! injection.include-children))
```
 and replace `(#set! injection.language "html")` by `(#set! injection.language "maud")`.

4. Create a `runtime/queries/maud/` directory and copy into it the `highlights.scm` and `highlights-rust.scm` files from the [`queries` directory](queries).

More information is available in the [Helix documentation](https://docs.helix-editor.com/guides/adding_languages.html).

### Neovim

Here is a working configuration for Neovim using the [lazy](https://github.com/folke/lazy.nvim) plugin manager and [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter).

1. Add the following plugin spec to your lazy configuration (only the first part is specific to Maud, the end is a standard highlighting and indenting setup):

```lua
  {
    'nvim-treesitter/nvim-treesitter',
    branch = 'main',
    lazy = false,
    build = ':TSUpdate',
    config = function()
      -- Add maud to the parsers list
      vim.api.nvim_create_autocmd('User', {
          pattern = 'TSUpdate',
          callback = function()
            require('nvim-treesitter.parsers').maud = {
              install_info = {
                url = 'https://github.com/jjx-lab/tree-sitter-maud',
                -- revision = <sha>, -- commit hash for revision to check out; HEAD if missing
                queries = 'queries',
              },
            }
          end,
      })

      -- Install languages
      require('nvim-treesitter').install { 'rust', 'maud' }

      -- Enable syntax highlighting and indentation
      local langs = { 'c', 'lua', 'rust', 'vim', 'vimdoc' }
      local group = vim.api.nvim_create_augroup('MyTreesitterSetup', { clear = true })
      vim.api.nvim_create_autocmd('FileType', {
        group = group,
        pattern = langs,
        callback = function(args)
          -- Enable highlighting for the buffer
          vim.treesitter.start(args.buf)

          -- Enable indentation for the buffer
          vim.bo[args.buf].indentexpr = "v:lua.require'nvim-treesitter'.indentexpr()"
        end,
      })
    end  
  }
```

2. The nvim-treesitter default configuration includes an injection for the `html!` macro that must be replaced. In `~/.local/share/nvim/site/queries/rust/injections.scm`, replace the bloc

```
(macro_invocation
  macro: [
    (scoped_identifier
      name: (_) @injection.language)
    (identifier) @injection.language
  ]
  (token_tree) @injection.content
  (#any-of? @injection.language "slint" "html" "json" "xml")
  (#offset! @injection.content 0 1 0 -1)
  (#set! injection.include-children))
```
by
```
(macro_invocation
  macro: [
    (scoped_identifier
      name: (_) @injection.language)
    (identifier) @injection.language
  ]
  (token_tree) @injection.content
  (#any-of? @injection.language "slint" "json" "xml")
  (#offset! @injection.content 0 1 0 -1)
  (#set! injection.include-children))

((macro_invocation
   macro:
     [
       (scoped_identifier
         name: (_) @_macro_name)
       (identifier) @_macro_name
     ]
   (token_tree) @injection.content)
 (#eq? @_macro_name "html")
 (#set! injection.language "maud")
 (#set! injection.include-children))
```

`:checkhealth nvim-sitter` output should then include:

```
Installed languages     H L F I J ~
- maud                  ✓ . . . .
- rust                  ✓ ✓ ✓ ✓ ✓
```
and `:checkhealth vim.treesitter` output should include:
```
Treesitter parsers ~

- ✅ OK Parser: maud                      ABI: 15, path: /home/USERNAME/.local/share/nvim/site/parser/maud.so


Treesitter queries ~

- ✅ OK maud            highlights      /home/USERNAME/.local/share/nvim/site/queries/maud
- ✅ OK maud            highlights-rust /home/USERNAME/.local/share/nvim/site/queries/maud

```

## Acknowledgements

This project is inspired by the [tree-sitter-rstml](https://github.com/rayliwell/tree-sitter-rstml) grammar.

It includes large parts of the [tree-sitter-rust](https://github.com/tree-sitter/tree-sitter-rust) grammar.

## License

Licensed under the [MIT License](https://opensource.org/license/MIT).

Copyright © 2026 Julien Collet
