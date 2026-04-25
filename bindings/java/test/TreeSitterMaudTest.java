import io.github.treesitter.jtreesitter.Language;
import io.github.treesitter.jtreesitter.maud.TreeSitterMaud;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

public class TreeSitterMaudTest {
    @Test
    public void testCanLoadLanguage() {
        assertDoesNotThrow(() -> new Language(TreeSitterMaud.language()));
    }
}
