import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password })
});

      const data = await response.json();

      if (data.success) {
        // រក្សាទុកទិន្នន័យក្នុង sessionStorage
        sessionStorage.setItem('isAdminLoggedIn', 'true');
        onLogin();
      } else {
        alert(data.message || 'Login failed!');
      }
    } catch (error) {
      alert('មិនអាចតភ្ជាប់ទៅកាន់ Server បានទេ!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded-lg shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Admin Login</h2>
        
        <input 
          type="text" 
          placeholder="Username or Email" 
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full p-3 mb-4 border border-gray-300 rounded-lg"
          autoComplete="off"
        />

        <input 
          type="password" 
          placeholder="Password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 mb-6 border border-gray-300 rounded-lg"
          autoComplete="new-password"
        />
        
        <button 
          disabled={loading}
          className={`w-full p-3 text-white font-bold rounded-lg ${
            loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
}