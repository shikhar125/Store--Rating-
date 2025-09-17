import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Store, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    address: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [validations, setValidations] = useState({
    name: { valid: false, message: '' },
    email: { valid: false, message: '' },
    password: { valid: false, message: '' },
    address: { valid: false, message: '' }
  });

  const { register } = useAuth();
  const navigate = useNavigate();

  const validateField = (name, value) => {
    let validation = { valid: false, message: '' };

    switch (name) {
      case 'name':
        if (value.length < 20) {
          validation.message = 'Name must be at least 20 characters';
        } else if (value.length > 60) {
          validation.message = 'Name must be maximum 60 characters';
        } else {
          validation.valid = true;
          validation.message = 'Valid name';
        }
        break;

      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          validation.message = 'Please enter a valid email address';
        } else {
          validation.valid = true;
          validation.message = 'Valid email';
        }
        break;

      case 'password':
        const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/;
        if (value.length < 8) {
          validation.message = 'Password must be at least 8 characters';
        } else if (value.length > 16) {
          validation.message = 'Password must be maximum 16 characters';
        } else if (!/(?=.*[A-Z])/.test(value)) {
          validation.message = 'Password must contain at least one uppercase letter';
        } else if (!/(?=.*[!@#$%^&*])/.test(value)) {
          validation.message = 'Password must contain at least one special character (!@#$%^&*)';
        } else {
          validation.valid = true;
          validation.message = 'Valid password';
        }
        break;

      case 'address':
        if (value.length > 400) {
          validation.message = 'Address must be maximum 400 characters';
        } else if (value.length === 0) {
          validation.message = 'Address is required';
        } else {
          validation.valid = true;
          validation.message = 'Valid address';
        }
        break;
    }

    return validation;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    // Real-time validation
    const validation = validateField(name, value);
    setValidations({
      ...validations,
      [name]: validation
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate all fields
    let allValid = true;
    const newValidations = {};

    Object.keys(formData).forEach(key => {
      const validation = validateField(key, formData[key]);
      newValidations[key] = validation;
      if (!validation.valid) {
        allValid = false;
      }
    });

    setValidations(newValidations);

    if (!allValid) {
      setError('Please fix all validation errors before submitting');
      setLoading(false);
      return;
    }

    const result = await register(formData);
    
    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
        <div className="max-w-md w-full text-center p-8 bg-white rounded-xl shadow-2xl">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h2>
          <p className="text-gray-600 mb-4">Your account has been created successfully.</p>
          <p className="text-sm text-gray-500">Redirecting to login page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 py-8">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-xl shadow-2xl">
        <div className="text-center">
          <div className="flex justify-center">
            <Store className="h-12 w-12 text-primary-600" />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-gray-900">Create Account</h2>
          <p className="mt-2 text-sm text-gray-600">Join our store rating platform</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className={`form-input mt-1 ${
                  formData.name && (validations.name.valid ? 'border-green-500' : 'border-red-500')
                }`}
                value={formData.name}
                onChange={handleChange}
              />
              {formData.name && (
                <div className={`flex items-center mt-1 text-sm ${
                  validations.name.valid ? 'text-green-600' : 'text-red-600'
                }`}>
                  {validations.name.valid ? (
                    <CheckCircle className="h-4 w-4 mr-1" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-1" />
                  )}
                  {validations.name.message}
                </div>
              )}
              <div className="text-xs text-gray-500 mt-1">
                {formData.name.length}/60 characters (minimum 20)
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className={`form-input mt-1 ${
                  formData.email && (validations.email.valid ? 'border-green-500' : 'border-red-500')
                }`}
                value={formData.email}
                onChange={handleChange}
              />
              {formData.email && (
                <div className={`flex items-center mt-1 text-sm ${
                  validations.email.valid ? 'text-green-600' : 'text-red-600'
                }`}>
                  {validations.email.valid ? (
                    <CheckCircle className="h-4 w-4 mr-1" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-1" />
                  )}
                  {validations.email.message}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className={`form-input pr-10 ${
                    formData.password && (validations.password.valid ? 'border-green-500' : 'border-red-500')
                  }`}
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {formData.password && (
                <div className={`flex items-center mt-1 text-sm ${
                  validations.password.valid ? 'text-green-600' : 'text-red-600'
                }`}>
                  {validations.password.valid ? (
                    <CheckCircle className="h-4 w-4 mr-1" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-1" />
                  )}
                  {validations.password.message}
                </div>
              )}
              <div className="text-xs text-gray-500 mt-1">
                {formData.password.length}/16 characters • Must include uppercase & special character
              </div>
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                Address <span className="text-red-500">*</span>
              </label>
              <textarea
                id="address"
                name="address"
                rows={3}
                required
                className={`form-input mt-1 resize-none ${
                  formData.address && (validations.address.valid ? 'border-green-500' : 'border-red-500')
                }`}
                value={formData.address}
                onChange={handleChange}
              />
              {formData.address && (
                <div className={`flex items-center mt-1 text-sm ${
                  validations.address.valid ? 'text-green-600' : 'text-red-600'
                }`}>
                  {validations.address.valid ? (
                    <CheckCircle className="h-4 w-4 mr-1" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-1" />
                  )}
                  {validations.address.message}
                </div>
              )}
              <div className="text-xs text-gray-500 mt-1">
                {formData.address.length}/400 characters
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-500 font-medium">
                Sign in here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;