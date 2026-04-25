import XCTest
import SwiftTreeSitter
import TreeSitterMaud

final class TreeSitterMaudTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_maud())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Maud grammar")
    }
}
