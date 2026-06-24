'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/api';
import { Lock, Mail, Loader2, ShieldCheck, KeyRound } from 'lucide-react';

export default function LoginPage() {
    // Basic Login State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // 2FA State
    const [show2FA, setShow2FA] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [loginEmail, setLoginEmail] = useState(''); // Store email from first step
    
    const setAuth = useAuthStore((state) => state.setAuth);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const router = useRouter();
    const [isHydrated, setIsHydrated] = useState(false);

    useEffect(() => {
        setIsHydrated(true);
    }, []);

    useEffect(() => {
        if (isHydrated && isAuthenticated) {
            router.push('/dashboard');
        }
    }, [isHydrated, isAuthenticated, router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/login', { email, password });
            
            // Check for 2FA requirement
            if (response.status === 202 && response.data.data.two_factor_required) {
                setLoginEmail(response.data.data.email);
                setShow2FA(true);
                setLoading(false);
                return;
            }

            const { success, data, message } = response.data;
            if (success) {
                completeLogin(data);
            } else {
                setError(message || 'Login failed');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerify2FA = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/verify-2fa', { email: loginEmail, code: otpCode });
            const { success, data, message } = response.data;

            if (success) {
                completeLogin(data);
            } else {
                setError(message || 'Invalid 2FA code');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Verification failed');
        } finally {
            setLoading(false);
        }
    };

    const completeLogin = (data: any) => {
        const user = {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.roles?.[0]?.name || 'user',
            permissions: data.user.roles?.[0]?.permissions?.map((p: any) => p.name) || []
        };
        
        setAuth(user, data.access_token);
        router.push('/dashboard');
    };

    if (!isHydrated || isAuthenticated) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white mb-4 animate-bounce">NP</div>
                <div className="animate-pulse text-blue-500 font-medium">Checking session...</div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-vh-100 min-h-screen px-4 overflow-hidden relative">
            <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[100px]" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-violet-600/20 rounded-full blur-[100px]" />

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/20 mb-4">
                        <ShieldCheck className="w-8 h-8 text-blue-500" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Secure Portal Admin</h1>
                    <p className="text-slate-400">
                        {show2FA ? `Verification code sent to ${loginEmail}` : "Access the high-security news system"}
                    </p>
                </div>

                <div className="glass rounded-[2rem] p-8 shadow-2xl overflow-hidden relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    
                    <AnimatePresence mode="wait">
                        {!show2FA ? (
                            <motion.form 
                                key="login-form"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                onSubmit={handleLogin} 
                                className="space-y-6 relative z-10"
                            >
                                {error && <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl text-sm leading-relaxed">{error}</div>}

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300 ml-1">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                        <input type="email" required placeholder="admin@secure.news" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field pl-12" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-sm font-medium text-slate-300">Password</label>
                                    </div>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                        <input type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field pl-12" />
                                    </div>
                                </div>

                                <button type="submit" disabled={loading} className="btn-primary w-full py-4 mt-2 flex items-center justify-center gap-2">
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Sign In to Dashboard</span><span className="inline-block">→</span></>}
                                </button>
                            </motion.form>
                        ) : (
                            <motion.form 
                                key="2fa-form"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                onSubmit={handleVerify2FA} 
                                className="space-y-6 relative z-10"
                            >
                                {error && <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl text-sm leading-relaxed">{error}</div>}

                                <div className="space-y-4 text-center">
                                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-500/10 text-blue-500 mb-2">
                                        <KeyRound className="w-6 h-6" />
                                    </div>
                                    <h2 className="text-xl font-bold">Two-Factor Authentication</h2>
                                    <p className="text-sm text-slate-400">Please enter the 6-digit security code.</p>
                                </div>

                                <div className="space-y-2">
                                    <input 
                                        type="text" 
                                        maxLength={6}
                                        required 
                                        autoFocus
                                        placeholder="000000" 
                                        value={otpCode} 
                                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))} 
                                        className="w-full text-center text-3xl tracking-[1rem] py-4 bg-slate-900 border border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl outline-none transition-all duration-300 text-white font-mono" 
                                    />
                                </div>

                                <button type="submit" disabled={loading || otpCode.length < 6} className="btn-primary w-full py-4 mt-2 flex items-center justify-center gap-2">
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Verify Security Code</span>}
                                </button>
                                
                                <button type="button" onClick={() => setShow2FA(false)} className="w-full text-sm text-slate-400 hover:text-slate-200 transition-colors py-2">
                                    Back to Login
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
