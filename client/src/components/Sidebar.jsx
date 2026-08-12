import { useNavigate } from 'react-router-dom';
import { clearAuth, getUser } from '../hooks/useAuth';

export default function Sidebar({ isOpen, setIsOpen, activePage }) {
  const user = getUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    navigate('/');
  };

  const navTo = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  return (
    <>
      {/* Mobile sidebar overlay */}
      <div 
        className={`sidebar-overlay${isOpen ? ' open' : ''}`} 
        onClick={() => setIsOpen(false)} 
      />

      <div className={`sidebar${isOpen ? ' open' : ''}`}>
        <div className="sidebar-mobile-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '24px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: 12 }}>
          <span style={{ fontSize: 16, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-.3px' }}>Builder Challenge</span>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px' }}>AWS Builder Center</span>
          <button className="sidebar-close" onClick={() => setIsOpen(false)} style={{ position: 'absolute', right: 12, top: 12 }}>
            <span className="mat sm">close</span>
          </button>
        </div>
        <div style={{ padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8, paddingLeft: 12, marginTop: 24 }}>Main</div>
          <button 
            className={`nav-item ${activePage === 'dashboard' ? 'active' : ''}`} 
            onClick={() => navTo('/dashboard')}
          >
            <span className="mat sm">dashboard</span>Dashboard
          </button>
          
          <button 
            className={`nav-item ${activePage === 'new' ? 'active' : ''}`} 
            onClick={() => navTo('/quiz/new')}
          >
            <span className="mat sm">add_circle</span>New Challenge
          </button>
          
          <button 
            className={`nav-item ${activePage === 'history' ? 'active' : ''}`} 
            onClick={() => navTo('/history')}
          >
            <span className="mat sm">history</span>Challenge History
          </button>

          <button 
            className={`nav-item ${activePage === 'profile' ? 'active' : ''}`} 
            onClick={() => navTo('/profile')}
          >
            <span className="mat sm">person</span>Profile
          </button>
        </div>
        
        <div style={{ marginTop: 'auto', padding: '16px 8px 8px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, padding: '0 8px' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120 }}>{user?.name || 'User'}</span>
              <span style={{ fontSize: 11, color: 'var(--aws-orange)', fontWeight: 600 }}>Host</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" style={{ width: '100%', background: 'rgba(255,255,255,0.05)', color: '#CBD5E1', border: '1px solid rgba(255,255,255,0.1)' }} onClick={handleLogout}>
            <span className="mat sm">logout</span>Sign out
          </button>
        </div>
      </div>
    </>
  );
}
