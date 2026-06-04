import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, Briefcase, GraduationCap, MapPin, Languages, Users, Send, CheckCircle2, AlertTriangle, Home } from 'lucide-react';

const CustomerDetail = () => {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [emailModal, setEmailModal] = useState({ open: false, match: null, content: '', loading: false });

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/customers/${id}`);
        const data = await res.json();
        setCustomer(data);
      } catch (err) {
        console.error("Failed to fetch customer", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomer();
  }, [id]);

  const findMatches = async () => {
    setMatching(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/customers/${id}/matches`);
      const data = await res.json();
      setMatches(data);
    } catch (err) {
      console.error("Failed to fetch matches", err);
    } finally {
      setMatching(false);
    }
  };

  const handleSendMatch = async (match) => {
    setEmailModal({ open: true, match, content: '', loading: true });
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/customers/${id}/generate-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId: match.id })
      });
      const data = await res.json();
      setEmailModal({ open: true, match, content: data.email, loading: false });
    } catch (err) {
      console.error("Email generation failed", err);
      setEmailModal({ open: true, match, content: 'Failed to generate email.', loading: false });
    }
  };

  if (loading) return <div style={{ padding: '4rem 0', textAlign: 'center' }}>Loading customer details...</div>;
  if (!customer) return <div style={{ padding: '4rem 0', textAlign: 'center' }}>Customer not found</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/" className="btn btn-outline" style={{ display: 'inline-flex', padding: '0.5rem 1rem', marginBottom: '1rem' }}>
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>
        <div className="flex justify-between items-end">
          <div>
            <h1 style={{ marginBottom: '0.5rem' }}>{customer.firstName} {customer.lastName}</h1>
            <p className="flex items-center gap-2"><MapPin size={18}/> {customer.city}, {customer.country}</p>
          </div>
          <span className={`tag tag-${customer.statusTag.toLowerCase().replace(' ', '-')}`} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>{customer.statusTag}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Left Column - Biodata */}
        <div className="flex flex-col gap-6">
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={20} color="var(--accent-primary)"/> Personal Information
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div><p style={{ fontSize: '0.875rem' }}>Gender</p><div style={{ fontWeight: 500 }}>{customer.gender}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Date of Birth</p><div style={{ fontWeight: 500 }}>{customer.dob} ({customer.age} yrs)</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Height</p><div style={{ fontWeight: 500 }}>{customer.height}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Marital Status</p><div style={{ fontWeight: 500 }}>{customer.maritalStatus}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Religion / Caste</p><div style={{ fontWeight: 500 }}>{customer.religion} / {customer.caste}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Languages</p><div style={{ fontWeight: 500 }}>{customer.languages.join(', ')}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Siblings</p><div style={{ fontWeight: 500 }}>{customer.siblings}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Diet</p><div style={{ fontWeight: 500 }}>{customer.diet}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Manglik</p><div style={{ fontWeight: 500 }}>{customer.manglik}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Gotra</p><div style={{ fontWeight: 500 }}>{customer.gotra}</div></div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Home size={20} color="var(--accent-primary)"/> Family & Lifestyle
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div><p style={{ fontSize: '0.875rem' }}>Family Type</p><div style={{ fontWeight: 500 }}>{customer.familyType}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Family Values</p><div style={{ fontWeight: 500 }}>{customer.familyValues}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Drinking</p><div style={{ fontWeight: 500 }}>{customer.drinking}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Smoking</p><div style={{ fontWeight: 500 }}>{customer.smoking}</div></div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Briefcase size={20} color="var(--accent-primary)"/> Education & Career
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div><p style={{ fontSize: '0.875rem' }}>Education</p><div style={{ fontWeight: 500 }}>{customer.education}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Income</p><div style={{ fontWeight: 500 }}>{customer.income}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Company</p><div style={{ fontWeight: 500 }}>{customer.company}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Designation</p><div style={{ fontWeight: 500 }}>{customer.designation}</div></div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Preferences
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div><p style={{ fontSize: '0.875rem' }}>Want Kids</p><div style={{ fontWeight: 500 }}>{customer.wantKids}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Open to Relocate</p><div style={{ fontWeight: 500 }}>{customer.relocate}</div></div>
              <div><p style={{ fontSize: '0.875rem' }}>Open to Pets</p><div style={{ fontWeight: 500 }}>{customer.pets}</div></div>
            </div>
          </div>
          
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Matchmaker Notes</h3>
            <textarea className="input" rows="3" defaultValue={customer.notes} style={{ resize: 'vertical' }}></textarea>
            <button className="btn btn-outline" style={{ marginTop: '1rem', width: '100%' }}>Save Notes</button>
          </div>
        </div>

        {/* Right Column - Matching Logic */}
        <div className="flex flex-col gap-6">
          <div className="card" style={{ background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)', border: '1px solid var(--accent-primary)' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)' }}>
                  <Users size={24} /> AI Match Finder
                </h3>
                <p style={{ fontSize: '0.9rem' }}>Powered by Gemini API</p>
              </div>
              <button onClick={findMatches} className="btn btn-primary" disabled={matching}>
                {matching ? 'Analyzing Profiles...' : 'Find Matches'}
              </button>
            </div>

            {matches.length > 0 && (
              <div className="flex flex-col gap-4 animate-fade-in">
                {matches.map(match => (
                  <div key={match.id} className="card" style={{ padding: '1.25rem', boxShadow: 'none' }}>
                    <div className="flex justify-between items-start" style={{ marginBottom: '0.75rem' }}>
                      <div>
                        <h4 style={{ fontSize: '1.1rem' }}>{match.firstName} {match.lastName}</h4>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {match.age} yrs • {match.height} • {match.designation}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: match.matchScore >= 80 ? 'var(--success-color)' : 'var(--warning-color)' }}>
                          {match.matchScore}% Match
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ backgroundColor: 'var(--bg-primary)', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.9rem', marginBottom: '1rem', borderLeft: '3px solid var(--info-color)' }}>
                      <strong>AI Summary:</strong> {match.matchReason}
                    </div>

                    {match.greenFlags && match.greenFlags.length > 0 && (
                      <div style={{ marginBottom: '0.75rem' }}>
                        <h5 style={{ fontSize: '0.85rem', color: 'var(--success-color)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <CheckCircle2 size={14} /> Green Flags
                        </h5>
                        <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                          {match.greenFlags.map((flag, idx) => <li key={idx}>{flag}</li>)}
                        </ul>
                      </div>
                    )}

                    {match.frictionPoints && match.frictionPoints.length > 0 && (
                      <div style={{ marginBottom: '1rem' }}>
                        <h5 style={{ fontSize: '0.85rem', color: 'var(--warning-color)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <AlertTriangle size={14} /> Friction Points
                        </h5>
                        <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                          {match.frictionPoints.map((flag, idx) => <li key={idx}>{flag}</li>)}
                        </ul>
                      </div>
                    )}

                    <button onClick={() => handleSendMatch(match)} className="btn btn-outline" style={{ width: '100%', borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>
                      <Send size={16} /> Send Match Intro
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Email Modal */}
      {emailModal.open && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ marginBottom: '1rem', flexShrink: 0 }}>Draft Email to {customer.firstName}</h3>
            {emailModal.loading ? (
              <div style={{ padding: '2rem 0', textAlign: 'center' }}>Gemini is drafting a personalized email...</div>
            ) : (
              <div style={{ overflowY: 'auto', flexGrow: 1, paddingRight: '0.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>To:</label>
                  <input type="text" className="input" defaultValue={customer.email} readOnly />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>Message (AI Generated):</label>
                  <textarea 
                    className="input" 
                    defaultValue={emailModal.content} 
                    style={{ resize: 'vertical', minHeight: '300px', overflow: 'hidden' }}
                    onChange={(e) => {
                      e.target.style.height = 'auto';
                      e.target.style.height = `${e.target.scrollHeight}px`;
                    }}
                    ref={(el) => {
                      if (el) {
                        el.style.height = 'auto';
                        el.style.height = `${el.scrollHeight}px`;
                      }
                    }}
                  ></textarea>
                </div>
                <div className="flex justify-end gap-4" style={{ marginTop: '1rem', flexShrink: 0 }}>
                  <button onClick={() => setEmailModal({ open: false, match: null, content: '', loading: false })} className="btn btn-outline">Cancel</button>
                  <button onClick={() => {
                    alert('Email sent successfully!');
                    setEmailModal({ open: false, match: null, content: '', loading: false });
                  }} className="btn btn-primary">Send Email</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetail;
