// src/components/Login.jsx
import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useLoginMutation } from '../features/api/auth.api';
import { encryptJson, packPasswordB64 } from '../lib/crypto';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials, logout } from '../features/auth/authSlice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner, faExclamationCircle } from '@fortawesome/free-solid-svg-icons';
import { Phone, Lock, ArrowRight, Shield, MapPin, BarChart3 } from 'lucide-react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { useHCaptcha } from '../hooks/useHCaptcha';
import { dashboardPath } from '../utils/dashboardPath';

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [login, { isLoading }] = useLoginMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [serverError, setServerError] = useState('');
  const location = useLocation();
  const { siteKey, loading: hcaptchaLoading } = useHCaptcha();
  const hcaptchaRef = useRef(null);
  const [hcaptchaToken, setHcaptchaToken] = useState(null);

  const onSubmit = async (data) => {
    setServerError('');

    if (siteKey && !hcaptchaToken) {
      setServerError('Please complete the hCaptcha verification');
      return;
    }

    try {
      const encPassword = await encryptJson({ secret: data.password });
      const packedPassword = packPasswordB64(encPassword.nonce, encPassword.ciphertext);

      const encPhone = await encryptJson({ secret: data.username });
      const packedPhone = packPasswordB64(encPhone.nonce, encPhone.ciphertext);

      const payload = {
        phone_number: packedPhone,
        password: packedPassword,
        hcaptcha_token: hcaptchaToken,
      };
      const response = await login(payload).unwrap();
      dispatch(setCredentials(response));
      const from = location.state?.from;
      const dest =
        from && from !== '/login' && from !== '/signup'
          ? from
          : dashboardPath(response?.user);
      navigate(dest, { replace: true });
    } catch (err) {
      setServerError(err?.data?.detail || 'Login failed. Please check your credentials.');
      dispatch(logout());
      if (hcaptchaRef.current) {
        hcaptchaRef.current.resetCaptcha();
        setHcaptchaToken(null);
      }
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-primary via-primary-light to-primary-dark relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-white/5 rounded-full" />
        <div className="absolute bottom-10 -right-16 w-96 h-96 bg-white/5 rounded-full" />
        <div className="absolute top-1/2 left-1/4 w-48 h-48 bg-accent/10 rounded-full blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo & tagline */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <img src="/logo.png" alt="SwachhCity Logo" className="h-10 w-auto object-contain" />
              <h1 className="text-4xl font-display font-bold text-white tracking-tight">
                SwachhCity
              </h1>
            </div>
            <p className="text-white/60 text-sm max-w-xs">
              Civic Issue Management Platform
            </p>
          </div>

          {/* Feature highlights */}
          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-accent-light" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">Report Issues</h3>
                <p className="text-white/50 text-xs mt-1 leading-relaxed max-w-[220px]">
                  Pin environmental hazards on an interactive map with photo evidence.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5 text-accent-light" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">Track Progress</h3>
                <p className="text-white/50 text-xs mt-1 leading-relaxed max-w-[220px]">
                  Real-time dashboards showing cleanup status and community impact metrics.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-accent-light" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">Secure & Transparent</h3>
                <p className="text-white/50 text-xs mt-1 leading-relaxed max-w-[220px]">
                  End-to-end encrypted communications with full audit trail.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom quote */}
          <p className="text-white/30 text-xs">
            © {new Date().getFullYear()} SwachhCity. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-neutral-50">
        <div className="w-full max-w-[420px]">
          {/* Mobile-only logo */}
          <div className="lg:hidden mb-10 text-center">
            <h1 className="text-3xl font-display font-bold text-primary tracking-tight">
              SwachhCity
            </h1>
            <p className="text-neutral-500 text-sm mt-1">Civic Issue Management</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-display font-bold text-neutral-900 tracking-tight">
              Welcome back
            </h2>
            <p className="text-neutral-500 text-sm mt-2">
              Sign in to your account to continue
            </p>
          </div>

          {serverError && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 mb-6 flex items-start gap-3 animate-fade-in">
              <FontAwesomeIcon icon={faExclamationCircle} className="text-base mt-0.5 flex-shrink-0" />
              <p className="text-sm leading-relaxed">{serverError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Enter 10-digit number"
                  {...register('username', {
                    required: 'Phone number is required',
                    pattern: {
                      value: /^[0-9]{10}$/,
                      message: 'Please enter a valid 10-digit phone number',
                    },
                  })}
                  className="block w-full pl-10 pr-4 py-3 bg-white border border-neutral-200 rounded-xl
                             text-neutral-800 placeholder:text-neutral-400 text-sm
                             focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none
                             transition-all duration-200"
                />
              </div>
              {errors.username && (
                <p className="text-red-500 text-xs mt-1.5">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="password"
                  placeholder="Enter your password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                  className="block w-full pl-10 pr-4 py-3 bg-white border border-neutral-200 rounded-xl
                             text-neutral-800 placeholder:text-neutral-400 text-sm
                             focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none
                             transition-all duration-200"
                />
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1.5">{errors.password.message}</p>
              )}
            </div>

            {/* hCaptcha */}
            {siteKey && !hcaptchaLoading && (
              <div className="flex justify-center">
                <HCaptcha
                  ref={hcaptchaRef}
                  sitekey={siteKey}
                  onVerify={setHcaptchaToken}
                  onError={() => setHcaptchaToken(null)}
                  onExpire={() => setHcaptchaToken(null)}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-white font-semibold py-3 px-4 rounded-xl
                         hover:bg-primary-light transition-all duration-200
                         flex items-center justify-center gap-2.5
                         disabled:opacity-50 disabled:cursor-not-allowed
                         shadow-sm hover:shadow-md active:scale-[0.98]"
            >
              {isLoading ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin className="text-base" />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-neutral-500">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-primary hover:text-primary-light transition-colors"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;