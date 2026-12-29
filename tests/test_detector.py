import unittest
from detector import detect_emotion


class EmotionTests(unittest.TestCase):
    def test_each_emotion(self):
        for text, expected in [
            ("I am so happy and excited!", "joy"),
            ("I feel lonely and heartbroken.", "sadness"),
            ("I'm furious and fed up.", "anger"),
            ("I am anxious and very scared.", "fear"),
            ("Wow! I didn't expect this.", "surprise"),
            ("I'm relaxed and at ease.", "calm"),
            ("The package arrived at noon.", "neutral"),
            ("", "neutral"),
        ]:
            with self.subTest(text=text):
                self.assertEqual(detect_emotion(text)["emotion"], expected)

    def test_negation(self):
        self.assertEqual(detect_emotion("I am not happy")["emotion"], "neutral")

    def test_phrase_and_booster(self):
        result = detect_emotion("I'm really fed up")
        self.assertEqual(result["matches"][0]["word"], "fed up")
        self.assertEqual(result["matches"][0]["weight"], 4.5)

    def test_mixed_emotions(self):
        result = detect_emotion("Happy but sad.")
        self.assertEqual(result["scores"]["joy"], 50)
        self.assertEqual(result["scores"]["sadness"], 50)

    def test_case_and_word_boundary(self):
        self.assertEqual(detect_emotion("HAPPY!")["emotion"], "joy")
        self.assertEqual(detect_emotion("A scarecrow in a garden.")["emotion"], "neutral")


if __name__ == "__main__":
    unittest.main()
