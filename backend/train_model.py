import pandas as pd
import pickle
from sklearn.feature_extraction.text import TfidfVectorizer

print("Starting model training...")

# 1. Load and clean the data
df = pd.read_csv('data.csv')
df = df.dropna(subset=['categories', 'title'])
df['categories_clean'] = df['categories'].astype(str).str.lower().str.replace('[^a-z0-9\s]', '', regex=True)

# 2. Train the TF-IDF Vectorizer
print("Training TF-IDF Vectorizer...")
tfidf = TfidfVectorizer(stop_words='english')
tfidf_matrix = tfidf.fit_transform(df['categories_clean'])

# 3. Create a lightweight version of the dataframe to save space
df_lite = df[['title', 'authors', 'categories', 'average_rating', 'ratings_count', 'categories_clean']].copy()

# 4. Save everything to .pkl files
print("Saving models to .pkl files...")
with open('tfidf_vectorizer.pkl', 'wb') as f:
    pickle.dump(tfidf, f)

with open('tfidf_matrix.pkl', 'wb') as f:
    pickle.dump(tfidf_matrix, f)

with open('book_data.pkl', 'wb') as f:
    pickle.dump(df_lite, f)

print("Success! Models are trained and saved. You can now run your Node server.")