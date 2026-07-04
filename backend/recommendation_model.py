import sys
import json
import pickle
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

# 1. Load the pre-trained models from the .pkl files into memory
try:
    with open('tfidf_vectorizer.pkl', 'rb') as f:
        tfidf = pickle.load(f)
    with open('tfidf_matrix.pkl', 'rb') as f:
        tfidf_matrix = pickle.load(f)
    with open('book_data.pkl', 'rb') as f:
        df = pickle.load(f)
except Exception as e:
    # If the files are missing, tell Node.js there is an error
    print(json.dumps({"error": "Model files missing. Run python train_model.py first."}))
    sys.exit(1)

def get_recommendations(genres):
    # 2. Process User Input
    genre_clean = genres.lower()
    
    # Transform input using the pre-loaded vectorizer
    genre_vector = tfidf.transform([genre_clean])
    
    # 3. Calculate Similarity against the pre-loaded matrix
    sim_scores = cosine_similarity(genre_vector, tfidf_matrix).flatten()
    df['sim_score'] = sim_scores
    
    # 4. Filter and Sort Matches
    matches = df[df['sim_score'] > 0]
    if matches.empty:
        return []
        
    matches = matches.sort_values(by=['sim_score', 'average_rating', 'ratings_count'], ascending=[False, False, False])
    
    # 5. Return top 5
    top_books = matches[['title', 'authors', 'categories', 'average_rating']].head(5)
    top_books = top_books.where(pd.notnull(top_books), None) 
    
    return top_books.to_dict(orient='records')

if __name__ == "__main__":
    # This runs when Node.js triggers the script
    if len(sys.argv) > 1:
        user_input = " ".join(sys.argv[1:])
        recommendations = get_recommendations(user_input)
        print(json.dumps(recommendations))
    else:
        print(json.dumps([]))