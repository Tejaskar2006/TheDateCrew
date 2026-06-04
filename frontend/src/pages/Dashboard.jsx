import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, UserCircle, MapPin, Calendar } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/customers?mmId=${user.id}`);
        const data = await res.json();
        setCustomers(data);
      } catch (err) {
        console.error("Failed to fetch customers", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, [user.id]);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.city.toLowerCase().includes(search.toLowerCase())
  );

  const getTagClass = (tag) => {
    switch(tag) {
      case 'Active': return 'tag-active';
      case 'On Hold': return 'tag-hold';
      case 'Matched': return 'tag-matched';
      case 'Contacted': return 'tag-contacted';
      default: return '';
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
        <div>
          <h1>Dashboard</h1>
          <p>Manage your assigned customers and find matches.</p>
        </div>
        <div style={{ position: 'relative', width: '300px' }}>
          <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            className="input" 
            placeholder="Search customers..." 
            style={{ paddingLeft: '3rem' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center" style={{ padding: '4rem 0' }}>Loading customers...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {filteredCustomers.map(customer => (
            <Link to={`/customer/${customer.id}`} key={customer.id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="card" style={{ cursor: 'pointer' }}>
                <div className="flex justify-between items-start" style={{ marginBottom: '1rem' }}>
                  <div className="flex items-center gap-3">
                    <UserCircle size={40} color="var(--accent-primary)" />
                    <div>
                      <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{customer.name}</h3>
                      <span className={`tag ${getTagClass(customer.statusTag)}`}>{customer.statusTag}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <div className="flex items-center gap-2">
                    <Calendar size={16} /> <span>{customer.age} years old • {customer.maritalStatus}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} /> <span>{customer.city}</span>
                  </div>
                </div>
                
                <div style={{ marginTop: '1.5rem' }}>
                  <button className="btn btn-outline" style={{ width: '100%' }}>View Profile</button>
                </div>
              </div>
            </Link>
          ))}
          {filteredCustomers.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
              No customers found.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
