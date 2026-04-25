package tree_sitter_maud_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_maud "github.com/tree-sitter/tree-sitter-maud/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_maud.Language())
	if language == nil {
		t.Errorf("Error loading Maud grammar")
	}
}
