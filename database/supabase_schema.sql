-- School Equipment Borrowing System (PostgreSQL / Supabase)
-- Run once in the Supabase SQL Editor. The DROP lines let you re-run it to reset the data.
DROP TABLE IF EXISTS return_records, borrowing_details, borrowings, equipment, categories, staff, borrowers;

CREATE TABLE categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(50) NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE borrowers (
  id             SERIAL PRIMARY KEY,
  borrower_type  VARCHAR(10)  NOT NULL CHECK (borrower_type IN ('student', 'teacher')),
  full_name      VARCHAR(100) NOT NULL,
  student_number VARCHAR(20)  NOT NULL UNIQUE,
  course         VARCHAR(50),
  contact_number VARCHAR(20)
);

CREATE TABLE staff (
  id        SERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  username  VARCHAR(30)  NOT NULL UNIQUE
);

CREATE TABLE equipment (
  id          SERIAL PRIMARY KEY,
  category_id INT          NOT NULL REFERENCES categories(id),
  name        VARCHAR(100) NOT NULL,
  quantity    INT          NOT NULL CHECK (quantity >= 0),
  UNIQUE (category_id, name)
);

-- Major table
CREATE TABLE borrowings (
  id          SERIAL PRIMARY KEY,
  borrower_id INT  NOT NULL REFERENCES borrowers(id),
  staff_id    INT  NOT NULL REFERENCES staff(id),
  borrow_date DATE NOT NULL,
  due_date    DATE NOT NULL,
  status      VARCHAR(10) NOT NULL DEFAULT 'Borrowed' CHECK (status IN ('Borrowed', 'Returned')),
  CHECK (due_date >= borrow_date)
);

CREATE TABLE borrowing_details (
  id           SERIAL PRIMARY KEY,
  borrowing_id INT NOT NULL REFERENCES borrowings(id) ON DELETE CASCADE,
  equipment_id INT NOT NULL REFERENCES equipment(id),
  quantity     INT NOT NULL CHECK (quantity >= 1),
  UNIQUE (borrowing_id, equipment_id)
);

CREATE TABLE return_records (
  id                  SERIAL PRIMARY KEY,
  borrowing_id        INT  NOT NULL UNIQUE REFERENCES borrowings(id) ON DELETE CASCADE,
  return_date         DATE NOT NULL,
  equipment_condition VARCHAR(10) NOT NULL CHECK (equipment_condition IN ('Good', 'Damaged', 'Lost'))
);

-- SAMPLE DATA (replace with the data from your Database project if it differs)
INSERT INTO categories (name) VALUES ('Audio-Visual'), ('Laboratory'), ('Sports'), ('Computing');

INSERT INTO borrowers (borrower_type, full_name, student_number, course, contact_number) VALUES
  ('student', 'Maria Santos',     '2024-0001', 'BSIT', '0917 123 4567'),
  ('student', 'Juan Dela Cruz',   '2024-0002', 'BSED', '0918 765 4321'),
  ('teacher', 'Ana Reyes',        'T-0001',    'Science Department', NULL),
  ('student', 'Carlo Mendoza',    '2024-0003', 'BSIT', '0920 555 0134'),
  ('student', 'Bea Villanueva',   '2024-0004', 'BSBA', '0921 555 0177'),
  ('teacher', 'Jose Ramirez',     'T-0002',    'PE Department', '0915 555 0190'),
  ('student', 'Kristine Aquino',  '2024-0005', 'BSCS', NULL),
  ('student', 'Paolo Bautista',   '2024-0006', 'BSED', '0933 555 0112');

INSERT INTO staff (full_name, username) VALUES ('Mr. Ramon Cruz', 'rcruz'), ('Ms. Liza Garcia', 'lgarcia');

INSERT INTO equipment (category_id, name, quantity) VALUES
  (1, 'Projector', 5), (1, 'Microphone', 8), (2, 'Microscope', 10),
  (2, 'Beaker Set', 15), (3, 'Basketball', 12), (4, 'Laptop', 6);

-- Dates are relative to today so the list always has active, overdue and returned records.
INSERT INTO borrowings (borrower_id, staff_id, borrow_date, due_date, status) VALUES
  (1, 1, CURRENT_DATE - 30, CURRENT_DATE - 28, 'Returned'),
  (2, 2, CURRENT_DATE - 27, CURRENT_DATE - 25, 'Returned'),
  (3, 1, CURRENT_DATE - 24, CURRENT_DATE - 18, 'Returned'),
  (4, 1, CURRENT_DATE - 21, CURRENT_DATE - 19, 'Returned'),
  (5, 2, CURRENT_DATE - 19, CURRENT_DATE - 17, 'Returned'),
  (6, 2, CURRENT_DATE - 16, CURRENT_DATE - 10, 'Returned'),
  (7, 1, CURRENT_DATE - 14, CURRENT_DATE - 12, 'Returned'),
  (8, 1, CURRENT_DATE - 12, CURRENT_DATE - 10, 'Returned'),
  (1, 2, CURRENT_DATE - 10, CURRENT_DATE - 8,  'Returned'),
  (2, 1, CURRENT_DATE - 8,  CURRENT_DATE - 5,  'Borrowed'),
  (3, 2, CURRENT_DATE - 7,  CURRENT_DATE,      'Borrowed'),
  (4, 2, CURRENT_DATE - 5,  CURRENT_DATE - 3,  'Returned'),
  (5, 1, CURRENT_DATE - 4,  CURRENT_DATE - 2,  'Borrowed'),
  (6, 1, CURRENT_DATE - 2,  CURRENT_DATE + 4,  'Borrowed'),
  (7, 2, CURRENT_DATE - 1,  CURRENT_DATE + 2,  'Borrowed'),
  (8, 1, CURRENT_DATE,      CURRENT_DATE + 3,  'Borrowed');

INSERT INTO borrowing_details (borrowing_id, equipment_id, quantity) VALUES
  (1,1,1), (1,2,2), (2,5,2), (3,3,4), (3,4,4), (4,6,1), (5,2,1), (6,5,6), (7,6,1),
  (8,4,2), (9,1,1), (10,5,1), (11,3,3), (12,2,2), (13,6,1), (14,5,4), (15,1,1), (16,6,1), (16,2,1);

INSERT INTO return_records (borrowing_id, return_date, equipment_condition)
SELECT id, due_date, 'Good' FROM borrowings WHERE status = 'Returned';

-- Block Supabase's public Data API; Express still has full access.
ALTER TABLE categories        ENABLE ROW LEVEL SECURITY;
ALTER TABLE borrowers         ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff             ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment         ENABLE ROW LEVEL SECURITY;
ALTER TABLE borrowings        ENABLE ROW LEVEL SECURITY;
ALTER TABLE borrowing_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE return_records    ENABLE ROW LEVEL SECURITY;
