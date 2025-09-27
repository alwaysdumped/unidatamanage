import os
from flask import Flask, jsonify, request
from flask_mysqldb import MySQL
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__)
CORS(app)

# --- Configuration ---
app.config['MYSQL_HOST'] = os.getenv('MYSQL_HOST')
app.config['MYSQL_USER'] = os.getenv('MYSQL_USER')
app.config['MYSQL_PASSWORD'] = os.getenv('MYSQL_PASSWORD')
app.config['MYSQL_DB'] = os.getenv('MYSQL_DB')
app.config['MYSQL_CURSORCLASS'] = 'DictCursor'

mysql = MySQL(app)

# --- Helper function for date conversion ---
def convert_dates(data):
    if isinstance(data, list):
        for row in data:
            for key, value in row.items():
                if hasattr(value, 'isoformat'): row[key] = value.isoformat()
    elif isinstance(data, dict):
        for key, value in data.items():
            if hasattr(value, 'isoformat'): data[key] = value.isoformat()
    return data

# (All other routes like /api/students, /api/faculty, etc., remain the same)
# ...

# --- Course Routes ---
@app.route('/api/courses', methods=['GET'])
def get_courses():
    cur = mysql.connection.cursor()
    # --- MODIFIED: Upgraded query to include instructors ---
    # This query joins the Courses, Assignments, and Faculty tables.
    # GROUP_CONCAT bundles all instructor names for a single course into one string.
    cur.execute("""
        SELECT
            c.course_id,
            c.course_name,
            c.department,
            GROUP_CONCAT(CONCAT(f.first_name, ' ', f.last_name) SEPARATOR ', ') as instructors
        FROM Courses c
        LEFT JOIN Assignments a ON c.course_id = a.course_id
        LEFT JOIN Faculty f ON a.faculty_id = f.faculty_id
        GROUP BY c.course_id, c.course_name, c.department
        ORDER BY c.course_name;
    """)
    results = cur.fetchall()
    cur.close()
    return jsonify(convert_dates(results))
    
# (The rest of your app.py file follows)
# ...
# --- Student Routes ---
@app.route('/api/students', methods=['GET'])
def get_students():
    cur = mysql.connection.cursor(); cur.execute("SELECT * FROM Students ORDER BY first_name"); results = cur.fetchall(); cur.close(); return jsonify(convert_dates(results))

@app.route('/api/students/<int:student_id>', methods=['GET'])
def get_student_details(student_id):
    cur = mysql.connection.cursor()
    cur.execute("""
        SELECT s.*, f.first_name as advisor_first_name, f.last_name as advisor_last_name
        FROM Students s LEFT JOIN Faculty f ON s.advisor_id = f.faculty_id
        WHERE s.student_id = %s
    """, [student_id])
    student_details = cur.fetchone(); cur.close()
    if student_details: return jsonify(convert_dates(student_details))
    return jsonify({"error": "Student not found"}), 404
    
@app.route('/api/students/filter', methods=['POST'])
def filter_students():
    filters = request.get_json()
    base_query = "SELECT DISTINCT s.* FROM Students s"
    joins, where_clauses, params = [], [], []

    if filters.get('course_id'):
        joins.append("JOIN Enrollments e ON s.student_id = e.student_id")
        where_clauses.append("e.course_id = %s")
        params.append(filters['course_id'])
    if filters.get('batch'):
        where_clauses.append("s.batch = %s")
        params.append(filters['batch'])
    if filters.get('advisor_id'):
        where_clauses.append("s.advisor_id = %s")
        params.append(filters['advisor_id'])
    if filters.get('student_usn'):
        where_clauses.append("s.usn LIKE %s")
        params.append(f"%{filters['student_usn']}%")

    final_query = base_query + " " + " ".join(joins)
    if where_clauses:
        final_query += " WHERE " + " AND ".join(where_clauses)
    final_query += " ORDER BY s.first_name"
    
    cur = mysql.connection.cursor()
    cur.execute(final_query, tuple(params))
    results = cur.fetchall()
    cur.close()
    return jsonify(convert_dates(results))
    
# --- Faculty Routes ---
@app.route('/api/faculty', methods=['GET'])
def get_faculty():
    cur = mysql.connection.cursor(); cur.execute("SELECT * FROM Faculty ORDER BY first_name"); results = cur.fetchall(); cur.close(); return jsonify(convert_dates(results))

@app.route('/api/faculty/<int:faculty_id>', methods=['GET'])
def get_faculty_details(faculty_id):
    cur = mysql.connection.cursor(); cur.execute("SELECT * FROM Faculty WHERE faculty_id = %s", [faculty_id]); faculty_details = cur.fetchone(); cur.close()
    if faculty_details: return jsonify(convert_dates(faculty_details))
    return jsonify({"error": "Faculty not found"}), 404

# --- Relationship Routes ---
@app.route('/api/students/<int:student_id>/courses', methods=['GET'])
def get_student_courses(student_id):
    cur = mysql.connection.cursor(); cur.execute("SELECT c.* FROM Courses c JOIN Enrollments e ON c.course_id = e.course_id WHERE e.student_id = %s", [student_id]); results = cur.fetchall(); cur.close(); return jsonify(results)

@app.route('/api/faculty/<int:faculty_id>/courses', methods=['GET'])
def get_faculty_courses(faculty_id):
    cur = mysql.connection.cursor(); cur.execute("SELECT c.* FROM Courses c JOIN Assignments a ON c.course_id = a.course_id WHERE a.faculty_id = %s", [faculty_id]); results = cur.fetchall(); cur.close(); return jsonify(results)

@app.route('/api/enrollments/bulk', methods=['POST'])
def bulk_enroll():
    data = request.get_json(); student_ids, course_id = data.get('student_ids', []), data.get('course_id')
    cur = mysql.connection.cursor(); enrollment_data = [(sid, course_id) for sid in student_ids]
    cur.executemany("INSERT IGNORE INTO Enrollments (student_id, course_id, enrollment_date) VALUES (%s, %s, CURDATE())", enrollment_data)
    mysql.connection.commit(); cur.close()
    return jsonify({"message": f"{cur.rowcount} new students enrolled successfully."}), 201

if __name__ == '__main__':
    app.run(debug=True, port=5000)