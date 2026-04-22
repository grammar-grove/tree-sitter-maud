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
    
    source_file: $ => choice(
      seq('(', repeat($._maud_markup), ')'),
      seq('[', repeat($._maud_markup), ']'),
      seq('{', repeat($._maud_markup), '}'),
    ),

    _maud_markup: $ => choice(
      $.maud_block,
      $._maud_html_literal,
      $.maud_splice,
      $.maud_element,
      $._maud_control_flow,
      ';',
    ),

    maud_block: $ => seq(
      '{',
      repeat($._maud_markup),
      '}',
    ),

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
      repeat(seq(/[:\-]+/, $._maud_html_fragment)),
    ),
    
    maud_attribute_name: $ => seq(
      $._maud_html_fragment,
      repeat(seq(/[:\-]+/, $._maud_html_fragment)),
    ),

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
              alias($._maud_markup_no_element, $.maud_attribute_value),
              field('toggler', $.maud_toggler),
            ),
          ),
          field('toggler', $.maud_toggler),
        )),
      ),
    ),
    
    _maud_html_name_or_markup: $ => choice(
      alias($.maud_attribute_name, "HIDDEN"),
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
      alias('@let', $.maud_keyword),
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
      alias('@if', $.maud_keyword),
      $._condition,
      $.maud_block,
      optional($.maud_else_clause),
    )),
    maud_else_clause: $ => seq(
      alias('@else', $.maud_keyword),
      choice($.maud_if_clause, $.maud_block),
    ),
    maud_if_clause: $ => prec.right(seq(
      alias('if', $.maud_keyword),
      $._condition, $.maud_block,
      optional($.maud_else_clause),
    )),
    
    maud_for_expr: $ => seq(
      alias('@for', $.maud_keyword),
      field('pattern', $._pattern),
      'in',
      field('value', $._expression),
      field('body', $.maud_block),
    ),
    
    maud_while_expr: $ => seq(
      alias('@while', $.maud_keyword),
      field('condition', $._condition),
      field('body', $.maud_block),
    ),
    
    maud_match_expr: $ => seq(
      alias('@match', $.maud_keyword),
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

    _maud_html_literal: $ => choice($.string_literal, $.raw_string_literal),
  
    // NoElement tokens
    _maud_markup_no_element: $ => choice(
      alias($.maud_block_no_element, $.maud_block),
      $._maud_html_literal,
      $.maud_splice,
      $._maud_control_flow_no_element,
      ';',
    ),

    maud_block_no_element: $ => seq(
      '{',
      repeat($._maud_markup_no_element),
      '}',
    ),

    _maud_control_flow_no_element: _ => "NOT IMPLEMENTED", // TODO check if useful
    _maud_control_flow_no_element: $ => choice(
      $.maud_let_expr_no_element,
      $.maud_if_expr_no_element,
      $.maud_for_expr_no_element,
      $.maud_while_expr_no_element,
      $.maud_match_expr_no_element,
    ),

    maud_let_expr_no_element: $ => seq(
      alias('@let', $.maud_keyword),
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
      alias('@if', $.maud_keyword),
      $._condition,
      alias($.maud_block_no_element, $.maud_block),
      optional($.maud_else_clause_no_element),
    )),
    maud_else_clause_no_element: $ => seq(
      alias('@else', $.maud_keyword),
      choice($.maud_if_clause_no_element, $.maud_block),
    ),
    maud_if_clause_no_element: $ => prec.right(seq(
      alias('if', $.maud_keyword),
      $._condition,
      alias($.maud_block_no_element, $.maud_block),
      optional($.maud_else_clause_no_element),
    )),
    
    maud_for_expr_no_element: $ => seq(
      alias('@for', $.maud_keyword),
      field('pattern', $._pattern),
      'in',
      field('value', $._expression),
      field('body', alias($.maud_block_no_element, $.maud_block)),
    ),
    
    maud_while_expr_no_element: $ => seq(
      alias('@while', $.maud_keyword),
      field('condition', $._condition),
      field('body', alias($.maud_block_no_element, $.maud_block)),
    ),
    
    maud_match_expr_no_element: $ => seq(
      alias('@match', $.maud_keyword),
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
