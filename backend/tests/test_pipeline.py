import unittest
from app.pipeline import segment_sections, chunk_text

class TestPipeline(unittest.TestCase):
    def test_segment_sections(self):
        text = """
        Abstract
        This is the abstract content.
        
        1. Introduction
        This is the introduction text.
        
        3. Methodology
        This is the methodology setup.
        
        4. Evaluation
        This is the experiment evaluation.
        
        6. Conclusion
        This is the final conclusion block.
        """
        
        sections = segment_sections(text)
        self.assertIsNotNone(sections)
        self.assertIn("abstract", sections)
        self.assertIn("introduction", sections)
        self.assertIn("methodology", sections)
        self.assertIn("evaluation", sections)
        self.assertIn("conclusion", sections)
        
    def test_chunk_text(self):
        text = "abcdefghijklmnopqrstuvwxyz" * 10
        chunks = chunk_text(text, chunk_size=20, chunk_overlap=5)
        self.assertTrue(len(chunks) > 1)
        self.assertTrue(all(len(c) <= 20 for c in chunks))

if __name__ == "__main__":
    unittest.main()
