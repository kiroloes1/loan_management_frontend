
import { jwtDecode } from "jwt-decode";
import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "./api";

// ========================================
// Validate Token + Refresh Token
// ========================================

async function getValidAccessToken(requiredRole) {
    try {
        let token = localStorage.getItem("token");

        if (!token) {
            return false;
        }

        let decoded = jwtDecode(token);

        const currentTime = Date.now() / 1000;

        // Check expiration
        if (!decoded.exp || decoded.exp <= currentTime) {

            // Call Refresh Token API
            const response = await api.post("/auth/refresh-token");

            const newAccessToken = response.data.accessToken;

            if (!newAccessToken) {
                return false;
            }

            // Save New Access Token
            localStorage.setItem("token", newAccessToken);

            // Decode New Token
            token = newAccessToken;
            decoded = jwtDecode(token);

            // Check New Token Expiration
            if (!decoded.exp || decoded.exp <= Date.now() / 1000) {
                return false;
            }
        }

        // Check Role using the latest token
        if (requiredRole && decoded.role !== requiredRole) {
            return false;
        }

        return true;

    } catch (error) {

        console.error("Token Validation Error:", error);

        return false;
    }
}

// ========================================
// Protected Access Component
// ========================================

function ProtectedAccess({ children, role }) {

    const [isValid, setIsValid] = useState(null);

    useEffect(() => {

        let isMounted = true;

        const checkAccess = async () => {

            const valid = await getValidAccessToken(role);

            if (isMounted) {
                setIsValid(valid);
            }
        };

        checkAccess();

        return () => {
            isMounted = false;
        };

    }, [role]);

    // Loading Screen
    if (isValid === null) {
        return (
            <div className="fixed inset-0 bg-slate-50 flex flex-col items-center justify-center z-50 p-4"
                dir="rtl">

                <div className="flex flex-col items-center max-w-sm text-center">

                    <div className="relative mb-5">
                        <div className="w-14 h-14 border-4 border-slate-200 rounded-md"></div>

                        <div className="w-14 h-14 border-4 border-t-black border-r-transparent border-b-transparent border-l-transparent rounded-md absolute top-0 left-0 animate-spin"></div>
                    </div>

                    <h1 className="text-lg font-bold text-slate-900 mb-1.5">
                        جاري التحقق من الهوية...
                    </h1>

                    <p className="text-xs text-slate-500 leading-relaxed">
                        يرجى الانتظار لحظة، يتم الآن التحقق من صلاحية الحساب.
                    </p>

                </div>
            </div>
        );
    }

    // Redirect if token invalid or role unauthorized
    if (!isValid) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedAccess;
