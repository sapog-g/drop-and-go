import unittest
from economics import Model


class EconomicsTest(unittest.TestCase):
    def test_month(self):
        m = Model()
        self.assertEqual([round(m.result(60, t, t == 1)) for t in (3, 5, 1)], [834, -366, -2816])

    def test_coverage(self):
        m = Model()
        for t, n in [(3, 39), (5, 80), (1, 118)]:
            self.assertEqual(m.break_even(t, t == 1), n)
            self.assertLess(m.result(n - 1, t, t == 1), 0)
            self.assertGreaterEqual(m.result(n, t, t == 1), 0)

    def test_strict_advantage(self):
        m = Model()
        self.assertEqual([m.crossover(3), m.crossover(5)], [426, 142])
        self.assertAlmostEqual(m.result(425, 3), m.result(425, 1, True))

    def test_unreachable(self):
        self.assertIsNone(Model(minute=0).crossover(5))
        self.assertIsNone(Model(price=59).break_even(3))

    def test_payback(self):
        self.assertEqual(Model().payback(150, 5), 20)
        self.assertEqual(Model(unloading=15).payback(150, 5), 40)
        self.assertIsNone(Model().payback(60, 5))
