import { useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';

/**
 * Sending an OTP to a mobile number, with the resend countdown.
 * purpose: 'register' (OTP is used only to verify the number at registration). Errors are thrown to the caller to show next to the field.
 */
export function useOtpRequest(purpose) {
  const { requestOtp } = useAuth();
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const [info, setInfo] = useState('');
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const send = async (phone) => {
    setSending(true);
    try {
      const res = await requestOtp(phone, purpose);
      setSentTo(phone);
      setResendIn(res.resendIn || 60);
      setInfo(res.message || 'OTP sent.');
      setIsDemo(Boolean(res.demo));
      return res;
    } catch (err) {
      const wait = /wait (\d+) seconds/.exec(err.message || '');
      if (wait) {
        setSentTo(phone);
        setResendIn(Number(wait[1]));
      }
      throw err;
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setSentTo('');
    setInfo('');
    setResendIn(0);
    setIsDemo(false);
  };

  return { send, sending, sentTo, resendIn, info, isDemo, reset };
}

export default useOtpRequest;
