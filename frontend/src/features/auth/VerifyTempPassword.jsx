import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/axios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input, Label } from '@/components/ui';
import { Eye, EyeOff, Lock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

/**
 * VerifyTempPassword - One-time verification for CSV imported alumni
 * 
 * FLOW:
 * 1. CSV alumni login with temp password
 * 2. Backend detects temp needed → returns requiresPasswordSetup: true
 * 3. Frontend redirects here with email in state
 * 4. User enters temp password again
 * 5. Backend verifies → returns token
 * 6. Frontend redirects to /set-password
 */

const VerifyTempPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    tempPassword: ''
  });

  useEffect(() => {
    console.log('📄 [VerifyTempPassword] Component MOUNTED');
    console.log('  - Pre-filled email:', location.state?.email);
    
    if (!location.state?.email) {
      console.warn('⚠️ [VerifyTempPassword] No email provided. Redirecting to login');
      toast.error('Invalid session. Please login again.');
      navigate('/login', { replace: true });
      return;
    }
  }, [location.state, navigate]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.tempPassword) {
      toast.error('Please enter your temporary password');
      return;
    }

    console.log('🔐 [VerifyTempPassword] Verifying temp password for:', formData.email);
    setLoading(true);

    try {
      const response = await api.post('/auth/verify-temp-password', {
        email: formData.email,
        tempPassword: formData.tempPassword
      });

      console.log('✅ [VerifyTempPassword] Response:', response.data);

      if (response.data.success) {
        console.log('✅ [VerifyTempPassword] Temp password verified!');
        
        const { token, alumni } = response.data;
        auth.login(token, alumni);
        toast.success('Temporary password verified! Please set your permanent password.');
        
        console.log('🔀 [VerifyTempPassword] Redirecting to /set-password');
        navigate('/set-password', { 
          replace: true,
          state: { 
            fromTempVerification: true,
            email: formData.email 
          }
        });
      } else {
        console.error('❌ [VerifyTempPassword] Verification failed:', response.data.message);
        toast.error(response.data.message || 'Verification failed');
      }
    } catch (error) {
      console.error('❌ [VerifyTempPassword] Error:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Verification failed';
      toast.error(errorMsg);
      
      if (error.response?.status === 401) {
        toast.error('Invalid temporary password. Check your email and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-t-lg">
          <CardTitle className="text-2xl">Verify Temporary Password</CardTitle>
          <CardDescription className="text-amber-100 mt-2">
            🔑 First-time setup: One-time verification required
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6">
          {/* Alert Box */}
          <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-lg flex gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-amber-900">Temporary Password</p>
              <p className="text-amber-800 text-xs mt-1">
                You received a temporary password via email. Enter it below to verify.
              </p>
              <p className="text-amber-700 text-xs mt-2">
                ⏳ After verification, you'll set your permanent password.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email (Read-only) */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                disabled
                className="bg-gray-50 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500">Email cannot be changed</p>
            </div>

            {/* Temporary Password */}
            <div className="space-y-2">
              <Label htmlFor="tempPassword">Temporary Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  id="tempPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter the password from your email"
                  value={formData.tempPassword}
                  onChange={(e) => handleInputChange('tempPassword', e.target.value)}
                  className="pl-10"
                  disabled={loading}
                  autoComplete="off"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <Button 
              type="submit" 
              className="w-full bg-amber-600 hover:bg-amber-700 text-white mt-6"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </Button>

            {/* Back Link */}
            <div className="text-center text-sm">
              <button
                type="button"
                onClick={() => navigate('/login', { replace: true })}
                className="text-blue-600 hover:underline"
                disabled={loading}
              >
                ← Back to Login
              </button>
            </div>
          </form>

          {/* Help Section */}
          <div className="mt-6 p-3 bg-blue-50 rounded-lg border border-blue-200 text-xs">
            <p className="font-semibold text-blue-900 mb-1">💡 Didn't receive the password?</p>
            <p className="text-blue-800">
              The temporary password was sent to your email during account creation. Check your spam folder or contact support.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VerifyTempPassword;
