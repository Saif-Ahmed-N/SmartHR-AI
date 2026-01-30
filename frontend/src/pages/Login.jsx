import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
// IMPORT THE API URL
import { API_URL } from '../context/SmartHRContext'; 

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '', full_name: '', company: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let response;
      if (isLogin) {
        // OAuth2 expects form data for login
        const form = new FormData();
        form.append('username', formData.email);
        form.append('password', formData.password);
        // USE API_URL HERE
        response = await axios.post(`${API_URL}/token`, form);
      } else {
        // USE API_URL HERE
        response = await axios.post(`${API_URL}/signup`, formData);
      }
      
      localStorage.setItem('token', response.data.access_token);
      navigate('/');
    } catch (error) {
      alert("Authentication Failed. Check credentials.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">SmartHR AI</h1>
          <p className="text-slate-500">{isLogin ? 'Welcome back, HR Pro' : 'Create your enterprise account'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <input 
                className="w-full p-3 border rounded-lg bg-slate-50" 
                placeholder="Full Name" 
                onChange={e => setFormData({...formData, full_name: e.target.value})}
              />
              <input 
                className="w-full p-3 border rounded-lg bg-slate-50" 
                placeholder="Company Name" 
                onChange={e => setFormData({...formData, company: e.target.value})}
              />
            </>
          )}
          <input 
            className="w-full p-3 border rounded-lg bg-slate-50" 
            placeholder="Work Email" 
            type="email"
            onChange={e => setFormData({...formData, email: e.target.value})}
          />
          <input 
            className="w-full p-3 border rounded-lg bg-slate-50" 
            placeholder="Password" 
            type="password"
            onChange={e => setFormData({...formData, password: e.target.value})}
          />
          
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-bold transition-all">
            {isLogin ? 'Sign In' : 'Get Started'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-blue-600 hover:underline text-sm"
          >
            {isLogin ? "Need an account? Sign up" : "Already have an account? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;