-- Sample Data for AI Interview Coach SQLite Database

INSERT INTO users (id, name, email, password_hash, target_role, created_at)
VALUES (
    'usr_demo_001',
    'Alex Rivera',
    'alex@example.com',
    '$2a$10$X8A2vQ00ZgP.9Z.vU8r9e.uH1vS4RkZ2K4kZ2K4kZ2K4kZ2K4kZ2K', -- hashed 'password123'
    'Python Developer',
    '2026-07-20 10:00:00'
);

INSERT INTO interviews (
    id, user_id, role, experience_level, difficulty, question_count, 
    status, duration_seconds, overall_score, communication_score, technical_score, 
    feedback_json, created_at, completed_at
) VALUES (
    'int_demo_001',
    'usr_demo_001',
    'Python Developer',
    'Junior',
    'Medium',
    5,
    'completed',
    720,
    88,
    85,
    90,
    '{"strengths":["Deep understanding of Python list comprehensions and GIL","Clear structure in answering technical trade-offs"],"weaknesses":["Could expand more on error handling in async functions"],"improvements":["Practice explaining memory management and generator iterators in Python"],"resources":[{"title":"Python Docs - Asyncio","type":"Documentation","url":"https://docs.python.org/3/library/asyncio.html"},{"title":"Real Python - Memory Management","type":"Article","url":"https://realpython.com/python-memory-management/"}]}',
    '2026-07-22 14:30:00',
    '2026-07-22 14:42:00'
);
