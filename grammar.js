/**
 * @file Maud grammar for tree-sitter
 * @author Julien Collet <dev@d4j.fr>
 * @license MIT
 */

const rustGrammar = require('./rust.grammar.js')

module.exports = grammar({
  ...rustGrammar,

  name: 'maud',

  rules: {
    ...rustGrammar.rules,
    
    source_file: $ => choice(
      seq('(', repeat($._maud_markup), ')'),
      seq('[', repeat($._maud_markup), ']'),
      seq('{', repeat($._maud_markup), '}'),
    ),

    _maud_markup: $ => choice(
      $._maud_html_literal,
      $.maud_block,
      $.maud_splice,
      $.maud_element,
      $._maud_control_flow,
      ';',
    ),

    _maud_html_literal: $ => choice($.string_literal, $.raw_string_literal),
  
    maud_block: $ => seq('{', repeat($._maud_markup), '}'),

    maud_splice: $ => seq('(', alias($._expression, $.rust_expression), ')'),

    maud_element: $ => seq(
      choice(
        field('name', $.maud_tag_name),
        alias($._implicit_div_class, $.maud_attribute),
        alias($._implicit_div_id, $.maud_attribute),
      ),
      repeat($.maud_attribute),
      field('body', choice(';', $.maud_block)),
    ),

    _implicit_div_class: $ => seq(
      '.',
      alias($._maud_html_name_or_markup, $.maud_attribute_value),
      optional(field('toggler', $.maud_toggler))
    ),

    _implicit_div_id: $ => seq('#',
      alias($._maud_html_name_or_markup, $.maud_attribute_value),
    ),    

    maud_tag_name: $ => seq(
      $.identifier,
      sepSuffix($._maud_fragment_separator, $._maud_html_fragment),
    ),
    
    maud_attribute_name: $ => $._maud_html_name,

    _maud_html_name: $ => sepBy1(
      $._maud_fragment_separator,
      $._maud_html_fragment,
    ),

    _maud_fragment_separator: _ => /[:\-]+/,
  
    _maud_html_fragment: $ => choice(
      $.identifier,
      $.string_literal,
      $.raw_string_literal,
      $.integer_literal,
    ),

    maud_attribute: $ => choice(
      $._implicit_div_id,
      $._implicit_div_class,
      seq(
        field('name', $.maud_attribute_name),
        optional(choice(
          seq(
            '=',
            choice(
              field('value', alias(
                $._maud_markup_no_element,
                $.maud_attribute_value,
              )),
              field('toggler', $.maud_toggler),
            ),
          ),
          field('toggler', $.maud_toggler),
        )),
      ),
    ),
    
    _maud_html_name_or_markup: $ => choice(
      $._maud_html_name,
      alias($.maud_block_no_element, $.maud_block),
      $.maud_splice,
      $._maud_control_flow_no_element,
      ';',
    ),
    
    maud_toggler : $ => seq('[', alias($._expression, $.rust_expression),']'),
  
    _maud_control_flow: $ => choice(
      $.maud_let_expr,
      $.maud_if_expr,
      $.maud_for_expr,
      $.maud_while_expr,
      $.maud_match_expr,
    ),

    maud_let_expr: $ => seq(
      '@let',
      optional($.mutable_specifier),
      field('pattern', $._pattern),
      optional(seq(
        ':',
        field('value', $._type),
      )),
      optional(seq(
        '=',
        field('value', $._expression),
      )),
      // TODO: check if the 'else' syntax is supported by Maud
      optional(seq(
        'else',
        field('alternative', $.block),
      )),
      ';',
    ),

    maud_if_expr: $ => prec.right(seq(
      '@if',
      $._condition,
      $.maud_block,
      optional($.maud_else_clause),
    )),
    maud_else_clause: $ => seq(
      '@else',
      choice($.maud_if_clause, $.maud_block),
    ),
    maud_if_clause: $ => prec.right(seq(
      'if',
      $._condition, $.maud_block,
      optional($.maud_else_clause),
    )),
    
    maud_for_expr: $ => seq(
      '@for',
      field('pattern', $._pattern),
      'in',
      field('value', $._expression),
      field('body', $.maud_block),
    ),
    
    maud_while_expr: $ => seq(
      '@while',
      field('condition', $._condition),
      field('body', $.maud_block),
    ),
    
    maud_match_expr: $ => seq(
      '@match',
      field('value', $._expression),
      field('body', $.maud_match_block),
    ),
    maud_match_block: $ => seq(
      '{',
      optional(seq(
        repeat($.maud_match_arm),
        alias($.maud_last_match_arm, $.maud_match_arm),
      )),
      '}',
    ),
    maud_match_arm: $ => prec.right(seq(
      repeat(choice($.attribute_item, $.inner_attribute_item)),
      field('pattern', $.match_pattern),
      '=>',
      seq(field('value', $._maud_markup), ','),
    )),
    maud_last_match_arm: $ => seq(
      repeat(choice($.attribute_item, $.inner_attribute_item)),
      field('pattern', $.match_pattern),
      '=>',
      field('value', $._maud_markup),
    ),

    // NoElement tokens

    _maud_markup_no_element: $ => choice(
      alias($.maud_block_no_element, $.maud_block),
      $._maud_html_literal,
      $.maud_splice,
      $._maud_control_flow_no_element,
      ';',
    ),

    maud_block_no_element: $ => seq(
      '{', repeat($._maud_markup_no_element), '}',
    ),

    _maud_control_flow_no_element: $ => choice(
      $.maud_let_expr_no_element,
      $.maud_if_expr_no_element,
      $.maud_for_expr_no_element,
      $.maud_while_expr_no_element,
      $.maud_match_expr_no_element,
    ),

    maud_let_expr_no_element: $ => seq(
      '@let',
      optional($.mutable_specifier),
      field('pattern', $._pattern),
      optional(seq(
        ':',
        field('value', $._type),
      )),
      optional(seq(
        '=',
        field('value', $._expression),
      )),
      // TODO: check if the 'else' syntax is supported by Maud
      optional(seq(
        'else',
        field('alternative', $.block),
      )),
      ';',
    ),

    maud_if_expr_no_element: $ => prec.right(seq(
      '@if',
      $._condition,
      alias($.maud_block_no_element, $.maud_block),
      optional($.maud_else_clause_no_element),
    )),
    maud_else_clause_no_element: $ => seq(
      '@else',
      choice($.maud_if_clause_no_element, $.maud_block),
    ),
    maud_if_clause_no_element: $ => prec.right(seq(
      'if',
      $._condition,
      alias($.maud_block_no_element, $.maud_block),
      optional($.maud_else_clause_no_element),
    )),
    
    maud_for_expr_no_element: $ => seq(
      '@for',
      field('pattern', $._pattern),
      'in',
      field('value', $._expression),
      field('body', alias($.maud_block_no_element, $.maud_block)),
    ),
    
    maud_while_expr_no_element: $ => seq(
      '@while',
      field('condition', $._condition),
      field('body', alias($.maud_block_no_element, $.maud_block)),
    ),
    
    maud_match_expr_no_element: $ => seq(
      '@match',
      field('value', $._expression),
      field('body', alias($.maud_match_block_no_element, $.maud_block)),
    ),
    maud_match_block_no_element: $ => seq(
      '{',
      optional(seq(
        repeat($.maud_match_arm_no_element),
        alias($.maud_last_match_arm_no_element, $.maud_match_arm),
      )),
      '}',
    ),
    maud_match_arm_no_element: $ => prec.right(seq(
      repeat(choice($.attribute_item, $.inner_attribute_item)),
      field('pattern', $.match_pattern),
      '=>',
      seq(field('value', $._maud_markup_no_element), ','),
    )),
    maud_last_match_arm_no_element: $ => seq(
      repeat(choice($.attribute_item, $.inner_attribute_item)),
      field('pattern', $.match_pattern),
      '=>',
      field('value', $._maud_markup_no_element),
    ),
  }
})

// Helper functions

function sepBy1(sep, rule) {
  return seq(rule, repeat(seq(sep, rule)));
}

function sepSuffix(sep, rule) {
  return optional(repeat(seq(sep, rule)));
}
