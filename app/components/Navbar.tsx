import {Link, useNavigate} from "react-router";
import {usePuterStore} from "~/lib/puter";
import {useState, useEffect} from "react";

const Navbar = () => {
    const { auth, clearError, kv } = usePuterStore();
    const navigate = useNavigate();
    const [showDropdown, setShowDropdown] = useState(false);
    const [profileName, setProfileName] = useState<string>('');
    const [profileEmail, setProfileEmail] = useState<string>('');
    const [profileImage, setProfileImage] = useState<string | null>(null);

    // Immediately load profile image on mount and when auth changes
    useEffect(() => {
        if (typeof window !== 'undefined' && auth.isAuthenticated && auth.user?.username) {
            const savedImage = localStorage.getItem(`profile-image:${auth.user.username}`);
            if (savedImage) {
                setProfileImage(savedImage);
            }
        }
    }, [auth.isAuthenticated, auth.user?.username]);

    useEffect(() => {
        const loadProfileData = async () => {
            try {
                if (auth.isAuthenticated && auth.user?.username) {
                    const profileData = await kv.get(`profile:${auth.user.username || 'anonymous'}`);
                    if (profileData && profileData !== '') {
                        const parsed = JSON.parse(profileData);
                        const fullName = `${parsed.firstName || ''} ${parsed.lastName || ''}`.trim();
                        setProfileName(fullName || auth.user.username);
                        setProfileEmail(parsed.email || auth.user.email || '');
                    } else {
                        // Fallback to user data if no profile saved
                        const fullName = `${auth.user.first_name || ''} ${auth.user.last_name || ''}`.trim();
                        setProfileName(fullName || auth.user.username);
                        setProfileEmail(auth.user.email || '');
                    }
                    
                    // Load profile image from localStorage
                    if (typeof window !== 'undefined') {
                        const savedImage = localStorage.getItem(`profile-image:${auth.user.username}`);
                        if (savedImage) {
                            setProfileImage(savedImage);
                        }
                    }
                }
            } catch (error) {
                console.error('Failed to load profile name:', error);
                // Fallback
                const fullName = `${auth.user?.first_name || ''} ${auth.user?.last_name || ''}`.trim();
                setProfileName(fullName || auth.user?.username || 'User');
                setProfileEmail(auth.user?.email || '');
            }
        };

        loadProfileData();
        
        // Listen for storage changes (when profile image is updated from another component)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key?.startsWith('profile-image:') && auth.user?.username) {
                const savedImage = localStorage.getItem(`profile-image:${auth.user.username}`);
                setProfileImage(savedImage);
            }
        };
        
        // Also listen for custom event dispatched when profile is saved
        const handleProfileUpdate = () => {
            if (auth.user?.username && typeof window !== 'undefined') {
                const savedImage = localStorage.getItem(`profile-image:${auth.user.username}`);
                setProfileImage(savedImage);
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('profile-updated', handleProfileUpdate);
        
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('profile-updated', handleProfileUpdate);
        };
    }, [auth.isAuthenticated, auth.user, kv]);

    const handleLogout = async () => {
        try {
            await auth.signOut();
            clearError();
            setShowDropdown(false);
            navigate('/');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <nav className="navbar justify-between">
            <Link to="/">
                <p className="text-2xl font-bold text-gradient">RESUMIND</p>
            </Link>
            
            <div className="flex items-center gap-4">
                <Link to="/upload" className="primary-button w-fit">
                    Upload Resume
                </Link>
                
                {auth.isAuthenticated && (
                    <div className="relative">
                        <button 
                            onClick={() => setShowDropdown(!showDropdown)}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                        >
                            {profileImage ? (
                                <img 
                                    src={profileImage} 
                                    alt="Profile" 
                                    className="w-8 h-8 rounded-full object-cover"
                                />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-linear-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                                    {profileName?.[0]?.toUpperCase() || auth.user?.username?.[0]?.toUpperCase() || 'U'}
                                </div>
                            )}
                            <span className="text-sm font-medium text-gray-700 hidden sm:inline">
                                {profileName || auth.user?.username || 'User'}
                            </span>
                            <svg className={`w-4 h-4 text-gray-600 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                            </svg>
                        </button>
                        
                        {showDropdown && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-50 border border-gray-100 overflow-hidden">
                                <div className="px-4 py-3 border-b border-gray-100">
                                    <p className="text-sm font-semibold text-gray-900">{profileName || auth.user?.username || 'User'}</p>
                                    <p className="text-xs text-gray-500 mt-1">{profileEmail || auth.user?.email || 'No email'}</p>
                                </div>
                                
                                <Link 
                                    to="/dashboard" 
                                    onClick={() => setShowDropdown(false)}
                                    className="flex px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors duration-200 items-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2 2z" />
                                    </svg>
                                    Dashboard
                                </Link>
                                
                                <Link 
                                    to="/profile" 
                                    onClick={() => setShowDropdown(false)}
                                    className="flex px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 transition-colors duration-200 items-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Profile
                                </Link>
                                
                                <div className="border-t border-gray-100">
                                    <button 
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200 flex items-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                        Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </nav>
    )
}
export default Navbar
