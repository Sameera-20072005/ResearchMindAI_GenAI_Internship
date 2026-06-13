import unittest
from app.agents.graph import agents_graph

class TestAgents(unittest.TestCase):
    def test_graph_compilation(self):
        # Verify the graph compiles and has the correct nodes
        self.assertIsNotNone(agents_graph)
        node_names = list(agents_graph.nodes.keys())
        
        self.assertIn("summary_agent", node_names)
        self.assertIn("methodology_agent", node_names)
        self.assertIn("gap_agent", node_names)
        self.assertIn("contradiction_agent", node_names)
        self.assertIn("novelty_agent", node_names)
        self.assertIn("radar_agent", node_names)
        self.assertIn("judge_agent", node_names)
        self.assertIn("lit_map_agent", node_names)
        self.assertIn("evidence_agent", node_names)

if __name__ == "__main__":
    unittest.main()
