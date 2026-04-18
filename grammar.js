/**
 * @file Maud grammar for tree-sitter
 * @author Julien Collet <dev@d4j.fr>
 * @license MIT
 */

const rustGrammar = require('./rust.grammar.js')

module.exports = grammar({
  ...rustGrammar,

  name: 'maud',

  conflicts: $ => [...rustGrammar.conflicts($)],

  rules: {
    ...rustGrammar.rules,
    
    source_file: $ => seq('{', repeat($._markup), '}'),

    _markup: $ => choice(
      // $.maud_block,
      $._html_literal,
      $.splice,
      $.element,
      $._control_flow,
      // ';',
    ),

    maud_block: $ => seq(
      '{',
      repeat($._markup),
      '}',
    ),

    splice: $ => seq('(', alias($._expression, $.rust_expression), ')'),

    element: $ => seq(
      choice($._tag_name, $.maud_attribute),
      repeat($.maud_attribute),
      choice(';', $.maud_block),
    ),

    _tag_name: $ => prec(1, alias($.htmlName, $.tag_name)),

    htmlName: _ => /[0-9a-zA-Z][0-9a-zA-Z:\-]*/,

    maud_attribute: $ => choice(
      seq('.', $._quotable_attribute_name, optional($.toggler)),
      seq('#', $._quotable_attribute_name),
      seq(alias($.htmlName, $.attribute_name), choice(
        seq('=', alias($._markup_no_element, $.attribute_value)),
        seq('=', alias($.toggler, $.attribute_value)),
        optional($.toggler),
      )),
    ),
    
    _quotable_attribute_name: $ => choice(alias($.htmlName, $.attribute_name), $.string_literal),
    
    toggler : $ => seq('[', alias($._expression, $.rust_expression),']'),
  
    _control_flow: $ => choice(
      // $._let_expr,
      $.if_expr,
      // $._for_expr,
      // $._while_expr,
      // $._match_expr,
    ),
    _let_expr: $ => seq(alias('@let', $.keyword), 'TODO'),

    if_expr: $ => prec.right(seq(alias('@if', $.keyword), $._condition, $.maud_block, optional($.maud_else_clause))),
    maud_else_clause: $ => seq (alias('@else', $.keyword), choice($.maud_if_clause, $.maud_block)),
    maud_if_clause: $ => prec.right(seq(alias('if', $.keyword), $._condition, $.maud_block, optional($.maud_else_clause))),
    
    _for_expr: $ => seq(alias('@for', $.keyword), 'TODO'),
    _while_expr: $ => seq(alias('@while', $.keyword), 'TODO'),
    _match_expr: $ => seq(alias('@match', $.keyword), 'TODO'),

    _html_literal: $ => choice($.string_literal, $.raw_string_literal),
  
    // NoElement tokens
    _markup_no_element: $ => choice(
      // $._block_no_element,
      $._html_literal,
      $.splice,
      // $.controlFlowNoElement,
      // ';', // TODO check is useful
    ),

    _block_no_element: $ => seq(
      '{',
      // choice(
        $.splice,
        // $.controlFlowNoElement,
        // ';',
      // ),
      '}',
    ),

    controlFlowNoElement: _ => "NOT IMPLEMENTED", // TODO check if useful
  }
})
