import React from 'react';
import { NavLink } from 'react-router-dom';

const Navbar = () => {
    return (
        <nav>
            <NavLink to="/students">Students</NavLink>
            <NavLink to="/faculty">Faculty</NavLink>
            <NavLink to="/courses">Courses</NavLink>
            <NavLink to="/relationships">Relationships</NavLink>
        </nav>
    );
};
export default Navbar;