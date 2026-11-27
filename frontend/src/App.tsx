
import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, Users, CalendarCheck, GraduationCap,
  BarChart3, BookOpen, Settings, Search, Bell, Plus,
  ArrowUpRight, ArrowDownRight, MoreHorizontal, Menu,
  X, Moon, Sun, ChevronDown, Download, Filter,
    UserRound, CheckCircle2, Activity
} from 'lucide-react';

import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

import './App.css';

const API_URL = 'http://127.0.0.1:5000/api/students';

type Student = {
  id: number;
  name: string;
  email: string;
  course: string;
  year: number;
  status: string;
};


const enrollmentData = [
  { month: 'Jan', students: 45, previous: 32 },
  { month: 'Feb', students: 62, previous: 40 },
  { month: 'Mar', students: 55, previous: 48 },
  { month: 'Apr', students: 85, previous: 58 },
  { month: 'May', students: 72, previous: 65 },
  { month: 'Jun', students: 110, previous: 75 },
  { month: 'Jul', students: 96, previous: 82 },
  { month: 'Aug', students: 125, previous: 91 },
  { month: 'Sep', students: 105, previous: 85 },
  { month: 'Oct', students: 145, previous: 100 },
  { month: 'Nov', students: 132, previous: 110 },
  { month: 'Dec', students: 165, previous: 120 },
];

const attendanceData = [
  { day: 'Mon', value: 86 },
  { day: 'Tue', value: 92 },
  { day: 'Wed', value: 78 },
  { day: 'Thu', value: 95 },
  { day: 'Fri', value: 88 },
  { day: 'Sat', value: 72 },
];

const attendanceSplit = [
  { name: 'Present', value: 78, color: '#7567f8' },
  { name: 'Absent', value: 12, color: '#f59e0b' },
  { name: 'Leave', value: 10, color: '#334155' },
];

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Students', icon: Users },
  { label: 'Attendance', icon: CalendarCheck },
  { label: 'Academics', icon: GraduationCap },
  { label: 'Faculty', icon: BookOpen },
  { label: 'Analytics', icon: BarChart3 },
];

function App() {
  const [activePage, setActivePage] = useState('Overview');
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [lightMode, setLightMode] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCourse, setNewCourse] = useState('Computer Science');

  const filteredStudents = useMemo(() => {
    return students.filter(student =>
      `${student.name} ${student.email} ${student.course}`
        .toLowerCase().includes(search.toLowerCase())
    );
  }, [students, search]);

  const addStudent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!newName.trim() || !newEmail.trim()) return;

    const emailExists = students.some(
      student => student.email.toLowerCase() === newEmail.trim().toLowerCase()
    );

    if (emailExists) {
      alert('This email is already registered.');
      return;
    }

    setStudents([
      ...students,
      {
        id: Date.now(),
        name: newName.trim(),
        email: newEmail.trim(),
        course: newCourse,
        year: '1st Year',
        status: 'Active',
      },
    ]);

    setNewName('');
    setNewEmail('');
    setNewCourse('Computer Science');
    setShowModal(false);
  };

  const deleteStudent = (id: number) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      setStudents(current => current.filter(student => student.id !== id));
    }
  };

  const stats = [
    {
      label: 'Total Students',
      value: (1250 + students.length - initialStudents.length).toLocaleString(),
      change: '+12.8%',
      positive: true,
      icon: Users,
      color: 'purple',
      description: 'vs last semester',
    },
    {
      label: 'Active Faculty',
      value: '84',
      change: '+4.2%',
      positive: true,
      icon: GraduationCap,
      color: 'blue',
      description: 'vs last semester',
    },
    {
      label: 'Attendance Rate',
      value: '92.4%',
      change: '+2.6%',
      positive: true,
      icon: CalendarCheck,
      color: 'green',
      description: 'vs last month',
    },
    {
      label: 'Average Performance',
      value: '86.8%',
      change: '-1.4%',
      positive: false,
      icon: Activity,
      color: 'orange',
      description: 'vs last semester',
    },
  ];

  const fetchStudents = async () => {
  try {
    setLoading(true);

    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error('Failed to fetch students');
    }

    const data = await response.json();

    setStudents(
      data.map((student: any) => ({
        ...student,
        status: 'Active'
      }))
    );

    setApiError('');
  } catch (error) {
    setApiError('Unable to connect to CampusIQ backend.');
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchStudents();
}, []);

  return (
    <div className={`app-shell ${lightMode ? 'light-mode' : ''}`}>
      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>
          <div>
            <h2>Campus<span>IQ</span></h2>
            <small>SMART CAMPUS PLATFORM</small>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav className="navigation">
          {navigation.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={`nav-item ${activePage === item.label ? 'active' : ''}`}
                onClick={() => {
                  setActivePage(item.label);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.label === 'Students' && (
                  <span className="nav-count">{students.length}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="nav-label management-label">PREFERENCES</div>

        <button
          className={`nav-item ${activePage === 'Reports' ? 'active' : ''}`}
          onClick={() => setActivePage('Reports')}
        >
          <Download size={19} />
          <span>Reports</span>
        </button>

        <button
          className={`nav-item ${activePage === 'Settings' ? 'active' : ''}`}
          onClick={() => setActivePage('Settings')}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Activity size={20} /></div>
            <strong>CampusIQ Pro</strong>
            <p>Your campus, smarter than ever.</p>
            <span>Premium experience</span>
          </div>

          <div className="profile">
            <div className="avatar">AD</div>
            <div className="profile-info">
              <strong>Admin User</strong>
              <small>Administrator</small>
            </div>
            <MoreHorizontal size={19} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
              <Menu size={22} />
            </button>
            <div>
              <div className="breadcrumb">Pages / <strong>{activePage}</strong></div>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="global-search">
              <Search size={17} />
              <input
                placeholder="Search students..."
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  if (e.target.value) setActivePage('Students');
                }}
              />
              <kbd>⌘ K</kbd>
            </div>

            <button className="icon-button" onClick={() => setLightMode(!lightMode)} title="Toggle theme">
              {lightMode ? <Moon size={19} /> : <Sun size={19} />}
            </button>

            <button className="icon-button notification-button" title="Notifications">
              <Bell size={19} />
              <span />
            </button>

            <div className="top-avatar">AD</div>
          </div>
        </header>

        {activePage === 'Overview' && (
          <div className="page-content">
            <section className="welcome-section">
              <div>
                <div className="eyebrow"><span className="live-dot" /> LIVE CAMPUS OVERVIEW</div>
                <h2>Welcome back, Admin <span>👋</span></h2>
                <p>Here's what's happening across your campus today.</p>
              </div>
              <button className="primary-button" onClick={() => setShowModal(true)}>
                <Plus size={18} /> Add Student
              </button>
            </section>

            <section className="stats-grid">
              {stats.map((stat) => {
                const Icon = stat.icon;
                const ChangeIcon = stat.positive ? ArrowUpRight : ArrowDownRight;

                return (
                  <div className="stat-card" key={stat.label}>
                    <div className="stat-top">
                      <div className={`stat-icon ${stat.color}`}>
                        <Icon size={21} />
                      </div>
                      <button className="more-button"><MoreHorizontal size={20} /></button>
                    </div>
                    <p>{stat.label}</p>
                    <div className="stat-value">{stat.value}</div>
                    <div className="stat-footer">
                      <span className={stat.positive ? 'positive' : 'negative'}>
                        <ChangeIcon size={14} /> {stat.change}
                      </span>
                      <span>{stat.description}</span>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="charts-grid">
              <div className="panel enrollment-panel">
                <div className="panel-header">
                  <div>
                    <h3>Student Enrollment</h3>
                    <p>Enrollment growth throughout the year</p>
                  </div>
                  <button className="select-button">This Year <ChevronDown size={15} /></button>
                </div>
                <div className="chart-legend">
                  <span><i className="legend-dot purple-dot" /> Current year</span>
                  <span><i className="legend-dot gray-dot" /> Previous year</span>
                </div>
                <div className="area-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={enrollmentData}>
                      <defs>
                        <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8074ff" stopOpacity={0.34} />
                          <stop offset="95%" stopColor="#8074ff" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#293449" strokeDasharray="4 5" vertical={false} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8995a9', fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8995a9', fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: '#151e30', border: '1px solid #303b50', borderRadius: 10, color: '#fff' }} />
                      <Area type="monotone" dataKey="previous" stroke="#718096" strokeWidth={2} fill="transparent" strokeDasharray="5 5" />
                      <Area type="monotone" dataKey="students" stroke="#8074ff" strokeWidth={3} fill="url(#currentGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel attendance-panel">
                <div className="panel-header">
                  <div>
                    <h3>Attendance Overview</h3>
                    <p>Today's attendance breakdown</p>
                  </div>
                  <button className="more-button"><MoreHorizontal size={20} /></button>
                </div>
                <div className="donut-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={attendanceSplit} dataKey="value" nameKey="name" innerRadius={69} outerRadius={91} paddingAngle={5} stroke="none">
                        {attendanceSplit.map(item => (
                          <Cell key={item.name} fill={item.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#151e30', border: '1px solid #303b50', borderRadius: 10 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="donut-center">
                    <strong>78%</strong>
                    <span>Present</span>
                  </div>
                </div>
                <div className="attendance-legend">
                  {attendanceSplit.map(item => (
                    <div key={item.name}>
                      <span><i style={{ background: item.color }} />{item.name}</span>
                      <strong>{item.value}%</strong>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel weekly-panel">
                <div className="panel-header">
                  <div>
                    <h3>Weekly Attendance</h3>
                    <p>Daily attendance performance</p>
                  </div>
                  <span className="small-badge">This Week</span>
                </div>
                <div className="bar-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attendanceData}>
                      <CartesianGrid stroke="#293449" strokeDasharray="4 5" vertical={false} />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8995a9', fontSize: 11 }} />
                      <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#8995a9', fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: '#151e30', border: '1px solid #303b50', borderRadius: 10 }} />
                      <Bar dataKey="value" name="Attendance" fill="#7567f8" radius={[6, 6, 0, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel activity-panel">
                <div className="panel-header">
                  <div>
                    <h3>Recent Activity</h3>
                    <p>Latest campus updates</p>
                  </div>
                  <button className="text-button" onClick={() => setActivePage('Students')}>View all</button>
                </div>
                <div className="activity-list">
                  <div className="activity-item">
                    <div className="activity-icon purple"><UserRound size={17} /></div>
                    <div><strong>New student registered</strong><span>Rahul joined Computer Science</span></div>
                    <small>10m</small>
                  </div>
                  <div className="activity-item">
                    <div className="activity-icon green"><CheckCircle2 size={17} /></div>
                    <div><strong>Attendance completed</strong><span>Morning attendance submitted</span></div>
                    <small>35m</small>
                  </div>
                  <div className="activity-item">
                    <div className="activity-icon orange"><GraduationCap size={17} /></div>
                    <div><strong>Academic update</strong><span>Semester results published</span></div>
                    <small>2h</small>
                  </div>
                </div>
              </div>
            </section>

            <StudentTable
              students={filteredStudents.slice(0, 5)}
              onDelete={deleteStudent}
              onAdd={() => setShowModal(true)}
              title="Recent Students"
            />
          </div>
        )}

        {activePage === 'Students' && (
          <div className="page-content">
            <section className="welcome-section">
              <div>
                <div className="eyebrow">CAMPUS DIRECTORY</div>
                <h2>Student Management</h2>
                <p>Manage student profiles and academic records.</p>
              </div>
              <button className="primary-button" onClick={() => setShowModal(true)}>
                <Plus size={18} /> Add Student
              </button>
            </section>

            <div className="student-summary">
              <div className="summary-card"><Users size={20}/><div><strong>{students.length}</strong><span>Total records in this demo</span></div></div>
              <div className="summary-card"><CheckCircle2 size={20}/><div><strong>{students.filter(s => s.status === 'Active').length}</strong><span>Active records</span></div></div>
            </div>

            <StudentTable
              students={filteredStudents}
              onDelete={deleteStudent}
              onAdd={() => setShowModal(true)}
              title="All Students"
            />
          </div>
        )}

        {activePage !== 'Overview' && activePage !== 'Students' && (
          <div className="page-content">
            <section className="welcome-section">
              <div>
                <div className="eyebrow">CAMPUSIQ MANAGEMENT</div>
                <h2>{activePage}</h2>
                <p>Welcome to the {activePage.toLowerCase()} workspace.</p>
              </div>
            </section>
            <div className="panel placeholder-panel">
              <div className="placeholder-icon"><BookOpen size={34}/></div>
              <h3>{activePage} module</h3>
              <p>This workspace is ready for the next development phase.</p>
              <button className="primary-button" onClick={() => setActivePage('Overview')}>Back to Overview</button>
            </div>
          </div>
        )}

        <footer className="footer">
          <span>© 2026 CampusIQ. Built for smarter education.</span>
          <span><i className="live-dot"/> All systems operational</span>
        </footer>
      </main>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="student-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div><h3>Add New Student</h3><p>Enter student information below.</p></div>
              <button className="icon-button" onClick={() => setShowModal(false)}><X size={19}/></button>
            </div>
            <form onSubmit={addStudent}>
              <label>Full Name</label>
              <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Enter student name" required minLength={2}/>
              <label>Email Address</label>
              <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="student@example.com" required/>
              <label>Course</label>
              <select value={newCourse} onChange={e => setNewCourse(e.target.value)}>
                <option>Computer Science</option>
                <option>Information Technology</option>
                <option>Electronics</option>
                <option>Mechanical</option>
                <option>Civil Engineering</option>
              </select>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="primary-button"><Plus size={16}/> Add Student</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

type StudentTableProps = {
  students: Student[];
  onDelete: (id: number) => void;
  onAdd: () => void;
  title: string;
};

function StudentTable({ students, onDelete, onAdd, title }: StudentTableProps) {
  return (
    <section className="panel table-panel">
      <div className="panel-header">
        <div><h3>{title}</h3><p>Student directory and profile information</p></div>
        <div className="table-actions">
          <button className="select-button"><Filter size={15}/> Filter</button>
          <button className="select-button" onClick={onAdd}><Plus size={15}/> Add New</button>
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>STUDENT</th>
              <th>COURSE</th>
              <th>YEAR</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => (
              <tr key={student.id}>
                <td>
                  <div className="student-cell">
                    <div className="student-avatar">{student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                    <div><strong>{student.name}</strong><span>{student.email}</span></div>
                  </div>
                </td>
                <td>{student.course}</td>
                <td>{student.year}</td>
                <td><span className={`status ${student.status.toLowerCase()}`}>{student.status}</span></td>
                <td><button className="delete-button" onClick={() => onDelete(student.id)} title="Delete student"><X size={16}/></button></td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr><td colSpan={5} className="empty-state">No students found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default App;
