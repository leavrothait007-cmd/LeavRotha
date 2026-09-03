import React, { useState, useEffect } from 'react';
import * as Icons from 'react-icons/fa';
const CareerList = () => {
  const [careers, setCareers] = useState([]);

  // មុខងារសម្រាប់ទាញទិន្នន័យពី Backend
  const fetchCareers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/careers');
      const data = await response.json();
      setCareers(data);
    } catch (error) {
      console.error('Error fetching careers:', error);
    }
  };

  // ហៅមុខងារនេះពេល Component ចាប់ផ្តើមដំណើរការ
  useEffect(() => {
    fetchCareers();
  }, []);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Career List</h2>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b">
            <th className="py-2">Title</th>
            <th className="py-2">Department</th>
            <th className="py-2">Salary</th>
          </tr>
        </thead>
        <tbody>
          {careers.map((career) => (
            <tr key={career.id} className="border-b hover:bg-gray-50">
              <td className="py-2">{career.title}</td>
              <td className="py-2">{career.department}</td>
              <td className="py-2">{career.salary_range}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CareerList;