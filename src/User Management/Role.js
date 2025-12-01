import React, { useState, useMemo, useEffect, useRef } from 'react';

function Role() {
  const [activeTab, setActiveTab] = useState('Admin');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [adminData, setAdminData] = useState([]);
  const [agentUserData, setAgentUserData] = useState([]);
  const [deletingAdmin, setDeletingAdmin] = useState(null);
  const [inputAdminId, setInputAdminId] = useState('');
  const [inputLanguage, setInputLanguage] = useState('');
  const [inputEmail, setInputEmail] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5; // rows per page
  const [toggles, setToggles] = useState({});
  const tableContainerRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [newAdmin, setNewAdmin] = useState({
    adminId: '',
    firstName: '',
    middleName: '',
    lastName: '',
    employeeNumber: '',
    language: '',
    userType: '',
    emailId: '',
    role: '',
    region: '',
    branch: '',
    contactNumber: '',
    active: true,
    privilege: '',
    agentCode: '',
    companyName: '',
    address: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      const url = activeTab === 'Admin' 
        ? 'http://localhost:3001/api/users'
        : 'http://localhost:3001/api/agent-users';
      const setData = activeTab === 'Admin' ? setAdminData : setAgentUserData;
      try {
        const response = await fetch(url);
        const data = await response.json();
        setData(data);
      } catch (error) {
        console.error(`Failed to fetch ${activeTab.toLowerCase()} data:`, error);
      }
    };
    fetchData();
  }, [activeTab]);

  const handleEditClick = (admin) => {
    setEditingAdmin(admin);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (admin) => {
    setDeletingAdmin(admin);
    setIsDeleteModalOpen(true);
  };

  const handleNewAdminChange = (e) => {
    const { name, value, type, checked } = e.target;

    if ((name === 'firstName' || name === 'lastName') && /\d/.test(value)) {
      // Prevent numbers from being entered in the first or last name fields
      return;
    }

    if (name === 'contactNumber' && /[^0-9+-]/.test(value)) {
      // Allow only numbers, +, and - for contact number
      return;
    }

    setNewAdmin(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
    }
  };

  const handleAddAdminSubmit = async (e) => {
    e.preventDefault();
    const isAdmin = activeTab === 'Admin';
    const requiredFields = isAdmin
      ? [
          'adminId', 'firstName', 'lastName', 'employeeNumber', 
          'language', 'emailId', 'role', 'region', 'branch', 'contactNumber'
        ]
      : [
          'adminId', 'firstName', 'lastName', 'language', 'emailId', 'userType', 'agentCode', 'contactNumber'
        ];
    const newErrors = {};

    requiredFields.forEach(field => {
      if (!newAdmin[field]) {
        newErrors[field] = 'This field is required';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    const url = isAdmin ? 'http://localhost:3001/api/users' : 'http://localhost:3001/api/agent-users';
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newAdmin),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const result = await response.json();
      console.log('Success:', result);
      alert('New user added successfully!');

      // The backend returns the created user, which might have transformed fields (like userId)
      const createdUser = result.data;

      const setData = activeTab === 'Admin' ? setAdminData : setAgentUserData;
      setData(prevData => [createdUser, ...prevData]);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error submitting new admin:', error);
      alert('Failed to add new user. Please check the console for details.');
    }
  };

  const handleEditAdminSubmit = async (e) => {
    e.preventDefault();
    if (!editingAdmin) return;
    
    const isAdmin = activeTab === 'Admin';
    const id = isAdmin ? editingAdmin.adminId : editingAdmin.userId;
    const url = isAdmin ? `http://localhost:3001/api/users/${id}` : `http://localhost:3001/api/agent-users/${id}`;
    const setData = isAdmin ? setAdminData : setAgentUserData;
    
    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingAdmin),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const updatedAdmin = await response.json();
      setData(prevData => prevData.map(item => ((isAdmin ? item.adminId : item.userId) === id ? updatedAdmin.data : item)));
      setIsEditModalOpen(false);
      alert('User updated successfully!');
    } catch (error) {
      console.error('Error updating admin:', error);
      alert('Failed to update user. Please check the console for details.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAdmin) return;

    const isAdmin = activeTab === 'Admin';
    const id = isAdmin ? deletingAdmin.adminId : deletingAdmin.userId;
    const url = isAdmin ? `http://localhost:3001/api/users/${id}` : `http://localhost:3001/api/agent-users/${id}`;
    const setData = isAdmin ? setAdminData : setAgentUserData;


    try {
      const response = await fetch(url, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      setData(prevData => prevData.filter(item => (isAdmin ? item.adminId : item.userId) !== id));
      setIsDeleteModalOpen(false);
      alert('User deleted successfully!');
    } catch (error) {
      console.error('Error deleting admin:', error);
      alert('Failed to delete user. Please check the console for details.');
    }
  };

  const renderTable = (data) => {
    const thStyle = { borderBottom: '1px solid #ddd', padding: '12px 8px', color: '#000' };
    const tdStyle = { borderBottom: '1px solid rgb(221, 221, 221)', padding: '12px 8px', color: 'rgb(0, 0, 0)' };
    return (
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16 }}>
        <thead>
          {activeTab === 'Admin' ? (
            <tr style={{ background: '#ffffff' }}>
              <th style={thStyle}>Admin ID</th>
              <th style={thStyle}>Language</th>
              <th style={thStyle}>Email Id</th>
              <th style={thStyle}>Role</th>
              <th style={thStyle}>Region</th>
              <th style={thStyle}>Branch</th>
              <th style={thStyle}>Contact No</th>
              <th style={thStyle}>Active</th>
              <th style={thStyle}>Actions</th>
            </tr>
          ) : (
            <tr style={{ background: '#ffffff' }}>
              <th style={thStyle}>User ID</th>
              <th style={thStyle}>User Name</th>
              <th style={thStyle}>Language</th>
              <th style={thStyle}>Email ID</th>
              <th style={thStyle}>User Type</th>
              <th style={thStyle}>Privilege</th>
              <th style={thStyle}>Agent code</th>
              <th style={thStyle}>Active</th>
              <th style={thStyle}>Actions</th>
            </tr>
          )}
       </thead>
       <tbody>
         {data.map((row) => {
          const rowKey = `${activeTab}-${row.adminId || row.userId}`;
          const isOn = toggles[rowKey] !== undefined ? toggles[rowKey] : true;
          const trackToggle = () => setToggles((s) => ({ ...s, [rowKey]: !isOn }));
          return (
            <tr key={rowKey}>{activeTab === 'Admin' ? (
              <>
                <td style={tdStyle}>{row.adminId}</td>
                <td style={tdStyle}>{row.language}</td>
                <td style={tdStyle}>{row.emailId}</td>
                <td style={tdStyle}>{row.role}</td>
                <td style={tdStyle}>{row.region}</td>
                <td style={tdStyle}>{row.branch}</td>
                <td style={tdStyle}>{row.contactNumber}</td>
              </>
            ) : (
              <>
                <td style={tdStyle}>{row.userId}</td>
                <td style={tdStyle}>{`${row.firstName} ${row.lastName}`}</td>
                <td style={tdStyle}>{row.language}</td>
                <td style={tdStyle}>{row.emailId}</td>
                <td style={tdStyle}>{row.userType}</td>
                <td style={tdStyle}>{row.privilege}</td>
                <td style={tdStyle}>{row.agentCode}</td>
              </>
            )}
              <td style={tdStyle}>
                <label style={{ display: 'inline-block', position: 'relative', width: 44, height: 24 }}>
                  <input
                    type="checkbox"
                    checked={!!isOn}
                    onChange={trackToggle}
                    style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                    aria-label={`Toggle ${row.adminId || row.userId}`}
                  />
                  <span
                    onClick={trackToggle}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: isOn ? '#00b4b4' : '#ccc',
                      borderRadius: 24,
                      transition: 'background-color 0.15s',
                      cursor: 'pointer',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: 3,
                      left: isOn ? 22 : 2,
                      width: 18,
                      height: 18,
                      background: '#fff',
                      borderRadius: '50%',
                      transition: 'left 0.15s',
                    }}
                  />
                </label>
              </td>
              <td style={{ ...tdStyle, textAlign: 'center' }}>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <button
                    onClick={() => handleEditClick(row)}
                    style={{
                      width: '32px',
                      height: '32px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      color: '#000',
                      padding: 0,
                      transition: 'transform 0.2s',
                    }}
                    title="Edit"
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDeleteClick(row)}
                    style={{
                      width: '32px',
                      height: '32px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      color: '#000',
                      padding: 0,
                      transition: 'transform 0.2s',
                    }}
                    title="Delete"
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
    );
  };
  // compute filtered + paged data
  const handleScroll = (direction) => {
    if (tableContainerRef.current) {
      const scrollAmount = 200; // Scroll by 200px
      if (direction === 'left') {
        tableContainerRef.current.scrollLeft -= scrollAmount;
      } else {
        tableContainerRef.current.scrollLeft += scrollAmount;
      }
    }
  };

  const { filtered, totalRows, totalPages, pageData, current } = useMemo(() => {
    const filters = appliedFilters || {};
    const matches = (row) => {
      if (activeTab === 'Admin') {
        if (filters.adminId && !row.adminId?.toLowerCase().includes(filters.adminId.toLowerCase())) return false;
        if (filters.language && !row.region?.toLowerCase().includes(filters.language.toLowerCase())) return false;
        if (filters.emailId && !row.employeeNumber?.toLowerCase().includes(filters.emailId.toLowerCase())) return false;
      } else { // Agent User
        if (filters.adminId && !row.userId?.toLowerCase().includes(filters.adminId.toLowerCase())) return false;
        if (filters.language && !row.privilege?.toLowerCase().includes(filters.language.toLowerCase())) return false;
        if (filters.emailId && !row.agentCode?.toLowerCase().includes(filters.emailId.toLowerCase())) return false;
      }
      return true;
    };

    const source = activeTab === 'Admin' ? adminData : agentUserData;
    const filtered = source.filter(matches);
    const totalRows = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
    const current = Math.min(currentPage, totalPages);
    const start = (current - 1) * pageSize;
    const pageData = filtered.slice(start, start + pageSize);
    return { filtered, totalRows, totalPages, pageData, current };
  }, [activeTab, adminData, agentUserData, appliedFilters, currentPage]);

  // when switching tab, reset page to 1
  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setAppliedFilters({});
    setInputAdminId('');
    setInputLanguage('');
    setInputEmail('');
  };

  const handleSearch = () => {
    setAppliedFilters({ adminId: inputAdminId, language: inputLanguage, emailId: inputEmail });
    setCurrentPage(1);
  };

  return (
    <div style={{ maxWidth: 900, margin: '24px auto', fontFamily: 'sans-serif' }}>
      <h2 >User Management</h2>
      <div style={{ color: 'rgb(0, 0, 0)' ,display: 'flex', gap: 8, marginBottom: 16, borderBottom: '2px solid #eee'}}>
        <button
          onClick={() => handleTabClick('Admin')}
          style={{
            padding: '8px 24px',
            background: '#ffffff',
            color: '#000',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            borderBottom: activeTab === 'Admin' ? '2px solid #ffcc00' : '2px solid transparent',
            fontWeight: activeTab === 'Admin' ? 'bold' : 'normal',
          }}
        >
          Admin
        </button>
        <button
          onClick={() => handleTabClick('Agent User')}
          style={{
            padding: '8px 24px',
            background: '#ffffff',
            color: activeTab === 'Agent User' ? '#1976d2' : '#333',
            border: 'none',
            borderRadius: 4,
            borderBottom: activeTab === 'Agent User' ? '2px solid #ffcc00' : '2px solid transparent',
            cursor: 'pointer',
            fontWeight: activeTab === 'Agent User' ? 'bold' : 'normal',
          }}
        >
         Agent User
        </button>
      </div>

      {/* search inputs */}
  <div style={{ display: 'flex', gap: 16, marginBottom: 20, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: '0 0 200px' }}>
          <label style={{ fontSize: '14px', color: '#666', marginBottom: 4 }}>{activeTab === 'Admin' ? 'Admin ID' : 'Agent Id'}</label>
          <input
            type="text"
            placeholder={activeTab === 'Admin' ? 'Enter Admin ID' : 'Enter Agent Id'}
            value={inputAdminId}
            onChange={(e) => setInputAdminId(e.target.value)}
            style={{ padding: '12px 4px', borderRadius: 4, border: '1px solid #ccc', width: '100%', fontSize: '14px' }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: '0 0 200px' }}>
          <label style={{ fontSize: '14px', color: '#666', marginBottom: 4 }}>{activeTab === 'Admin' ? 'Region' : 'Privilege'}</label>
          <input
            type="text"
            placeholder={activeTab === 'Admin' ? 'Enter Region' : 'Enter Privilege'}
            value={inputLanguage}
            onChange={(e) => setInputLanguage(e.target.value)}
            style={{ padding: '12px 4px', borderRadius: 4, border: '1px solid #ccc', width: '100%', fontSize: '14px' }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: '0 0 200px' }}>
          <label style={{ fontSize: '14px', color: '#666', marginBottom: 4 }}>{activeTab === 'Admin' ? 'Emp No' : 'Agent code'}</label>
          <input
            type="text"
            placeholder={activeTab === 'Admin' ? 'Enter Emp No' : 'Enter Agent code'}
            value={inputEmail}
            onChange={(e) => setInputEmail(e.target.value)}
            style={{ padding: '12px 4px', borderRadius: 4, border: '1px solid #ccc', width: '100%', fontSize: '14px' }}
          />
        </div>
        <button onClick={handleSearch} style={{ margin: '26px 1px 1px', padding: '8px 16px', borderRadius: 4, border: 'none', background: '#00b4b4', color: '#fff', cursor: 'pointer', alignSelf: 'center' }}>
          Search
        </button>
        <button
          onClick={() => setIsModalOpen(true)}
          style={{ margin: '22px 1px 1px auto', padding: '8px 12px', borderRadius: 4, border: '1px solid #20B2AA', background: '#ffffff', color: '#20B2AA', cursor: 'pointer', alignSelf: 'center' }}
        >
          {activeTab === 'Admin' ? '+Add Admin' : '+Add Agent User'}
        </button>
      </div>

      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}
        onClick={() => setIsModalOpen(false)}
        >
          <div style={{
            background: 'white',
            padding: '24px',
            borderRadius: '8px',
            width: '740px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, color: '#333' }}>{activeTab === 'Admin' ? 'Add Admin' : 'Add User'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', fontSize: '24px', cursor: 'pointer', padding: '0 8px' }}>&times;</button>
            </div>
            <form onSubmit={handleAddAdminSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 2px', gridAutoFlow: 'dense' }}>
                {/* Admin ID, First, Middle, Last Name */}
                <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px 2px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>{activeTab === 'Admin' ? 'Admin ID' : 'User ID'}<span style={{ color: 'red' }}>*</span></label>
                    <input type="text" name="adminId" value={newAdmin.adminId} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.adminId ? '1px solid red' : '1px solid #ccc' }} />
                    {errors.adminId && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.adminId}</p>}
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>First Name<span style={{ color: 'red' }}>*</span></label>
                    <input type="text" name="firstName" value={newAdmin.firstName} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.firstName ? '1px solid red' : '1px solid #ccc' }} />
                    {errors.firstName && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.firstName}</p>}
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Middle Name</label>
                    <input type="text" name="middleName" value={newAdmin.middleName} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Last Name<span style={{ color: 'red' }}>*</span></label>
                    <input type="text" name="lastName" value={newAdmin.lastName} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.lastName ? '1px solid red' : '1px solid #ccc' }} />
                    {errors.lastName && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.lastName}</p>}
                  </div>
                </div>
                {/* Employee No, Language, Email, Role */}
                <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px 2px' }}>
                  {activeTab === 'Admin' && (
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Employee Number<span style={{ color: 'red' }}>*</span></label>
                      <input type="text" name="employeeNumber" value={newAdmin.employeeNumber} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.employeeNumber ? '1px solid red' : '1px solid #ccc' }} />
                      {errors.employeeNumber && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.employeeNumber}</p>}
                    </div>
                  )}
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Language<span style={{ color: 'red' }}>*</span></label>
                    <select name="language" value={newAdmin.language} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.language ? '1px solid red' : '1px solid #ccc', background: 'white' }}>
                      <option value="">Select Language</option>
                      <option value="English">English</option>
                      <option value="Spanish">Spanish</option>
                      <option value="French">French</option>
                    </select>
                    {errors.language && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.language}</p>}
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Email ID<span style={{ color: 'red' }}>*</span></label>
                    <input type="email" name="emailId" value={newAdmin.emailId} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.emailId ? '1px solid red' : '1px solid #ccc' }} />
                    {errors.emailId && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.emailId}</p>}
                  </div>
                  {activeTab === 'Agent User' && (
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>User Type<span style={{ color: 'red' }}>*</span></label>
                      <select name="userType" value={newAdmin.userType} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.userType ? '1px solid red' : '1px solid #ccc', background: 'white' }}>
                        <option value="">Select User Type</option>
                        <option value="Agent">Agent</option>
                        <option value="Shipper">Shipper</option>
                      </select>
                      {errors.userType && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.userType}</p>}
                    </div>
                  )}
                  {activeTab === 'Agent User' && (
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Privilege</label>
                      <select name="privilege" value={newAdmin.privilege} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.privilege ? '1px solid red' : '1px solid #ccc', background: 'white' }}>
                        <option value="">Select Privilege</option>
                        <option value="Read Only">Read Only</option>
                        <option value="Read/Write">Read/Write</option>
                      </select>
                    </div>
                  )}
                  {activeTab === 'Admin' && (
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Role<span style={{ color: 'red' }}>*</span></label>
                      <select name="role" value={newAdmin.role} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.role ? '1px solid red' : '1px solid #ccc', background: 'white' }}>
                        <option value="">Select Role</option>
                        <option value="Super Admin">Super Admin</option>
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                      </select>
                      {errors.role && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.role}</p>}
                    </div>
                  )}
                </div>
                {/* Agent Code, Company Name, Address, Contact Number for Agent User */}
                {activeTab === 'Agent User' && (
                  <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px 2px', alignItems: 'flex-end' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Agent Code<span style={{ color: 'red' }}>*</span></label>
                      <input type="text" name="agentCode" value={newAdmin.agentCode} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Company Name</label>
                      <input type="text" name="companyName" value={newAdmin.companyName} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Address</label>
                      <input type="text" name="address" value={newAdmin.address} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Contact Number<span style={{ color: 'red' }}>*</span></label>
                      <input type="tel" name="contactNumber" value={newAdmin.contactNumber} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.contactNumber ? '1px solid red' : '1px solid #ccc' }} />
                      {errors.contactNumber && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.contactNumber}</p>}
                    </div>
                  </div>
                )}
                {/* Region, Branch, Contact Number, Active */}
                <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px 2px', alignItems: 'flex-end' }}>
                  {activeTab === 'Admin' && (
                    <>
                      <div>
                        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Region<span style={{ color: 'red' }}>*</span></label>
                        <select name="region" value={newAdmin.region} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.region ? '1px solid red' : '1px solid #ccc', background: 'white' }}>
                          <option value="">Select Region</option>
                          <option value="APAC">APAC</option>
                          <option value="EMEA">EMEA</option>
                          <option value="NA">North America</option>
                          <option value="LATAM">LATAM</option>
                        </select>
                        {errors.region && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.region}</p>}
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Branch<span style={{ color: 'red' }}>*</span></label>
                        <select name="branch" value={newAdmin.branch} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.branch ? '1px solid red' : '1px solid #ccc', background: 'white' }}>
                          <option value="">Select Branch</option>
                          <option value="Mumbai">Mumbai</option>
                          <option value="London">London</option>
                          <option value="New York">New York</option>
                          <option value="Sao Paulo">Sao Paulo</option>
                        </select>
                        {errors.branch && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.branch}</p>}
                      </div>
                    </>
                  )}
                  {activeTab === 'Admin' && (
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Contact Number<span style={{ color: 'red' }}>*</span></label>
                      <input type="tel" name="contactNumber" value={newAdmin.contactNumber} onChange={handleNewAdminChange} style={{ padding: '10px', borderRadius: '4px', border: errors.contactNumber ? '1px solid red' : '1px solid #ccc' }} />
                      {errors.contactNumber && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>{errors.contactNumber}</p>}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '10px' }}>
                    <input type="checkbox" id="active" name="active" checked={newAdmin.active} onChange={handleNewAdminChange} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
                    <label htmlFor="active" style={{ fontSize: '14px', color: '#666', cursor: 'pointer' }}>
                      Active
                    </label>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px', gap: '8px' }}>
                <button 
                  type="submit" 
                  style={{ 
                    padding: '8px 16px', 
                    borderRadius: '4px', 
                    border: 'none', 
                    background: '#00b4b4', 
                    color: '#fff', 
                    cursor: 'pointer' 
                  }}
                >
                  {activeTab === 'Admin' ? 'Add Admin' : 'Add Agent'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  style={{ 
                    padding: '8px 16px',
                    borderRadius: '4px',
                    border: '1px solid rgb(32, 178, 170)',
                    background: 'rgb(255, 255, 255)',
                    color: 'rgb(32, 178, 170)',
                    cursor: 'pointer' 
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditModalOpen && editingAdmin && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}
        onClick={() => setIsEditModalOpen(false)}
        >
          <div style={{
            background: 'white',
            padding: '24px',
            borderRadius: '8px',
            width: '740px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, color: '#333' }}>{activeTab === 'Admin' ? 'Edit Admin' : 'Edit'}</h3>
              <button onClick={() => setIsEditModalOpen(false)} style={{ background: 'transparent', border: 'none', fontSize: '24px', cursor: 'pointer', padding: '0 8px' }}>&times;</button>
            </div>
            <form onSubmit={handleEditAdminSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 2px', gridAutoFlow: 'dense' }}>
                {/* Admin ID, First, Middle, Last Name */}
                <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px 2px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>{activeTab === 'Admin' ? 'Admin ID' : 'User ID'}<span style={{ color: 'red' }}>*</span></label>
                    <input type="text" name="adminId" value={editingAdmin.adminId || editingAdmin.userId} onChange={(e) => setEditingAdmin({...editingAdmin, adminId: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} disabled />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>First Name<span style={{ color: 'red' }}>*</span></label>
                    <input type="text" name="firstName" value={editingAdmin.firstName || ''} onChange={(e) => setEditingAdmin({...editingAdmin, firstName: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Middle Name</label>
                    <input type="text" name="middleName" value={editingAdmin.middleName || ''} onChange={(e) => setEditingAdmin({...editingAdmin, middleName: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Last Name<span style={{ color: 'red' }}>*</span></label>
                    <input type="text" name="lastName" value={editingAdmin.lastName || ''} onChange={(e) => setEditingAdmin({...editingAdmin, lastName: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                </div>
                {/* Employee No, Language, Email, Role */}
                <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px 2px' }}>
                  {activeTab === 'Admin' && (
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Employee Number<span style={{ color: 'red' }}>*</span></label>
                      <input type="text" name="employeeNumber" value={editingAdmin.employeeNumber || ''} onChange={(e) => setEditingAdmin({...editingAdmin, employeeNumber: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                    </div>
                  )}
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Language<span style={{ color: 'red' }}>*</span></label>
                    <select name="language" value={editingAdmin.language} onChange={(e) => setEditingAdmin({...editingAdmin, language: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', background: 'white' }}>
                      <option value="">Select Language</option>
                      <option value="English">English</option>
                      <option value="Spanish">Spanish</option>
                      <option value="French">French</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Email ID<span style={{ color: 'red' }}>*</span></label>
                    <input type="email" name="emailId" value={editingAdmin.emailId} onChange={(e) => setEditingAdmin({...editingAdmin, emailId: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  </div>
                  {activeTab === 'Agent User' && (
                    <>
                      <div>
                        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>User Type<span style={{ color: 'red' }}>*</span></label>
                        <select name="userType" value={editingAdmin.userType} onChange={(e) => setEditingAdmin({...editingAdmin, userType: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', background: 'white' }}>
                          <option value="">Select User Type</option>
                          <option value="Agent">Agent</option>
                          <option value="Shipper">Shipper</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Privilege</label>
                        <select name="privilege" value={editingAdmin.privilege} onChange={(e) => setEditingAdmin({...editingAdmin, privilege: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', background: 'white' }}>
                          <option value="">Select Privilege</option>
                          <option value="Read Only">Read Only</option>
                          <option value="Read/Write">Read/Write</option>
                        </select>
                      </div>
                    </>
                  )}
                  {activeTab === 'Admin' && (
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Role<span style={{ color: 'red' }}>*</span></label>
                      <select name="role" value={editingAdmin.role} onChange={(e) => setEditingAdmin({...editingAdmin, role: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', background: 'white' }}>
                        <option value="">Select Role</option>
                        <option value="Super Admin">Super Admin</option>
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                      </select>
                    </div>
                  )}
                </div>
                {/* Agent Code, Company Name, Address, Contact Number for Agent User */}
                {activeTab === 'Agent User' && (
                  <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px 2px', alignItems: 'flex-end' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Agent Code<span style={{ color: 'red' }}>*</span></label>
                      <input type="text" name="agentCode" value={editingAdmin.agentCode || ''} onChange={(e) => setEditingAdmin({...editingAdmin, agentCode: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Company Name</label>
                      <input type="text" name="companyName" value={editingAdmin.companyName || ''} onChange={(e) => setEditingAdmin({...editingAdmin, companyName: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Address</label>
                      <input type="text" name="address" value={editingAdmin.address || ''} onChange={(e) => setEditingAdmin({...editingAdmin, address: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Contact Number<span style={{ color: 'red' }}>*</span></label>
                      <input type="tel" name="contactNumber" value={editingAdmin.contactNumber} onChange={(e) => setEditingAdmin({...editingAdmin, contactNumber: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                    </div>
                  </div>
                )}
                {/* Region, Branch, Contact Number, Active */}
                <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px 2px', alignItems: 'flex-end' }}>
                  {activeTab === 'Admin' && (
                    <>
                      <div>
                        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Region<span style={{ color: 'red' }}>*</span></label>
                        <select name="region" value={editingAdmin.region} onChange={(e) => setEditingAdmin({...editingAdmin, region: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', background: 'white' }}>
                          <option value="">Select Region</option>
                          <option value="APAC">APAC</option>
                          <option value="EMEA">EMEA</option>
                          <option value="NA">North America</option>
                          <option value="LATAM">LATAM</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Branch<span style={{ color: 'red' }}>*</span></label>
                        <select name="branch" value={editingAdmin.branch} onChange={(e) => setEditingAdmin({...editingAdmin, branch: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', background: 'white' }}>
                          <option value="">Select Branch</option>
                          <option value="Mumbai">Mumbai</option>
                          <option value="London">London</option>
                          <option value="New York">New York</option>
                          <option value="Sao Paulo">Sao Paulo</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#666' }}>Contact Number<span style={{ color: 'red' }}>*</span></label>
                        <input type="tel" name="contactNumber" value={editingAdmin.contactNumber} onChange={(e) => setEditingAdmin({...editingAdmin, contactNumber: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                      </div>
                    </>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '10px' }}>
                    <input type="checkbox" id="edit-active" name="active" checked={editingAdmin.active || false} onChange={(e) => setEditingAdmin({...editingAdmin, active: e.target.checked})} style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
                    <label htmlFor="edit-active" style={{ fontSize: '14px', color: '#666', cursor: 'pointer' }}>
                      Active
                    </label>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px', gap: '8px' }}>
                <button type="submit" style={{ padding: '8px 16px', borderRadius: '4px', border: 'none', background: '#00b4b4', color: '#fff', cursor: 'pointer' }}>
                  Update
                </button>
                <button type="button" onClick={() => setIsEditModalOpen(false)} style={{ 
                  padding: '8px 16px', 
                  borderRadius: '4px', 
                  border: '1px solid rgb(32, 178, 170)',
                  background: 'rgb(255, 255, 255)',
                  color: 'rgb(32, 178, 170)', 
                  cursor: 'pointer' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && deletingAdmin && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}
        onClick={() => setIsDeleteModalOpen(false)}
        >
          <div style={{
            background: 'white',
            padding: '24px',
            borderRadius: '8px',
            width: '400px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
            textAlign: 'center',
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: '0 0 16px', color: '#333' }}>Confirm Deletion</h3>
            <p>Do you want to delete {deletingAdmin.adminId || deletingAdmin.userId}?</p>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '24px', gap: '8px' }}>
              <button
                type="button"
                onClick={handleConfirmDelete}
                style={{
                  padding: '8px 16px',
                  borderRadius: '4px',
                  border: 'none',
                  background: '#00b4b4',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                style={{ 
                  padding: '8px 16px', 
                  borderRadius: '4px', 
                  border: '1px solid rgb(32, 178, 170)', 
                  background: 'rgb(255, 255, 255)', 
                  color: 'rgb(32, 178, 170)', 
                  cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* table + pagination */}
      <div>
        <div style={{ position: 'relative' }}>
          <div
            ref={tableContainerRef}
            style={{
              overflowX: 'auto',
              scrollbarWidth: 'none', /* For Firefox */
              msOverflowStyle: 'none' /* For Internet Explorer and Edge */
            }}
          >
            <style>{`
              div::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            {renderTable(pageData)}
          </div>
          <button
            onClick={() => handleScroll('left')}
            style={{
              position: 'absolute',
              top: '50%',
              left: '-20px',
              transform: 'translateY(-50%)',
              background: 'white',
              border: '1px solid rgb(32, 178, 170)',
              color: 'rgb(32, 178, 170)',
              borderRadius: '50%',
              width: '29px',
              height: '33px',
              cursor: 'pointer',
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px'
            }}
            aria-label="Scroll left"
          >
            &#x2039;
          </button>
          <button
            onClick={() => handleScroll('right')}
            style={{
              position: 'absolute',
              top: '50%',
              right: '-20px',
              transform: 'translateY(-50%)',
              background: 'white',
              border: '1px solid rgb(32, 178, 170)',
              color: 'rgb(32, 178, 170)',
              borderRadius: '50%',
              width: '29px',
              height: '33px',
              cursor: 'pointer',
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px'
            }}
            aria-label="Scroll right"
          >
            &#x203A;
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
          <div style={{ color: '#555' }}>
            Showing {totalRows === 0 ? 0 : (current - 1) * pageSize + 1} - {Math.min((current - 1) * pageSize + pageData.length, totalRows)} of {totalRows}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={current <= 1}
              style={{ padding: '6px 10px', borderRadius: 4, border: '1px solid #ccc', background: current <= 1 ? '#f5f5f5' : '#fff', cursor: current <= 1 ? 'default' : 'pointer' }}
            >
              Prev
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const pageNum = i + 1;
              // simple windowing: if many pages, show first, last and window around current
              if (totalPages > 9) {
                const left = Math.max(2, current - 2);
                const right = Math.min(totalPages - 1, current + 2);
                if (pageNum === 1 || pageNum === totalPages || (pageNum >= left && pageNum <= right)) {
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      style={{
                          padding: '6px 10px',
                          borderRadius: 4,
                          border: pageNum === current ? '1px solid #00b4b4' : '1px solid #ccc',
                          background: pageNum === current ? '#00b4b4' : '#fff',
                          color: pageNum === current ? '#fff' : '#000',
                          cursor: 'pointer',
                        }}
                    >
                      {pageNum}
                    </button>
                  );
                }
                if (pageNum === left - 1 || pageNum === right + 1) {
                  return <span key={pageNum}>...</span>;
                }
                return null;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 4,
                    border: pageNum === current ? '1px solid #00b4b4' : '1px solid #ccc',
                    background: pageNum === current ? '#00b4b4' : '#fff',
                    color: pageNum === current ? '#fff' : '#000',
                    cursor: 'pointer',
                  }}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={current >= totalPages}
              style={{ padding: '6px 10px', borderRadius: 4, border: '1px solid #ccc', background: current >= totalPages ? '#f5f5f5' : '#fff', cursor: current >= totalPages ? 'default' : 'pointer' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Role;
