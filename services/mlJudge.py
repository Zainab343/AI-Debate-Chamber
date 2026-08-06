import pandas as pd
import numpy as np

# Machine Learning libraries
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

class DebateRegressionJudge:
    def __init__(self):
        self.model = None # Your sklearn model will live here
        
    def extract_NLP_features(self, text):
        """
        Machine Learning models require numerical features instead of raw text.

        We use:
        - Word Count: Measures the amount of information in an argument.
        - Complexity Score: Average word length, which estimates language complexity.
        - Sentiment: Simple positive vs. negative word ratio.
        """

        words = text.split()

        # Total number of words
        word_count = len(words)

        # Average word length (complexity)
        if word_count > 0:
            complexity_score = sum(len(word) for word in words) / word_count
        else:
            complexity_score = 0

        # Very simple sentiment calculation
        positive_words = [
            "good", "great", "excellent", "beneficial",
            "positive", "strong", "effective", "success"
        ]

        negative_words = [
            "bad", "poor", "harmful", "negative",
            "weak", "failure", "danger", "problem"
        ]

        positive_count = sum(
            1 for word in words
            if word.lower().strip(".,!?") in positive_words
        )

        negative_count = sum(
            1 for word in words
            if word.lower().strip(".,!?") in negative_words
        )

        total_sentiment_words = positive_count + negative_count

        if total_sentiment_words == 0:
            sentiment = 0
        else:
            sentiment = (positive_count - negative_count) / total_sentiment_words

        return {
            "word_count": word_count,
            "complexity_score": complexity_score,
            "sentiment": sentiment
        }

    def train_model(self, dataset_path):
        """
        Trains the Regression Model to score debates based on human data.
        """
        print(f"Loading dataset from {dataset_path}...")

        # Load the dataset
        df = pd.read_csv(dataset_path)

        X = []
        y = []

        # Convert each debate into numerical features
        for _, row in df.iterrows():

            features = self.extract_NLP_features(row["debate_text"])

            X.append([
                features["word_count"],
                features["complexity_score"],
                features["sentiment"]
            ])

            y.append(row["human_persuasiveness_score"])

        # Split into training and testing sets
        X_train, X_test, y_train, y_test = train_test_split(
            X,
            y,
            test_size=0.2,
            random_state=42
        )

        # Train the Random Forest model
        self.model = RandomForestRegressor(
            n_estimators=100,
            random_state=42
        )

        self.model.fit(X_train, y_train)

        # Predict on test data
        predictions = self.model.predict(X_test)

        # Calculate evaluation metrics
        mse = mean_squared_error(y_test, predictions)
        r2 = r2_score(y_test, predictions)

        print("Model Trained Successfully!")

        return {
            "mse": round(mse, 3),
            "r2_score": round(r2, 3)
        }

    def predict_score(self, text):
        """
        Predicts the persuasiveness score of a debate argument.
        """

        if self.model is None:
            raise Exception("Model is not trained yet!")

        # Extract features from the input text
        features = self.extract_NLP_features(text)

        # Convert features into the format expected by sklearn
        X = [[
            features["word_count"],
            features["complexity_score"],
            features["sentiment"]
        ]]

        # Predict the score
        score = self.model.predict(X)

        return round(float(score[0]), 2)