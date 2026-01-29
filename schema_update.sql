-- Run this in your Supabase SQL Editor to add the missing category column
ALTER TABLE cards 
ADD COLUMN category text;

-- Optional: Create an index for faster filtering by category
CREATE INDEX idx_cards_category ON cards(category);
