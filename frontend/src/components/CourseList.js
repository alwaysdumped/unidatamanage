import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CourseList = () => {
    const [courses, setCourses] = useState([]);

    useEffect(() => {
        // This API call now fetches courses WITH instructor names
        axios.get('http://localhost:5000/api/courses')
            .then(res => setCourses(res.data))
            .catch(err => console.error("Error fetching courses:", err));
    }, []);

    return (
        <div>
            <h2>📚 Course Catalog</h2>
            <table>
                <thead>
                    <tr>
                        <th>Course ID</th>
                        <th>Course Name</th>
                        <th>Department</th>
                        {/* --- NEW: Added Instructors column --- */}
                        <th>Instructors</th>
                    </tr>
                </thead>
                <tbody>
                    {courses.map(course => (
                        <tr key={course.course_id}>
                            <td>{course.course_id}</td>
                            <td>{course.course_name}</td>
                            <td>{course.department}</td>
                            {/* --- NEW: Display instructor names, with a fallback --- */}
                            <td>{course.instructors || 'Not Assigned'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default CourseList;