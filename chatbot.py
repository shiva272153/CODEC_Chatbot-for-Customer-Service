import json
import random
import string
import nltk
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

# Ensure NLTK data is downloaded
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
try:
    nltk.data.find('tokenizers/punkt_tab')
except LookupError:
    nltk.download('punkt_tab')
try:
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('wordnet')
try:
    nltk.data.find('corpora/omw-1.4')
except LookupError:
    nltk.download('omw-1.4')
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

from nltk.stem import WordNetLemmatizer

class Chatbot:
    def __init__(self, intents_file='intents.json'):
        self.lemmatizer = WordNetLemmatizer()
        self.intents = self.load_intents(intents_file)
        self.corpus = []
        self.tags = []
        self.prepare_data()

    def load_intents(self, file_path):
        with open(file_path, 'r') as file:
            return json.load(file)

    def prepare_data(self):
        for intent in self.intents['intents']:
            for pattern in intent['patterns']:
                self.corpus.append(pattern)
                self.tags.append(intent['tag'])

    def preprocess(self, text):
        # Tokenize and lemmatize
        stop_words = set(nltk.corpus.stopwords.words('english'))
        # Keep useful question words
        keep_words = {'how', 'what', 'who', 'where', 'when', 'why', 'which'}
        stop_words = stop_words - keep_words
        
        tokens = nltk.word_tokenize(text.lower())
        tokens = [self.lemmatizer.lemmatize(token) for token in tokens if token not in string.punctuation and token not in stop_words]
        return " ".join(tokens)

    def get_response(self, user_input):
        import re
        # Check for Order ID (e.g. #12345)
        if re.match(r'^#\d+$', user_input.strip()):
            statuses = ["Shipped", "Processing", "Delivered", "Out for Delivery", "Delayed"]
            status = random.choice(statuses)
            return f"Order {user_input} is currently **{status}**."

        # Add user input to corpus to vectorize
        self.corpus.append(user_input)
        
        # Vectorize
        tfidf_vectorizer = TfidfVectorizer(tokenizer=self.preprocess, token_pattern=None) # Use custom tokenizer
        tfidf_matrix = tfidf_vectorizer.fit_transform(self.corpus)
        
        # Calculate similarity (last element is user input)
        vals = cosine_similarity(tfidf_matrix[-1], tfidf_matrix[:-1])
        idx = vals.argsort()[0][-1]
        flat = vals.flatten()
        flat.sort()
        req_tfidf = flat[-2] # Second to last because last is the user input itself matching itself if it was there, but here we appended it so it matches itself perfectly at index -1. Wait. we appended user_input at end. matrix shape is (n+1, features). cosine_similarity of last row against all previous rows.
        
        # Remove user input from corpus for next turn
        self.corpus.pop()

        if req_tfidf < 0.2: # Threshold
            return "I am sorry! I don't understand you."
        else:
            tag = self.tags[idx]
            for intent in self.intents['intents']:
                if intent['tag'] == tag:
                    return random.choice(intent['responses'])

if __name__ == "__main__":
    bot = Chatbot()
    print("Bot is running! (Type 'quit' to exit)")
    while True:
        user_input = input("You: ")
        if user_input.lower() == 'quit':
            break
        response = bot.get_response(user_input)
        print("Bot:", response)
