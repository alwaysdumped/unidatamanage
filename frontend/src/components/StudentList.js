import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StudentList = () => {
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [faculty, setFaculty] = useState([]);
    const [filters, setFilters] = useState({ student_usn: '', course_id: '', advisor_id: '', batch: '' });
    const [isFiltering, setIsFiltering] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentDetails, setStudentDetails] = useState({});
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [isLoadingModal, setIsLoadingModal] = useState(false);

    const fetchAllStudents = () => { axios.get('http://localhost:5000/api/students').then(res => setStudents(res.data)); };
    
    useEffect(() => {
        fetchAllStudents();
        axios.get('http://localhost:5000/api/courses').then(res => setCourses(res.data));
        axios.get('http://localhost:5000/api/faculty').then(res => setFaculty(res.data));
    }, []);

    const handleFilterChange = (e) => setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    const applyFilters = () => {
        setIsFiltering(true);
        axios.post('http://localhost:5000/api/students/filter', filters).then(res => setStudents(res.data)).finally(() => setIsFiltering(false));
    };
    const clearFilters = () => { setFilters({ student_usn: '', course_id: '', advisor_id: '', batch: '' }); fetchAllStudents(); };
    
    const viewStudentProfile = (student) => {
        setSelectedStudent(student); 
        setIsLoadingModal(true);
        const detailsReq = axios.get(`http://localhost:5000/api/students/${student.student_id}`);
        const coursesReq = axios.get(`http://localhost:5000/api/students/${student.student_id}/courses`);
        
        Promise.all([detailsReq, coursesReq]).then(([detailsRes, coursesRes]) => {
            setStudentDetails(detailsRes.data); 
            setEnrolledCourses(coursesRes.data);
        }).catch(err => console.error("Error fetching profile:", err)).finally(() => setIsLoadingModal(false));
    };
    
    const closeModal = () => setSelectedStudent(null);

    return (
        <div>
            <h2>🎓 Student Records</h2>
            <div className="filter-bar card">
                <input type="text" name="student_usn" placeholder="Search by USN..." value={filters.student_usn} onChange={handleFilterChange} className="filter-input" />
                <select name="course_id" value={filters.course_id} onChange={handleFilterChange} className="filter-input"><option value="">Filter by Course...</option>{courses.map(c => <option key={c.course_id} value={c.course_id}>{c.course_name}</option>)}</select>
                <select name="advisor_id" value={filters.advisor_id} onChange={handleFilterChange} className="filter-input"><option value="">Filter by Advisor...</option>{faculty.map(f => <option key={f.faculty_id} value={f.faculty_id}>{f.first_name} {f.last_name}</option>)}</select>
                <input type="text" name="batch" placeholder="Filter by Batch (Year)..." value={filters.batch} onChange={handleFilterChange} className="filter-input" />
                <button onClick={applyFilters} disabled={isFiltering}>{isFiltering ? 'Filtering...' : 'Apply Filters'}</button>
                <button onClick={clearFilters}>Clear</button>
            </div>
            <table>
                <thead><tr><th>USN</th><th>Name</th><th>Email</th><th>Department</th><th>Batch</th></tr></thead>
                <tbody>{students.map(s => (<tr key={s.student_id} onClick={() => viewStudentProfile(s)} style={{cursor: 'pointer'}}><td className="clickable-row">{s.usn}</td><td>{`${s.first_name} ${s.last_name}`}</td><td>{s.email}</td><td>{s.department}</td><td>{s.batch}</td></tr>))}</tbody>
            </table>

            {selectedStudent && <div className="modal-backdrop">
                <div className="modal-content">
                    <div className="modal-header"><h3>Student Profile</h3><button onClick={closeModal} className="modal-close">&times;</button></div>
                    <div className="modal-body">{isLoadingModal ? <div className="loading-spinner">Loading...</div> : (
                        <div className="profile-grid">
                            <div className="profile-details">
                                <h4>Personal & Academic Info</h4>
                                <div className="detail-item"><strong>Name:</strong> <span>{studentDetails.first_name} {studentDetails.last_name}</span></div>
                                <div className="detail-item"><strong>USN:</strong> <span>{studentDetails.usn}</span></div>
                                <div className="detail-item"><strong>Email:</strong> <span>{studentDetails.email}</span></div>
                                <div className="detail-item"><strong>DOB:</strong> <span>{new Date(studentDetails.dob).toLocaleDateString()}</span></div>
                                {/* --- NEW: Gender field added --- */}
                                <div className="detail-item"><strong>Gender:</strong> <span>{studentDetails.gender || 'N/A'}</span></div>
                                {/* --- FIXED: Hostel details now displayed --- */}
                                <div className="detail-item"><strong>Hostel:</strong> <span>{studentDetails.hostel_name || 'N/A'}</span></div>
                                <div className="detail-item"><strong>Batch:</strong> <span>{studentDetails.batch}</span></div>
                                <div className="detail-item"><strong>Degree:</strong> <span>{studentDetails.degree_type}{studentDetails.degree_type === 'Dual' ? ` (${studentDetails.second_major})` : ''}</span></div>
                                <div className="detail-item"><strong>Advisor:</strong> <span>{studentDetails.advisor_first_name ? `${studentDetails.advisor_first_name} ${studentDetails.advisor_last_name}` : 'N/A'}</span></div>
                            </div>
                            <div className="profile-courses">
                                <h4>Enrolled Courses</h4>
                                {enrolledCourses.length > 0 ? (<ul>{enrolledCourses.map(c => <li key={c.course_id}>{c.course_name}</li>)}</ul>) : <p>Not enrolled in any courses.</p>}
                            </div>
                        </div>
                    )}</div>
                </div>
            </div>}
        </div>
    );
};
export default StudentList;