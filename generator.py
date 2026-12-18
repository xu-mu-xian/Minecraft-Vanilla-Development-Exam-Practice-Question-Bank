import sqlite3

bank = 'bank.db'
schema = 'schema.sql'

conn = sqlite3.connect(bank)
cursor = conn.cursor()

with open(schema, 'r', encoding='utf-8') as f:
  sql_script = f.read()

cursor.executescript(sql_script)
conn.commit()