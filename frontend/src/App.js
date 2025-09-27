import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import StudentList from './components/StudentList';
import FacultyList from './components/FacultyList';
import CourseList from './components/CourseList';
import Relationships from './components/Relationships';

function App() {
  return (
    <Router>
      <div className="App">
        <main className="container">
          <Navbar />
          <Routes>
            <Route path="/" element={<Navigate to="/students" />} />
            <Route path="/students" element={<StudentList />} />
            <Route path="/faculty" element={<FacultyList />} />
            <Route path="/courses" element={<CourseList />} />
            <Route path="/relationships" element={<Relationships />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
export default App;