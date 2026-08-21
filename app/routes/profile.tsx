import type { Route } from "./+types/profile";
import Navbar from "~/components/Navbar";
import {usePuterStore} from "~/lib/puter";
import {useNavigate} from "react-router";
import {useEffect, useState, useRef} from "react";
import {parseProfile, ProfileSchema} from "~/lib/security";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Profile - Resumind" },
    { name: "description", content: "Manage your profile and personal information" },
  ];
}

export default function Profile() {
  const { auth, kv } = usePuterStore();
  const navigate = useNavigate();
  const [isClient, setIsClient] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    bio: '',
  });
  const [originalData, setOriginalData] = useState({...formData});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if(!auth.isAuthenticated && isClient) navigate('/auth?next=/profile');
  }, [auth.isAuthenticated, navigate, isClient]);

  useEffect(() => {
    if (!isClient) return;
    
    const loadProfile = async () => {
      try {
        // Try to load existing profile
        const profileData = await kv.get(`profile:${auth.user?.username || 'anonymous'}`);
        if (profileData && profileData !== '') {
          const parsed = parseProfile(profileData);
          if (parsed.success) {
            setFormData(parsed.value);
            setOriginalData(parsed.value);
          } else {
            console.error('Stored profile data failed validation:', parsed.error);
            setFormData({
              firstName: auth.user?.first_name || '',
              lastName: auth.user?.last_name || '',
              email: auth.user?.email || '',
              bio: '',
            });
          }
        } else {
          // Initialize with user data
          setFormData({
            firstName: auth.user?.first_name || '',
            lastName: auth.user?.last_name || '',
            email: auth.user?.email || '',
            bio: '',
          });
        }
        
        // Load image from localStorage
        if (typeof window !== 'undefined') {
          const savedImage = localStorage.getItem(`profile-image:${auth.user?.username}`);
          if (savedImage) {
            setProfileImage(savedImage);
          }
        }
      } catch (error) {
        console.error('Failed to load profile:', error);
        // Initialize with user data
        setFormData({
          firstName: auth.user?.first_name || '',
          lastName: auth.user?.last_name || '',
          email: auth.user?.email || '',
          bio: '',
        });
      }
    };

    loadProfile();
  }, [auth.user, kv, isClient]);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setProfileImage(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save text profile data (without image) to KV
      const textData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        bio: formData.bio,
      };

      const validated = ProfileSchema.safeParse(textData);
      if (!validated.success) {
        alert('Profile data is invalid. Please check your inputs.');
        return;
      }

      await kv.set(`profile:${auth.user?.username || 'anonymous'}`, JSON.stringify(validated.data));

      // Save image separately if it exists
      if (profileImage && profileImage.startsWith('data:')) {
        try {
          // Store image in localStorage instead of KV (KV has size limits)
          if (typeof window !== 'undefined') {
            localStorage.setItem(`profile-image:${auth.user?.username}`, profileImage);
            // Dispatch custom event to notify Navbar to update the profile image
            window.dispatchEvent(new CustomEvent('profile-updated'));
          }
        } catch (imgError) {
          console.warn('Failed to save profile image, but text data saved:', imgError);
        }
      }
      
      setOriginalData(formData);
      setIsEditing(false);
      // Show success message
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to save profile:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(originalData);
    setIsEditing(false);
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-[url('/images/bg-main.svg')] bg-cover flex flex-col">
        <Navbar />
        <main className="grow flex items-center justify-center px-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg">
            <div className="flex items-center justify-center mb-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-4"></div>
              <h3 className="text-xl font-semibold text-gray-800">Loading Profile...</h3>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[url('/images/bg-main.svg')] bg-cover flex flex-col">
      <Navbar />
      
      <main className="grow">
        <section className="main-section py-8 md:py-12">
          <div className="max-w-4xl mx-auto px-4">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 md:gap-8 mb-8">
              {/* Profile Image */}
              <div className="relative flex-shrink-0">
                <div 
                  onClick={isEditing ? handleImageClick : undefined}
                  className={`relative w-32 h-32 md:w-40 md:h-40 rounded-2xl overflow-hidden shadow-2xl ${isEditing ? 'cursor-pointer' : ''} transition-transform duration-300 hover:scale-105`}
                >
                  {profileImage ? (
                    <img 
                      src={profileImage} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <svg className="w-16 h-16 md:w-20 md:h-20 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  )}
                  {isEditing && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      </svg>
                    </div>
                  )}
                </div>
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              {/* Profile Info */}
              <div className="flex-grow text-center sm:text-left">
                <div className="mb-4">
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                    {formData.firstName || 'User'} {formData.lastName}
                  </h1>
                  <p className="text-gray-600 text-lg mb-2">{auth.user?.email}</p>
                  <div className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-200">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-gray-700">Active Member</span>
                  </div>
                </div>

                {!isEditing && (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="mt-4 inline-flex items-center gap-2 px-6 py-2 bg-linear-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit Profile
                  </button>
                )}
              </div>
            </div>

            {/* Profile Details Card */}
            <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 md:p-10 shadow-2xl border border-gray-100">
              {/* Floating Elements */}
              <div className="absolute top-20 right-10 w-20 h-20 bg-blue-100 rounded-full opacity-20 blur-xl"></div>
              <div className="absolute bottom-20 left-10 w-16 h-16 bg-purple-100 rounded-full opacity-20 blur-xl"></div>

              {isEditing ? (
                // Edit Form
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* First Name */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        First Name
                      </label>
                      <input 
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        placeholder="Enter first name"
                      />
                    </div>

                    {/* Last Name */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Last Name
                      </label>
                      <input 
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                        placeholder="Enter last name"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input 
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                      placeholder="Enter email"
                    />
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Professional Bio
                    </label>
                    <textarea 
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 resize-none"
                      placeholder="Tell us about yourself..."
                    />
                  </div>

                  {/* Change Image Button */}
                  <div className="pt-2">
                    <button 
                      onClick={handleImageClick}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all duration-300 cursor-pointer"
                    >
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <span className="text-gray-700 font-medium">Change Profile Picture</span>
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200">
                    <button 
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex-1 px-6 py-3 bg-linear-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isSaving ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Save Changes
                        </>
                      )}
                    </button>
                    <button 
                      onClick={handleCancel}
                      className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition-all duration-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View Mode
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* First Name */}
                    <div className="pb-6 border-b border-gray-200 md:border-b-0">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">First Name</p>
                      <p className="text-2xl font-semibold text-gray-900">{formData.firstName || 'Not set'}</p>
                    </div>

                    {/* Last Name */}
                    <div className="pb-6 border-b border-gray-200 md:border-b-0">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Last Name</p>
                      <p className="text-2xl font-semibold text-gray-900">{formData.lastName || 'Not set'}</p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="py-6 border-b border-gray-200">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Email Address</p>
                    <p className="text-lg text-gray-800 break-all">{formData.email || auth.user?.email || 'Not set'}</p>
                  </div>

                  {/* Bio */}
                  {formData.bio && (
                    <div className="py-6 border-b border-gray-200">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Professional Bio</p>
                      <p className="text-gray-700 leading-relaxed">{formData.bio}</p>
                    </div>
                  )}

                  {/* User Since */}
                  <div className="py-6">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Member Since</p>
                    <p className="text-gray-800 font-medium">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Additional Info Cards */}
            {!isEditing && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mt-8">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-100 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-4 rounded-full">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Account Status</p>
                      <p className="text-lg font-semibold text-gray-900">Active</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-100 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center gap-4">
                    <div className="bg-purple-100 p-4 rounded-full">
                      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Subscription</p>
                      <p className="text-lg font-semibold text-gray-900">Free</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-100 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-4 rounded-full">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Profile Complete</p>
                      <p className="text-lg font-semibold text-gray-900">{formData.firstName && formData.lastName && formData.bio ? '100%' : '50%'}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
