import React, { useState, useEffect } from 'react';
import { Search, Star, Settings } from 'lucide-react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import StarRating from '../components/StarRating';
import { useAuth } from '../contexts/AuthContext';

const UserDashboard = () => {
  const [activeTab, setActiveTab] = useState('stores');
  const [stores, setStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [userRating, setUserRating] = useState(0);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const { updatePassword } = useAuth();

  useEffect(() => {
    fetchStores();
  }, [searchTerm]);

  const fetchStores = async () => {
    try {
      const response = await axios.get(`/api/stores?search=${searchTerm}`);
      setStores(response.data);
    } catch (error) {
      console.error('Error fetching stores:', error);
    }
  };

  const handleRateStore = (store) => {
    setSelectedStore(store);
    setUserRating(store.user_rating || 0);
  };

  const submitRating = async () => {
    if (userRating === 0) return;
    
    setLoading(true);
    try {
      await axios.post('/api/ratings', {
        store_id: selectedStore.id,
        rating: userRating
      });
      setMessage('Rating submitted successfully');
      setSelectedStore(null);
      fetchStores();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error submitting rating');
    }
    setLoading(false);
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const result = await updatePassword(passwordData.currentPassword, passwordData.newPassword);
    
    if (result.success) {
      setMessage('Password updated successfully');
      setShowPasswordForm(false);
      setPasswordData({ currentPassword: '', newPassword: '' });
    } else {
      setMessage(result.message);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="User Dashboard" />
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {message && (
          <div className={`mb-4 p-4 rounded-lg ${message.includes('Error') || message.includes('failed') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
            {message}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {[
              { id: 'stores', name: 'Stores', icon: Star },
              { id: 'settings', name: 'Settings', icon: Settings }
            ].map(({ id, name, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Stores Tab */}
        {activeTab === 'stores' && (
          <div className="space-y-6">
            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search stores by name or address..."
                className="form-input pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Stores Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stores.map((store) => (
                <div key={store.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{store.name}</h3>
                    <p className="text-gray-600 text-sm mb-4">{store.address}</p>
                    
                    <div className="space-y-3">
                      {/* Overall Rating */}
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Overall Rating</p>
                        {store.total_ratings > 0 ? (
                          <StarRating rating={parseFloat(store.average_rating)} />
                        ) : (
                          <span className="text-gray-400 text-sm">No ratings yet</span>
                        )}
                      </div>

                      {/* User Rating */}
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Your Rating</p>
                        {store.user_rating > 0 ? (
                          <div className="flex items-center space-x-2">
                            <StarRating rating={store.user_rating} />
                            <button
                              onClick={() => handleRateStore(store)}
                              className="text-sm text-primary-600 hover:text-primary-800"
                            >
                              Modify
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleRateStore(store)}
                            className="text-sm text-primary-600 hover:text-primary-800 font-medium"
                          >
                            Rate this store
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {stores.length === 0 && (
              <div className="text-center py-12">
                <Star className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No stores found</h3>
                <p className="mt-1 text-sm text-gray-500">Try adjusting your search criteria.</p>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Account Settings</h3>
            <button
              onClick={() => setShowPasswordForm(true)}
              className="btn-primary"
            >
              Change Password
            </button>
          </div>
        )}

        {/* Rating Modal */}
        {selectedStore && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Rate {selectedStore.name}
              </h3>
              <div className="text-center mb-6">
                <StarRating 
                  rating={userRating} 
                  onRatingChange={setUserRating}
                  interactive={true}
                  size="lg"
                />
                <p className="text-sm text-gray-600 mt-2">Click a star to rate</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={submitRating}
                  disabled={loading || userRating === 0}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Submit Rating'}
                </button>
                <button
                  onClick={() => setSelectedStore(null)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Password Form Modal */}
        {showPasswordForm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <input
                  type="password"
                  placeholder="Current Password"
                  className="form-input"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  required
                />
                <input
                  type="password"
                  placeholder="New Password (8-16 chars, 1 uppercase, 1 special)"
                  className="form-input"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  required
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex-1"
                  >
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPasswordForm(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;