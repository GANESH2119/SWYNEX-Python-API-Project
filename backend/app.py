from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from sqlalchemy.exc import IntegrityError

app = Flask(__name__)
CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///campusiq.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)


# Student database model
class Student(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    course = db.Column(db.String(100), nullable=False)
    year = db.Column(db.Integer, nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "course": self.course,
            "year": self.year
        }


# Input validation
def validate_student(data):
    if not isinstance(data, dict):
        return "Request body must be a JSON object."

    required = ["name", "email", "course", "year"]

    for field in required:
        if field not in data or data[field] is None:
            return f"{field} is required."

    for field in ["name", "email", "course"]:
        if not isinstance(data[field], str) or not data[field].strip():
            return f"{field} must be a non-empty string."

    if "@" not in data["email"] or "." not in data["email"].split("@")[-1]:
        return "Enter a valid email address."

    if isinstance(data["year"], bool) or not isinstance(data["year"], int):
        return "Year must be an integer."

    if data["year"] < 1 or data["year"] > 6:
        return "Year must be between 1 and 6."

    return None


# Home route
@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to CampusIQ Student API",
        "status": "Running"
    })


# Health check
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy"}), 200


# GET all students
@app.route("/api/students", methods=["GET"])
def get_students():
    students = Student.query.order_by(Student.id.desc()).all()
    return jsonify([s.to_dict() for s in students]), 200


# GET student by ID
@app.route("/api/students/<int:student_id>", methods=["GET"])
def get_student(student_id):
    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    return jsonify(student.to_dict()), 200


# POST create student
@app.route("/api/students", methods=["POST"])
def add_student():
    data = request.get_json(silent=True)
    error = validate_student(data)

    if error:
        return jsonify({"error": error}), 400

    student = Student(
        name=data["name"].strip(),
        email=data["email"].strip().lower(),
        course=data["course"].strip(),
        year=data["year"]
    )

    db.session.add(student)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Email already exists"}), 409

    return jsonify({
        "message": "Student added successfully",
        "student": student.to_dict()
    }), 201


# PUT update student
@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):
    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    data = request.get_json(silent=True)
    error = validate_student(data)

    if error:
        return jsonify({"error": error}), 400

    student.name = data["name"].strip()
    student.email = data["email"].strip().lower()
    student.course = data["course"].strip()
    student.year = data["year"]

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Email already exists"}), 409

    return jsonify({
        "message": "Student updated successfully",
        "student": student.to_dict()
    }), 200


# DELETE student
@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    db.session.delete(student)
    db.session.commit()

    return jsonify({
        "message": "Student deleted successfully"
    }), 200


# Global error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404


@app.errorhandler(405)
def method_not_allowed(error):
    return jsonify({"error": "Method not allowed"}), 405


@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    with app.app_context():
        db.create_all()

    app.run(debug=True, port=5000)