import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import './CreateNurseCredentialsModal.css';

export default function CreateNurseCredentialsModal({
  busy = false,
  email,
  initialCreated = false,
  initialPassword = '',
  name,
  onClose,
  onSubmit,
}) {
  const [loginEmail, setLoginEmail] = useState(() => {
    if (initialCreated) return email || '';
    const localPart = String(name || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    return localPart ? `${localPart}@carevi.in` : 'nurse@carevi.in';
  });
  const [password, setPassword] = useState(initialPassword);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [created, setCreated] = useState(initialCreated);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const generatePassword = () => {
    try {
      const groups = [
        'ABCDEFGHJKLMNPQRSTUVWXYZ',
        'abcdefghijkmnopqrstuvwxyz',
        '23456789',
        '!@#$%&*?',
      ];
      const alphabet = groups.join('');
      const bytes = window.crypto.getRandomValues(new Uint8Array(24));
      const generated = [
        ...groups.map((group, index) => group[bytes[index] % group.length]),
        ...Array.from({ length: 20 }, (_, index) => alphabet[bytes[index + 4] % alphabet.length]),
      ].join('');
      setPassword(generated);
      setConfirmPassword(generated);
      setShowPassword(true);
      setError('');
    } catch {
      setError('Could not generate a secure password. Please enter one manually.');
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())) {
      setError('Enter a valid nurse login email.');
      return;
    }
    if (!password || !confirmPassword) {
      setError('Enter and confirm a temporary password.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      if (await onSubmit(loginEmail.trim(), password)) setCreated(true);
    } catch (err) {
      setError(err.message || 'Could not create nurse login credentials.');
    }
  };

  const copyCredentials = async () => {
    try {
      await navigator.clipboard.writeText(`Email: ${loginEmail}\nTemporary password: ${password}`);
      setCopied(true);
      setError('');
    } catch {
      setError('Could not copy credentials. Select and copy them manually.');
    }
  };

  return (
    <div className="ncc-overlay" onClick={onClose}>
      <section
        className="ncc-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ncc-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="ncc-header">
          <div className="ncc-title-icon"><KeyRound size={19} /></div>
          <div>
            <h2 id="ncc-title">{created ? 'Login Credentials Created' : 'Create Nurse Login Credentials'}</h2>
            <p>{name}</p>
          </div>
          <button type="button" className="ncc-close" aria-label="Close" onClick={onClose}><X size={19} /></button>
        </header>

        {created ? (
          <div className="ncc-body">
            <p className="ncc-success">The nurse profile is active. Share these credentials directly with the nurse.</p>
            <div className="ncc-credential"><span>LOGIN EMAIL</span><strong>{loginEmail}</strong></div>
            <div className="ncc-credential"><span>TEMPORARY PASSWORD</span><strong>{password}</strong></div>
            <p className="ncc-warning">This password is shown only in this window. It is not stored in plain text or sent by email.</p>
            {error && <p className="ncc-error">{error}</p>}
            <div className="ncc-footer">
              <button type="button" className="ncc-secondary" onClick={onClose}>Close</button>
              <button type="button" className="ncc-primary" onClick={copyCredentials}>{copied ? 'Copied' : 'Copy Credentials'}</button>
            </div>
          </div>
        ) : (
          <form className="ncc-body" onSubmit={submit}>
            <p className="ncc-intro">The login email is suggested from the nurse’s name as name@carevi.in. You can edit it before saving.</p>
            <label className="ncc-field">
              <span>LOGIN EMAIL</span>
              <input
                type="email"
                autoComplete="username"
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
                maxLength={254}
                required
              />
            </label>
            <label className="ncc-field">
              <span className="ncc-label-row">
                <span>TEMPORARY PASSWORD</span>
                <button type="button" onClick={generatePassword}>Generate strong password</button>
              </span>
              <span className="ncc-password">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  maxLength={128}
                  required
                />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>
            <label className="ncc-field">
              <span>CONFIRM TEMPORARY PASSWORD</span>
              <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} maxLength={128} required />
            </label>
            <p className="ncc-warning">Use at least 8 characters. Avoid the nurse’s name, email, common passwords, or numbers-only passwords. It will be hashed, not saved as plain text; give it to the nurse directly.</p>
            {error && <p className="ncc-error">{error}</p>}
            <div className="ncc-footer">
              <button type="button" className="ncc-secondary" onClick={onClose} disabled={busy}>Cancel</button>
              <button type="submit" className="ncc-primary" disabled={busy}>{busy ? 'Creating…' : 'Create Credentials'}</button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
