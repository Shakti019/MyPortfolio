'use client';

import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { submitContactForm } from '@/app/actions/contact';

interface ContactTerminalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactTerminal({ isOpen, onClose }: ContactTerminalProps) {
  const [step, setStep] = useState<'email' | 'message' | 'submitting' | 'success' | 'error'>('email');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setStep('email');
      setEmail('');
      setMessage('');
      setError('');
      setTerminalLines([]);
      setIsSubmitting(false);
      return;
    }

    // Initial terminal sequence
    const lines = [
      '$ portfolio --contact',
      '',
      'Initializing contact form...',
      '▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ 100%',
      '',
      '✓ Contact terminal ready',
      '',
    ];

    setTerminalLines(lines);
    
    // Focus on email input after animation
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 600);
  }, [isOpen]);

  const handleEmailSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(email)) {
        setError('Invalid email address');
        return;
      }
      setError('');
      setStep('message');
      // Focus message input
      setTimeout(() => {
        messageInputRef.current?.focus();
      }, 100);
    }
  };

  const handleMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (message.trim().length < 10) {
      setError('Message must be at least 10 characters');
      return;
    }

    setIsSubmitting(true);
    setStep('submitting');

    try {
      const result = await submitContactForm(email, message);
      
      if (result.success) {
        setStep('success');
        setTerminalLines(prev => [
          ...prev,
          '',
          '✓ Message saved successfully!',
          '✓ Admin notification sent to kshaktisingh111@gmail.com',
          '✓ You will receive a response soon',
          '',
          'Closing terminal...',
        ]);
        
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setError(result.error || 'Failed to send message');
        setStep('error');
        setTerminalLines(prev => [
          ...prev,
          '',
          '✗ Error: ' + (result.error || 'Failed to send message'),
        ]);
      }
    } catch (err) {
      setError('Failed to send message');
      setStep('error');
      setTerminalLines(prev => [
        ...prev,
        '',
        '✗ Error: Failed to send message',
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999]" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
      <style>{`
        .contact-scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .contact-scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.3s duration-300',
          zIndex: 40
        }}
        onClick={onClose}
      />

      {/* Terminal Modal - Absolutely Centered */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: isOpen ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.95)',
          width: '90vw',
          maxWidth: '600px',
          maxHeight: '80vh',
          zIndex: 50,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'all 0.3s duration-300',
          backgroundColor: 'rgba(0, 0, 0, 0.95)',
          border: '2px solid rgb(34,197,94)',
          borderRadius: '8px',
          boxShadow: '0 0 40px rgba(34,197,94,0.2)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <div style={{
          borderBottom: '2px solid rgb(34,197,94)',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'rgba(34,197,94,0.05)',
          boxShadow: '0 0 20px rgba(34,197,94,0.15)'
        }}>
          <div style={{
            fontFamily: 'Space Mono, monospace',
            fontSize: '14px',
            fontWeight: 700,
            color: 'rgb(34,197,94)',
            letterSpacing: '0.05em',
            textShadow: '0 0 10px rgba(34,197,94,0.8)'
          }}>
            █ CONTACT_FORM █
          </div>

          <button
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px',
              border: '1px solid rgb(34,197,94)',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              color: 'rgb(34,197,94)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(34,197,94,0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '24px',
          fontFamily: 'Space Mono, monospace',
          fontSize: '13px',
          color: 'rgb(34,197,94)',
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
        className="contact-scrollbar-hide"
        >
          {/* Terminal output */}
          {terminalLines.map((line, idx) => (
            <div key={idx} style={{
              color: 'rgb(34,197,94)',
              textShadow: '0 0 10px rgba(34,197,94,0.8)',
              opacity: 0.8 + (idx / terminalLines.length) * 0.2
            }}>
              {line === '' ? '\u00A0' : `▶ ${line}`}
            </div>
          ))}

          {/* Email Input Step */}
          {step === 'email' && (
            <div style={{ color: 'rgb(34,197,94)' }}>
              <div style={{ marginBottom: '8px' }}>▶ Enter your email:</div>
              <input
                ref={emailInputRef}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleEmailSubmit}
                placeholder="your.email@example.com"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '13px',
                  backgroundColor: 'rgba(34,197,94,0.1)',
                  border: '1px solid rgb(34,197,94)',
                  color: 'rgb(34,197,94)',
                  outline: 'none',
                  boxShadow: '0 0 10px rgba(34,197,94,0.3)',
                }}
              />
              {error && (
                <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '6px' }}>
                  ✗ {error}
                </div>
              )}
              <div style={{ fontSize: '11px', color: 'rgba(34,197,94,0.6)', marginTop: '6px' }}>
                (Press ENTER to continue)
              </div>
            </div>
          )}

          {/* Message Input Step */}
          {step === 'message' && (
            <form onSubmit={handleMessageSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ color: 'rgb(34,197,94)', marginBottom: '4px' }}>
                ▶ Write your message (minimum 10 characters):
              </div>
              <textarea
                ref={messageInputRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                rows={5}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '12px',
                  backgroundColor: 'rgba(34,197,94,0.1)',
                  border: '1px solid rgb(34,197,94)',
                  color: 'rgb(34,197,94)',
                  outline: 'none',
                  boxShadow: '0 0 10px rgba(34,197,94,0.3)',
                  resize: 'none',
                  maxHeight: '200px',
                }}
              />
              {error && (
                <div style={{ color: '#ef4444', fontSize: '11px' }}>
                  ✗ {error}
                </div>
              )}
              <div style={{ fontSize: '11px', color: 'rgba(34,197,94,0.6)' }}>
                ({message.length}/5000)
              </div>
              <button
                type="submit"
                disabled={isSubmitting || message.length < 10}
                style={{
                  padding: '8px 16px',
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  color: isSubmitting || message.length < 10 ? 'rgba(34,197,94,0.5)' : 'rgb(34,197,94)',
                  backgroundColor: isSubmitting || message.length < 10 ? 'rgba(34,197,94,0.05)' : 'rgba(34,197,94,0.1)',
                  border: `1px solid ${isSubmitting || message.length < 10 ? 'rgba(34,197,94,0.3)' : 'rgb(34,197,94)'}`,
                  borderRadius: '4px',
                  cursor: isSubmitting || message.length < 10 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  textShadow: '0 0 10px rgba(34,197,94,0.6)',
                }}
              >
                {isSubmitting ? '▶ SENDING...' : '▶ SEND MESSAGE'}
              </button>
            </form>
          )}

          {/* Cursor blink */}
          {(step === 'email' || step === 'message') && (
            <div style={{
              color: 'rgb(34,197,94)',
              animation: 'blink 1s infinite',
              fontSize: '10px'
            }}>
              █
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
