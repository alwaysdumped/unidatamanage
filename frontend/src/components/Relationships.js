import React, { useState, useEffect } from 'react';
import axios from 'axios';

const SearchableDropdown = ({ options, onSelect, placeholder, displayKey, valueKey }) => {
    const [searchTerm, setSearchTerm] = useState(''); const [isOpen, setIsOpen] = useState(false);
    const filteredOptions = options.filter(option => (option[displayKey] + (option.last_name || '')).toLowerCase().includes(searchTerm.toLowerCase()));
    
    const handleSelect = (option) => { 
        onSelect(option); 
        setSearchTerm(`${option.first_name || option.course_name} ${option.last_name || ''}`);
        setIsOpen(false); 
    };

    return (
        <div className="searchable-dropdown">
            <input type="text" className="filter-input" placeholder={placeholder} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onFocus={() => setIsOpen(true)} onBlur={() => setTimeout(() => setIsOpen(false), 200)} />
            {isOpen && <ul>{filteredOptions.map(option => <li key={option[valueKey]} onClick={() => handleSelect(option)}>{option.first_name || option.course_name} {option.last_name || ''}</li>)}</ul>}
        </div>
    );
};

const Relationships = () => {
    const [students, setStudents] = useState([]);
    const [faculty, setFaculty] = useState([]);
    const [courses, setCourses] = useState([]);
    
    // States for the forms
    const [selectedStudentForSingle, setSelectedStudentForSingle] = useState(null);
    const [selectedCourseForSingle, setSelectedCourseForSingle] = useState(null);
    const [selectedFacultyForAssign, setSelectedFacultyForAssign] = useState(null);
    const [selectedCourseForAssign, setSelectedCourseForAssign] = useState(null);
    const [selectedStudentsForBulk, setSelectedStudentsForBulk] = useState([]);
    const [selectedCourseForBulk, setSelectedCourseForBulk] = useState(null);
    
    useEffect(() => {
        axios.get('http://localhost:5000/api/students').then(res => setStudents(res.data));
        axios.get('http://localhost:5000/api/faculty').then(res => setFaculty(res.data));
        axios.get('http://localhost:5000/api/courses').then(res => setCourses(res.data));
    }, []);
    
    const handleAssign = (e) => {
        e.preventDefault();
        // NOTE: This requires a POST /api/assignments endpoint in your app.py
        alert('Assignment logic can be implemented here.');
    };

    const handleBulkEnroll = (e) => {
        e.preventDefault();
        const student_ids = selectedStudentsForBulk.map(s => s.student_id);
        axios.post('http://localhost:5000/api/enrollments/bulk', { student_ids, course_id: selectedCourseForBulk.course_id })
        .then(res => { alert(res.data.message); setSelectedStudentsForBulk([]); }).catch(err => alert('Error during enrollment.'));
    };

    const addStudentToBulk = (student) => { if (!selectedStudentsForBulk.find(s => s.student_id === student.student_id)) { setSelectedStudentsForBulk([...selectedStudentsForBulk, student]); } };
    const removeStudentFromBulk = (studentId) => { setSelectedStudentsForBulk(selectedStudentsForBulk.filter(s => s.student_id !== studentId)); };

    return (
        <div>
            <h2>🔗 Manage Relationships</h2>
            <div className="relationship-grid">
                <div className="card">
                    <h3>Assign Professor to Course</h3>
                    <form onSubmit={handleAssign}>
                        <div className="form-group"><label>Professor</label><SearchableDropdown options={faculty} onSelect={setSelectedFacultyForAssign} placeholder="Search for a professor..." displayKey="first_name" valueKey="faculty_id" /></div>
                        <div className="form-group"><label>Course</label><SearchableDropdown options={courses} onSelect={setSelectedCourseForAssign} placeholder="Search for a course..." displayKey="course_name" valueKey="course_id" /></div>
                        <button type="submit">Assign Professor</button>
                    </form>
                </div>
                <div className="card">
                    <h3>Enroll Single Student</h3>
                    <form>
                         <div className="form-group"><label>Student</label><SearchableDropdown options={students} onSelect={setSelectedStudentForSingle} placeholder="Search for a student..." displayKey="first_name" valueKey="student_id" /></div>
                        <div className="form-group"><label>Course</label><SearchableDropdown options={courses} onSelect={setSelectedCourseForSingle} placeholder="Search for a course..." displayKey="course_name" valueKey="course_id" /></div>
                        <button type="submit">Enroll Student</button>
                    </form>
                </div>
            </div>
            <div className="card" style={{ marginTop: '30px' }}>
                <h3>Bulk Enroll Students</h3>
                <form onSubmit={handleBulkEnroll}>
                     <div className="form-group"><label>Course</label><SearchableDropdown options={courses} onSelect={setSelectedCourseForBulk} placeholder="Search for the target course..." displayKey="course_name" valueKey="course_id" /></div>
                    <div className="form-group"><label>Students to Enroll</label><SearchableDropdown options={students} onSelect={addStudentToBulk} placeholder="Search and add students..." displayKey="first_name" valueKey="student_id" />
                        <div className="student-tags-container">{selectedStudentsForBulk.map(s => (<div key={s.student_id} className="student-tag">{s.first_name} {s.last_name}<span className="remove-tag" onClick={() => removeStudentFromBulk(s.student_id)}>&times;</span></div>))}</div>
                    </div>
                    <button type="submit">Enroll All Selected</button>
                </form>
            </div>
        </div>
    );
};
export default Relationships;