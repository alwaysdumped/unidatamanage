import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FacultyList = () => {
    const [faculty, setFaculty] = useState([]);
    const [selectedFaculty, setSelectedFaculty] = useState(null);
    const [facultyDetails, setFacultyDetails] = useState({});
    const [taughtCourses, setTaughtCourses] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => { axios.get('http://localhost:5000/api/faculty').then(res => setFaculty(res.data)); }, []);

    const viewFacultyProfile = (person) => {
        setSelectedFaculty(person); 
        setIsLoading(true);
        const detailsReq = axios.get(`http://localhost:5000/api/faculty/${person.faculty_id}`);
        const coursesReq = axios.get(`http://localhost:5000/api/faculty/${person.faculty_id}/courses`);

        Promise.all([detailsReq, coursesReq]).then(([detailsRes, coursesRes]) => {
            setFacultyDetails(detailsRes.data); 
            setTaughtCourses(coursesRes.data);
        }).catch(err => console.error("Error fetching faculty profile:", err)).finally(() => setIsLoading(false));
    };

    const closeModal = () => setSelectedFaculty(null);

    return (
        <div>
            <h2>👨‍🏫 Faculty Records</h2>
            <table>
                <thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Post</th></tr></thead>
                <tbody>{faculty.map(p => (<tr key={p.faculty_id} onClick={() => viewFacultyProfile(p)} style={{cursor: 'pointer'}}><td className="clickable-row">{`${p.first_name} ${p.last_name}`}</td><td>{p.email}</td><td>{p.department}</td><td>{p.post}</td></tr>))}</tbody>
            </table>

            {selectedFaculty && <div className="modal-backdrop">
                <div className="modal-content">
                    <div className="modal-header"><h3>Faculty Profile</h3><button onClick={closeModal} className="modal-close">&times;</button></div>
                    <div className="modal-body">{isLoading ? <div className="loading-spinner">Loading...</div> : (
                        <div className="profile-grid">
                            <div className="profile-details">
                                <h4>Information</h4>
                                <div className="detail-item"><strong>Name:</strong> <span>{facultyDetails.first_name} {facultyDetails.last_name}</span></div>
                                <div className="detail-item"><strong>Email:</strong> <span>{facultyDetails.email}</span></div>
                                <div className="detail-item"><strong>Post:</strong> <span>{facultyDetails.post}</span></div>
                                <div className="detail-item"><strong>Department:</strong> <span>{facultyDetails.department}</span></div>
                                <div className="detail-item"><strong>Join Date:</strong> <span>{new Date(facultyDetails.join_date).toLocaleDateString()}</span></div>
                            </div>
                            <div className="profile-courses">
                                <h4>Courses Taught</h4>
                                {taughtCourses.length > 0 ? (<ul>{taughtCourses.map(c => <li key={c.course_id}>{c.course_name}</li>)}</ul>) : <p>Not assigned to any courses.</p>}
                            </div>
                        </div>
                    )}</div>
                </div>
            </div>}
        </div>
    );
};
export default FacultyList;