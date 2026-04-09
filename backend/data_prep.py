import pandas as pd
import os

# Define the path to our data folder
data_dir = "data"

# Let's write a function to list all the files we downloaded
def inspect_files():
    print("--- Files in Data Directory ---")
    files = os.listdir(data_dir)
    for file in files:
        print(f"- {file}")
    print("\n")
    return files

# Let's try reading the first CSV file we find to see its structure
def peek_at_csv(files):
    for file in files:
        if file.endswith('.csv'):
            print(f"--- Peeking inside {file} ---")
            file_path = os.path.join(data_dir, file)
            try:
                # Read the CSV and print the first 3 rows
                df = pd.read_csv(file_path)
                print(f"Total Rows: {len(df)}")
                print(f"Columns: {list(df.columns)}")
                print("\nFirst 3 rows:")
                print(df.head(3))
                print("\n" + "="*50 + "\n")
            except Exception as e:
                print(f"Could not read {file}: {e}")

if __name__ == "__main__":
    downloaded_files = inspect_files()
    peek_at_csv(downloaded_files)