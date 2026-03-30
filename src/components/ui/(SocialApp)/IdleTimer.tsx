'use client';
import { useEffect, useState, useCallback } from 'react';
import { createClient } from '../../../../utils/supabase/client';
import { useRouter } from 'next/navigation';

const IDLE_LIMIT = 1 * 60 * 1000; // Time until warning shows
const WARNING_LIMIT = 30 * 1000;  // 30 seconds warning period

export default function IdleTimer() {
  const [showWarning, setShowWarning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30); // New state for countdown
  const supabase = createClient();
  const router = useRouter();

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }, [supabase, router]);

  // --- Logic for the Countdown Timer ---
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (showWarning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      handleLogout();
    }

    return () => clearInterval(interval);
  }, [showWarning, secondsLeft, handleLogout]);

  // --- Logic for detecting Inactivity ---
  useEffect(() => {
    let idleTimer: NodeJS.Timeout;

    const startWarningTimer = () => {
      setSecondsLeft(30); // Reset countdown to 30 when warning appears
      setShowWarning(true);
    };

    const resetTimers = () => {
      setShowWarning(false);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(startWarningTimer, IDLE_LIMIT);
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, resetTimers));

    resetTimers();

    return () => {
      events.forEach((event) => window.removeEventListener(event, resetTimers));
      clearTimeout(idleTimer);
    };
  }, []);

  if (!showWarning) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full text-center border-t-4 border-blue-600">
        <h2 className="text-xl font-bold mb-2">Are you still there?</h2>
        <p className="text-gray-600 mb-6">
          You have been inactive. You will be logged out in{' '}
          <span className="font-mono font-bold text-red-600 text-lg">
            {secondsLeft}
          </span>{' '}
          seconds.
        </p>
        <button
          onClick={() => setShowWarning(false)}
          className="w-full bg-blue-600 text-white font-semibold px-6 py-3 rounded-md hover:bg-blue-700 transition-colors shadow-md"
        >
          Stay Logged In
        </button>
      </div>
    </div>
  );
}