"""
preprocess.py — Spotify Tracks Data Pipeline
Transforms data/archive/tracks.csv (107MB, 586k rows) into two lean static files:
  - data/yearly_averages.csv  (~99 rows)
  - data/top_tracks.csv       (~4,950 rows)

Run: python preprocess.py
"""

import pandas as pd
import numpy as np
import os

# ── 1. LOAD ───────────────────────────────────────────────────────────────────
print("Loading tracks.csv...")
df = pd.read_csv('data/archive/tracks.csv', low_memory=False)
print(f"  Loaded {len(df):,} rows")

# ── 2. EXTRACT YEAR ───────────────────────────────────────────────────────────
# release_date can be YYYY, YYYY-MM, or YYYY-MM-DD
df['year'] = df['release_date'].astype(str).str[:4]
df['year'] = pd.to_numeric(df['year'], errors='coerce')
df = df.dropna(subset=['year'])
df['year'] = df['year'].astype(int)

# ── 3. FILTER 1922–2020 ───────────────────────────────────────────────────────
df = df[(df['year'] >= 1922) & (df['year'] <= 2020)]
print(f"  After year filter (1922–2020): {len(df):,} rows")

# ── 4. CAST NUMERIC COLUMNS ───────────────────────────────────────────────────
numeric_cols = [
    'valence', 'energy', 'acousticness', 'danceability',
    'loudness', 'tempo', 'speechiness', 'popularity',
    'instrumentalness', 'liveness'
]
for col in numeric_cols:
    df[col] = pd.to_numeric(df[col], errors='coerce')

df = df.dropna(subset=['valence', 'energy', 'acousticness', 'danceability'])
print(f"  After dropping null features: {len(df):,} rows")

# ── 5. NORMALIZE LOUDNESS (dB, roughly -60 to 0) → 0–1 ───────────────────────
LOUD_MIN, LOUD_MAX = -60.0, 0.0
df['loudness_norm'] = ((df['loudness'] - LOUD_MIN) / (LOUD_MAX - LOUD_MIN)).clip(0, 1)

# ── 6. NORMALIZE TEMPO (50–220 BPM) → 0–1 ────────────────────────────────────
TEMPO_MIN, TEMPO_MAX = 50.0, 220.0
df['tempo_norm'] = ((df['tempo'] - TEMPO_MIN) / (TEMPO_MAX - TEMPO_MIN)).clip(0, 1)

# ── 7. YEARLY AVERAGES ────────────────────────────────────────────────────────
agg_cols = [
    'valence', 'energy', 'acousticness', 'danceability',
    'loudness_norm', 'tempo_norm', 'speechiness'
]

yearly = df.groupby('year')[agg_cols].mean().reset_index()
yearly = yearly.rename(columns={'loudness_norm': 'loudness', 'tempo_norm': 'tempo'})

# Add track count
track_counts = df.groupby('year').size().reset_index(name='track_count')
yearly = yearly.merge(track_counts, on='year')

# ── 8. 5-YEAR ROLLING AVERAGES (for smooth lines) ─────────────────────────────
yearly = yearly.sort_values('year').set_index('year')
smooth_cols = ['valence', 'energy', 'acousticness', 'danceability', 'loudness', 'tempo', 'speechiness']
for col in smooth_cols:
    yearly[f'{col}_smooth'] = (
        yearly[col].rolling(window=5, center=True, min_periods=1).mean()
    )
yearly = yearly.reset_index()

# Round to 4 decimal places
for col in yearly.columns:
    if col not in ('year', 'track_count'):
        yearly[col] = yearly[col].round(4)

os.makedirs('data', exist_ok=True)
yearly.to_csv('data/yearly_averages.csv', index=False)
print(f"\nSaved data/yearly_averages.csv: {len(yearly)} rows")

# Spot-check key years
for yr in [1929, 1942, 1979, 2018, 2020]:
    row = yearly[yearly['year'] == yr]
    if not row.empty:
        r = row.iloc[0]
        print(f"  {yr}: valence={r['valence']:.3f}, energy={r['energy']:.3f}, "
              f"acousticness={r['acousticness']:.3f}, danceability={r['danceability']:.3f}, "
              f"tracks={int(r['track_count'])}")

# ── 9. TOP TRACKS PER YEAR (top 50 by popularity) ────────────────────────────
print("\nBuilding top_tracks.csv...")
top_tracks = (
    df.sort_values('popularity', ascending=False)
      .groupby('year')
      .head(50)
      .reset_index(drop=True)
)

# Clean artist name: "['Artist Name', 'Other']" → "Artist Name"
def clean_artist(raw):
    s = str(raw).strip()
    # Remove outer brackets
    s = s.strip("[]")
    # Split on comma, take first
    parts = s.split(",")
    first = parts[0].strip().strip("'\"")
    return first if first else "Unknown"

top_tracks['artist'] = top_tracks['artists'].apply(clean_artist)

keep_cols = [
    'id', 'name', 'artist', 'year', 'popularity',
    'valence', 'energy', 'acousticness', 'danceability',
    'loudness_norm', 'tempo_norm', 'speechiness',
    'instrumentalness', 'liveness'
]
top_tracks = top_tracks[keep_cols].rename(columns={
    'loudness_norm': 'loudness',
    'tempo_norm': 'tempo'
})

# Round floats
float_cols = ['valence', 'energy', 'acousticness', 'danceability',
              'loudness', 'tempo', 'speechiness', 'instrumentalness', 'liveness']
for col in float_cols:
    top_tracks[col] = top_tracks[col].round(4)

# Escape any commas in name/artist (wrap in quotes handled by pandas csv writer)
top_tracks.to_csv('data/top_tracks.csv', index=False)
print(f"Saved data/top_tracks.csv: {len(top_tracks)} rows")
print(f"  Years covered: {top_tracks['year'].min()}–{top_tracks['year'].max()}")
print(f"  Avg tracks per year: {len(top_tracks)/top_tracks['year'].nunique():.1f}")
print("\nDone!")
