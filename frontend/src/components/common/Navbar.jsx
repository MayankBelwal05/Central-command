import { NavLink, useNavigate } from 'react-router-dom'
import mNiveshLogo from "../../assets/mNiveshLogo.png"
import { useDispatch, useSelector } from 'react-redux'
import { setLoggedIn, setUser } from '../../reducers/UserSlice'
import { broadcastLogout } from "../../utils/crossTabSync";

const Navbar = () => {
    const { isLoggedIn, userData } = useSelector((state) => state.user)
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const handleLogout = async () => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/auth/logout`,
                { method: 'POST', credentials: 'include' }
            )
            if (response.ok) {
                broadcastLogout();
                dispatch(setLoggedIn(false));
                dispatch(setUser(null));
                navigate('/login', { replace: true })
            }
        } catch (error) {
            console.error("Logout error:", error)
        }
    }

    // if (!isLoggedIn) return null

    return (
        <header className="sticky top-0 z-50 w-full">
            <div className="relative flex items-center h-16 px-6 bg-blue-800
                            shadow-lg backdrop-blur-md">

                {/* Left: Logo */}
                <NavLink to="/" className="flex items-center gap-2 z-10">
                    <img
                        src={mNiveshLogo}
                        alt="mNivesh Logo"
                        className="h-9 w-auto"
                    />
                </NavLink>

                {/* Center: Command Center */}
                <h1
                    className="absolute left-1/2 -translate-x-1/2 text-white text-xl md:text-2xl
                               font-semibold tracking-widest uppercase drop-shadow-sm">
                    Command Center
                </h1>

                {/* Right: User & Logout */}
                <div className="ml-auto flex items-center gap-4 z-10">
                    <div className="text-sm text-slate-100 hidden md:flex flex-col leading-tight text-center">
                        <span>Welcome!</span>
                        <span className="font-medium text-white">
                            {userData?.name}
                        </span>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="px-4 py-1.5 rounded-md text-sm bg-red-500/90 hover:bg-red-600
                                   text-white transition-all duration-200 shadow-md hover:shadow-lg">
                        Logout
                    </button>
                </div>
            </div>
        </header>
    )
}

export default Navbar