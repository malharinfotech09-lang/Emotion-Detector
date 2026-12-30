import unittest
from detector import detect_emotion

class EmotionTests(unittest.TestCase):
    def test_categories(self):
        cases=[("So happy and excited!","joy"),("I feel lonely","sadness"),("I am furious","anger"),("I'm scared","fear"),("Wow, unexpected!","surprise"),("I feel at ease","calm"),("The bus arrived","neutral"),("","neutral")]
        for text,expected in cases:
            with self.subTest(text=text):
                self.assertEqual(detect_emotion(text)["emotion"],expected)
    def test_negation(self):
        self.assertEqual(detect_emotion("I'm not happy")["emotion"],"neutral")
    def test_phrase_and_intensity(self):
        self.assertEqual(detect_emotion("I'm really fed up")["matches"][0]["weight"],4.5)
    def test_mixture(self):
        self.assertEqual(detect_emotion("Happy but sad")["scores"]["joy"],50)
    def test_case(self):
        self.assertEqual(detect_emotion("HAPPY!")["emotion"],"joy")

if __name__=="__main__":
    unittest.main()
