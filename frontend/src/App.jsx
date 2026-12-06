import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, NavLink, useNavigate, Navigate, Outlet } from 'react-router-dom';
import { ArrowRight, Menu, X, Sun, Moon, GraduationCap, BookOpen, Heart, Users, Sparkles, Mail, MapPin, Instagram, Linkedin, ShieldCheck, LayoutDashboard, LogOut, ClipboardList, Bell, BookMarked, UserRound, CheckCircle2, Clock3, Send, ChevronRight } from 'lucide-react';
import { api, post, setSession, clearSession, getUser, getToken, patch, put, API_URL } from './api';

const ORG = 'Voice for Her Education';
const founderUrl = 'https://www.linkedin.com/in/benazir-sultani-b155b32a3/';
const companyUrl = 'https://www.linkedin.com/company/voice-for-her-education/';

function ThemeToggle() {
   const [dark, setDark] = useState(() => localStorage.getItem('vhe-theme') === 'dark');
   useEffect(() => {
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      localStorage.setItem('vhe-theme', dark ? 'dark' : 'light');
   }, [dark]);
   return <button className="theme-toggle" onClick={() => setDark(value => !value)}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}>
      {dark ? <Sun size={18}/> : <Moon size={18}/>}<span>{dark ? 'Light' : 'Dark'}</span>
   </button>;
}

function SiteHeader() {
   const [open, setOpen] = useState(false);
     const links = [['Home','/'],['About','/about'],['Founder & Staff','/team'],['Programs & Courses','/programs'],['Contact','/contact']];
   return <header className="site-header"><div className="container nav-wrap">
      <Link to="/" className="brand" onClick={()=>setOpen(false)}><span className="brand-mark"><GraduationCap size={25}/></span><span><b>Voice for Her</b><small>EDUCATION</small></span></Link>
      <div className="nav-controls"><ThemeToggle/><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle navigation">{open?<X/>:<Menu/>}</button></div>
      <nav className={open?'nav-links open':'nav-links'}>{links.map(([label,path])=><NavLink key={path} to={path} end={path==='/'} onClick={()=>setOpen(false)}>{label}</NavLink>)}
         <Link className="nav-apply" to="/apply" onClick={()=>setOpen(false)}>Apply now <ArrowRight size={15}/></Link>
         <div className="nav-portals"><Link to="/student-login">Student portal</Link><Link to="/admin-login">Admin</Link></div>
      </nav>
   </div></header>;
}

function Footer() {
   return <footer className="footer"><div className="container footer-grid">
      <div><Link to="/" className="brand footer-brand"><span className="brand-mark"><GraduationCap/></span><span><b>Voice for Her</b><small>EDUCATION</small></span></Link><p>Learn • Grow • Connect • Empower</p><p className="muted">Expanding access to education opportunities for Afghan girls.</p></div>
      <div><h4>Explore</h4><Link to="/about">About us</Link><Link to="/team">Our team</Link><Link to="/programs">Programs</Link><Link to="/contact">Contact</Link></div>
      <div><h4>Get involved</h4><Link to="/apply">Apply for a program</Link><a href={companyUrl} target="_blank" rel="noreferrer">Follow on LinkedIn</a><a href="mailto:voiceforhereducation@gmail.com">Email our team</a></div>
      <div><h4>Our purpose</h4><p className="muted">Quality education, equal opportunity, and a supportive learning community.</p><div className="socials"><a href={companyUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin/></a><a href="mailto:voiceforhereducation@gmail.com" aria-label="Email"><Mail/></a></div></div>
   </div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Voice for Her Education</span><span>Learn • Grow • Connect • Empower</span></div></footer>;
}

function Layout() { return <><SiteHeader/><main><Outlet/></main><Footer/></>; }
function PageIntro({eyebrow,title,description}) { return <section className="page-intro"><div className="container"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div></section>; }
function SectionTitle({eyebrow,title,description,center=false}) { return <div className={center?'section-title center':'section-title'}><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{description&&<p>{description}</p>}</div>; }
function Alert({message,type='success'}) { return message?<div className={`alert ${type}`}>{message}</div>:null; }
function useLoad(path, fallback = []) {
  const [data, setData] = useState(fallback);

  useEffect(() => {
    let active = true;

    api(path)
      .then((result) => {
        let list = [];

        if (Array.isArray(result)) {
          list = result;
        } else if (Array.isArray(result?.data)) {
          list = result.data;
        } else if (Array.isArray(result?.courses)) {
          list = result.courses;
        } else if (Array.isArray(result?.announcements)) {
          list = result.announcements;
        } else if (Array.isArray(result?.team)) {
          list = result.team;
        }

        if (active) {
          setData(list);
        }
      })
      .catch((error) => {
        console.error(`Error loading ${path}:`, error);

        if (active) {
          setData(fallback);
        }
      });

    return () => {
      active = false;
    };
  }, [path]);

  return data;
}

function Home() {
   const courses=useLoad('/public/courses');
   const announcements=useLoad('/public/announcements');
   return <>
      <section className="hero"><div className="hero-orb orb-one"/><div className="hero-orb orb-two"/><div className="container hero-grid">
         <div className="hero-copy"><span className="eyebrow light"><span className="eyebrow-dot"/> A community for learning and possibility</span>
            <h1>Her voice.<br/><em>Her future.</em><br/>Her education.</h1>
            <p>Connecting Afghan girls and young women with learning resources, scholarships, skills, mentorship, and opportunities to shape their own futures.</p>
            <div className="hero-actions"><Link className="btn btn-light" to="/programs">Explore opportunities <ArrowRight size={17}/></Link><Link className="btn btn-outline-light" to="/about">Discover our mission</Link></div>
            <div className="hero-note"><span><Heart size={16}/> Built around community</span><span><Sparkles size={16}/> Led by young people</span></div>
         </div>
         <div className="hero-visual"><div className="hero-photo"><img src="/images/study-woman.jpg" alt="Young woman looking confidently toward the future"/></div><div className="floating-note"><span className="note-icon"><BookOpen/></span><div><b>Learning opens doors</b><small>Knowledge • Confidence • Opportunity</small></div></div><div className="hero-stamp">LEARN<br/>GROW<br/>LEAD</div></div>
      </div><div className="hero-bottom container"><span>QUALITY EDUCATION</span><span>GENDER EQUALITY</span><span>COMMUNITY & CONNECTION</span></div></section>
      <section className="impact-strip"><div className="container impact-grid"><div><span className="impact-icon"><BookOpen/></span><b>Education access</b><small>Discover learning pathways</small></div><div><span className="impact-icon"><Sparkles/></span><b>Skills & confidence</b><small>Prepare for future opportunities</small></div><div><span className="impact-icon"><Users/></span><b>Supportive community</b><small>Learn and grow together</small></div><div><span className="impact-icon"><Heart/></span><b>Volunteer spirit</b><small>Make knowledge more accessible</small></div></div></section>
      <section className="section container split-section"><div className="editorial-image"><img src="/images/study-table.jpg" alt="Students learning together"/><div className="image-caption">Every opportunity begins with access.</div></div><div><span className="eyebrow">Who we are</span><h2>Opportunity should never be out of reach.</h2><p className="lead">Voice for Her Education is a youth-led, nonprofit initiative dedicated to connecting Afghan girls and young women with education opportunities, scholarships, and valuable resources.</p><p>Through community engagement, opportunity sharing, and volunteer collaboration, we aim to help learners continue their education, discover their strengths, and prepare for future careers.</p><Link className="text-link" to="/about">Learn about our mission <ArrowRight size={17}/></Link></div></section>
      <section className="section soft-bg"><div className="container"><SectionTitle eyebrow="Learn and grow" title="Explore our learning opportunities" description="Programs and guidance designed to help learners build knowledge, confidence, and direction."/><div className="card-grid three">{courses.slice(0,3).map((c,i)=><article className="program-card" key={c.id}><div className={`program-icon icon-${i}`}><BookOpen/></div><span className="card-kicker">{c.category}</span><h3>{c.title}</h3><p>{c.description}</p><Link to="/programs" className="text-link">Explore program <ArrowRight size={16}/></Link></article>)}</div><div className="center action-row"><Link className="btn btn-primary" to="/programs">View all opportunities <ArrowRight size={17}/></Link></div></div></section>
      <section className="section container values-section"><SectionTitle eyebrow="What guides us" title="A community built on shared values" description="The way we learn together matters as much as what we learn." center/><div className="values-grid"><div><span>01</span><h3>Empathy</h3><p>Listening with understanding and supporting one another without judgment.</p></div><div><span>02</span><h3>Inclusion</h3><p>Welcoming different backgrounds, experiences, and perspectives.</p></div><div><span>03</span><h3>Humility</h3><p>Staying open to learning, feedback, and continuous growth.</p></div></div></section>
      {announcements.length>0&&<section className="section soft-bg"><div className="container"><SectionTitle eyebrow="Latest updates" title="News from our community"/><div className="news-list">{announcements.slice(0,3).map(a=><article key={a.id}><span><Bell size={17}/></span><div><h3>{a.title}</h3><p>{a.body}</p></div></article>)}</div></div></section>}
      <section className="cta-band"><div className="container cta-content"><div><span className="eyebrow light">Your next step starts here</span><h2>Make room for what you can become.</h2><p>Explore a learning opportunity, connect with our community, or share a resource that could help someone move forward.</p></div><Link className="btn btn-light" to="/apply">Apply for a program <ArrowRight/></Link></div></section>
   </>;
}

function About() {
   return <><PageIntro eyebrow="About the initiative" title="Education. Opportunity. A future shaped by her." description="Learn about the purpose, vision, and values behind Voice for Her Education."/>
      <section className="section container split-section"><div><span className="eyebrow">Our story</span><h2>Small actions can create meaningful change.</h2><p className="lead">Voice for Her Education is a youth-led initiative focused on connecting Afghan girls and young women with education opportunities, scholarships, and resources.</p><p>We believe that access to information and opportunity can open pathways to education, personal growth, and future careers. Through community engagement, opportunity sharing, and volunteer collaboration, we work to make useful information easier to discover.</p><p>Developed through the Millennium Fellowship 2026, the initiative brings together young people who care about education, empowerment, and meaningful community impact.</p></div><div className="editorial-image"><img src="/images/lecture-hall.jpg" alt="Learners in a classroom"/><div className="image-caption">Learn together. Move forward together.</div></div></section>
      <section className="section soft-bg"><div className="container mission-grid"><article><span className="round-icon"><Compass/></span><span className="eyebrow">Our vision</span><h2>A future where every girl can learn, grow, and shape her own future.</h2></article><article><span className="round-icon"><Target/></span><span className="eyebrow">Our mission</span><h2>Connect learners with resources, skills, mentorship, and pathways to opportunity.</h2></article></div></section>
      <section className="section container"><SectionTitle eyebrow="Our commitments" title="The values behind our work" center/><div className="values-grid"><div><span>01</span><h3>Empathy</h3><p>Recognizing challenges, listening carefully, and offering support without judgment.</p></div><div><span>02</span><h3>Inclusion</h3><p>Creating a respectful space where different experiences and perspectives are valued.</p></div><div><span>03</span><h3>Humility</h3><p>Accepting feedback, learning from mistakes, and growing together.</p></div></div></section>
      <section className="section soft-bg"><div className="container sdg-row"><div><span className="eyebrow">Our global alignment</span><h2>Connected to the Sustainable Development Goals</h2><p>Our initiative aligns with the United Nations Sustainable Development Goals, particularly quality education and gender equality.</p></div><div className="sdg-cards"><div className="sdg-card sdg4"><b>04</b><strong>Quality<br/>Education</strong></div><div className="sdg-card sdg5"><b>05</b><strong>Gender<br/>Equality</strong></div></div></div></section>
   </>;
}
function Compass(){return <Sparkles/>} function Target(){return <CheckCircle2/>}

function Team() {
   const team=useLoad('/public/team');
   const fallback=[
      {id:1,name:'Benazir Sultani',role_title:'Founder',biography:'Her early experience teaching younger students and girls inspired her commitment to educational access. Her interests include education, technology, AI, career awareness, and leadership.',profile_url:founderUrl},
      {id:2,name:'Hasina Popal',role_title:'Team Member',biography:'Experience in educational activities, youth leadership, volunteering, and community development.'},
      {id:3,name:'Ayesha Gul Habibi',role_title:'English Instructor',biography:'Computer Science student with more than two years of English teaching experience in online and in-person settings.'},
      {id:4,name:'Arian Poya',role_title:'Team Member',biography:'Undergraduate student at AUW with skills in graphic design, management, English communication, and digital technologies.'},
      {id:5,name:'Ali Hussaini',role_title:'Guest Contributor',biography:'Background in hospitality management, tourism, electrical engineering technology, and automation.'}
   ];
   const members=team.length?team:fallback;
   return <><PageIntro eyebrow="People behind the purpose" title="Meet the people who make learning possible." description="A growing community of young leaders, educators, volunteers, and contributors working toward more accessible education."/>
      <section className="section container founder-feature"><div className="founder-portrait"><div className="portrait-placeholder"><UserRound size={80}/><span>Founder profile</span></div></div><div className="founder-copy"><span className="eyebrow">Founder</span><h2>Benazir Sultani</h2><p className="lead">A belief in education can become a community of opportunity.</p><p>Benazir's journey began in high school, teaching younger students and girls. Her experiences in teaching, volunteering, remote volunteer work, and university leadership strengthened her commitment to helping people facing barriers to education.</p><p>Her interests include technology, artificial intelligence, career awareness, and using innovation to make knowledge more accessible. She founded Voice for Her Education through the Millennium Fellowship 2026, with a vision of connecting Afghan girls with learning resources, practical and digital skills, mentorship, and career opportunities.</p><a className="text-link" href={founderUrl} target="_blank" rel="noreferrer">View founder's LinkedIn profile <Linkedin size={16}/></a></div></section>
      <section className="section soft-bg"><div className="container"><SectionTitle eyebrow="Our community" title="Meet our team" description="People contributing their skills, time, and perspectives to a shared purpose."/><div className="card-grid three">{members.filter(m=>m.name!=='Benazir Sultani').map((m,i)=><article className="team-card" key={m.id}><div className="avatar-placeholder"><UserRound size={42}/></div><span className="card-kicker">{m.role_title}</span><h3>{m.name}</h3><p>{m.biography}</p>{m.profile_url&&<a className="text-link" href={m.profile_url} target="_blank" rel="noreferrer">LinkedIn profile <ArrowRight size={15}/></a>}</article>)}</div><p className="small-note">Team biographies are summarized from publicly shared organization updates. Please confirm current titles and obtain each person's approval before publishing their profile.</p></div></section>
   </>;
}

function Programs() {
   const courses=useLoad('/public/courses');
   const fallback=[
      {id:1,title:'English Language Program',category:'Language & Communication',description:'Develop speaking, communication, reading, comprehension, listening, and basic writing skills through regular practice. Some basic English knowledge is recommended.',level:'Basic knowledge recommended',duration:'Cohort dates to be announced',delivery_mode:'Online'},
      {id:2,title:'Scholarship & University Admission Guidance',category:'Higher Education',description:'Explore scholarship opportunities, university admission requirements, and practical application preparation.',level:'Open to interested learners',duration:'Workshop-based',delivery_mode:'Online'},
      {id:3,title:'Career Awareness & Digital Skills',category:'Career Development',description:'Discover emerging career paths, digital skills, technology, and ways to prepare for future opportunities.',level:'Open to interested learners',duration:'To be announced',delivery_mode:'Online'}
   ];
   const items=courses.length?courses:fallback;
   return <><PageIntro eyebrow="Learn with purpose" title="Explore programs and pathways." description="Learning opportunities, practical guidance, and resources that can help you take your next step."/>
      <section className="section container"><div className="program-highlight"><div><span className="eyebrow light">Featured learning opportunity</span><h2>English Language Program</h2><p>Build confidence in speaking, reading, listening, and basic writing through regular practice in a supportive online learning environment.</p><div className="tag-row"><span><BookOpen size={15}/> Language skills</span><span><Clock3 size={15}/> Cohort schedule announced separately</span></div><Link to="/apply" className="btn btn-light">Apply for this program <ArrowRight/></Link></div><div className="highlight-art"><div className="book-stack"><BookOpen size={90}/><span>LEARN<br/>EVERY DAY</span></div></div></div>
         <div className="programs-heading"><div><span className="eyebrow">Explore opportunities</span><h2>Programs & learning areas</h2></div><p>Program availability, eligibility, and dates may change. Please check the latest announcements before applying.</p></div>
         <div className="card-grid three">{items.map((c,i)=><article className="program-card" key={c.id}><div className={`program-icon icon-${i%3}`}>{i===0?<BookOpen/>:i===1?<GraduationCap/>:<Sparkles/>}</div><span className="card-kicker">{c.category}</span><h3>{c.title}</h3><p>{c.description}</p><div className="program-meta"><span>{c.level||'Open to interested learners'}</span><span>{c.delivery_mode||'Online'}</span></div><Link className="text-link" to="/apply">Submit an application <ArrowRight size={16}/></Link></article>)}</div>
      </section>
      <section className="section soft-bg"><div className="container guidance-grid"><div><span className="eyebrow">Guidance & resources</span><h2>Sometimes the right information opens a new door.</h2><p>We also share educational opportunities, scholarship information, university admission guidance, workshops, and resources from guest contributors.</p></div><div className="guidance-list"><div><span>01</span><b>Scholarship discovery</b><small>Find and understand opportunities.</small></div><div><span>02</span><b>University applications</b><small>Learn about requirements and preparation.</small></div><div><span>03</span><b>Career awareness</b><small>Explore skills and future pathways.</small></div></div></div></section>
   </>;
}

function Contact() {
   const [form,setForm]=useState({name:'',email:'',subject:'',message:''}); const [message,setMessage]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
   const change=e=>setForm({...form,[e.target.name]:e.target.value});
   async function submit(e){e.preventDefault();setBusy(true);setError('');setMessage('');try{const r=await post('/public/contact',form);setMessage(r.message);setForm({name:'',email:'',subject:'',message:''});}catch(err){setError(err.message)}finally{setBusy(false)}}
   return <><PageIntro eyebrow="Get in touch" title="Let's connect and create opportunities." description="Have a question, a resource to share, or an idea for collaboration? We'd be glad to hear from you."/>
      <section className="section container contact-grid"><div><span className="eyebrow">Contact information</span><h2>Start a conversation.</h2><p className="lead">Reach out to learn more about our programs, volunteer opportunities, or ways to support our mission.</p><div className="contact-detail"><span><Mail/></span><div><b>Email</b><a href="mailto:voiceforhereducation@gmail.com">voiceforhereducation@gmail.com</a></div></div><div className="contact-detail"><span><Linkedin/></span><div><b>LinkedIn</b><a href={companyUrl} target="_blank" rel="noreferrer">Voice for Her Education</a></div></div><div className="contact-detail"><span><MapPin/></span><div><b>Community</b><small>Online initiative supporting Afghan girls and young women</small></div></div></div>
         <form className="form-card" onSubmit={submit}><h3>Send us a message</h3><p>Complete the form and our team can review your message.</p><Alert message={message}/><Alert message={error} type="error"/><div className="field"><label>Your name</label><input name="name" value={form.name} onChange={change} required/></div><div className="field"><label>Email address</label><input name="email" type="email" value={form.email} onChange={change} required/></div><div className="field"><label>Subject</label><input name="subject" value={form.subject} onChange={change}/></div><div className="field"><label>Message</label><textarea name="message" rows="5" value={form.message} onChange={change} required/></div><button className="btn btn-primary full" disabled={busy}>{busy?'Sending...':'Send message'} <Send size={16}/></button></form>
      </section></>;
}

function Apply() {
   const courses=useLoad('/public/courses');
   const [form,setForm]=useState({fullName:'',email:'',phone:'',dateOfBirth:'',department:'',location:'',ageRange:'',courseId:'',englishLevel:'',learningGoals:'',availability:''});
   const [documents,setDocuments]=useState([]); const [message,setMessage]=useState('');const [error,setError]=useState('');const [reference,setReference]=useState('');const [busy,setBusy]=useState(false);
   const change=e=>setForm({...form,[e.target.name]:e.target.value});
   async function submit(e){e.preventDefault();setBusy(true);setError('');setMessage('');try{const data=new FormData();Object.entries(form).forEach(([k,v])=>data.append(k,v));documents.forEach(f=>data.append('documents',f));const r=await api('/public/applications',{method:'POST',body:data});setMessage(r.message);setReference(r.referenceCode);setForm({fullName:'',email:'',phone:'',dateOfBirth:'',department:'',location:'',ageRange:'',courseId:'',englishLevel:'',learningGoals:'',availability:''});setDocuments([]);e.target.reset();}catch(err){setError(err.message)}finally{setBusy(false)}}
   return <><PageIntro eyebrow="Take your next step" title="Register for a learning opportunity." description="Submit your registration for review. Student Portal access is provided only after an administrator approves your application and creates your account."/>
      <section className="section container apply-layout"><div className="apply-aside"><span className="eyebrow">Registration & approval</span><h2>Your learning journey starts with a review.</h2><p>Submitting this form does not create a Student Portal account. Our administrator reviews your details and documents first. If approved, a separate student account is created and login credentials are sent to your email.</p><ul className="check-list"><li><CheckCircle2/> Provide accurate personal and contact details.</li><li><CheckCircle2/> Select your department and program.</li><li><CheckCircle2/> Upload supporting educational documents.</li><li><Clock3/> Wait for administrator approval before logging in.</li></ul><div className="privacy-note"><ShieldCheck/><span><b>Your information</b><small>Documents are stored privately and are accessible only to authorized administrators. PDF, JPG, and PNG files up to 10 MB each.</small></span></div></div>
         <form className="form-card" onSubmit={submit}><h3>Student registration form</h3><p>Fields marked with * are required.</p><Alert message={message}/><Alert message={error} type="error"/>{reference&&<div className="reference-box">Registration reference: <b>{reference}</b>. Save this reference. Your current status is Pending Approval.</div>}
            <div className="form-two"><div className="field"><label>Student full name *</label><input name="fullName" value={form.fullName} onChange={change} required/></div><div className="field"><label>Email address *</label><input type="email" name="email" value={form.email} onChange={change} required/></div><div className="field"><label>Phone number</label><input name="phone" value={form.phone} onChange={change}/></div><div className="field"><label>Date of birth *</label><input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={change} required/></div><div className="field"><label>Department *</label><select name="department" value={form.department} onChange={change} required><option value="">Select department</option><option>Computer Science</option><option>English Language</option><option>Education</option><option>Business Administration</option><option>Health Sciences</option><option>Other</option></select></div><div className="field"><label>Location</label><input name="location" value={form.location} onChange={change} placeholder="City / country"/></div><div className="field"><label>Program of interest</label><select name="courseId" value={form.courseId} onChange={change}><option value="">Choose a program</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></div><div className="field"><label>Current English level</label><select name="englishLevel" value={form.englishLevel} onChange={change}><option value="">Select if relevant</option><option>Beginner</option><option>Elementary</option><option>Pre-intermediate</option><option>Intermediate</option><option>Upper-intermediate</option><option>Advanced</option><option>Not applicable</option></select></div></div>
            <div className="field"><label>Educational documents</label><input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple onChange={e=>setDocuments(Array.from(e.target.files||[]))}/><small>Upload transcripts, certificates, or other required documents (up to 5 files).</small></div>
            <div className="field"><label>What would you like to learn or achieve? *</label><textarea name="learningGoals" rows="4" value={form.learningGoals} onChange={change} required placeholder="Share your interests, goals, and motivation."/></div><div className="field"><label>Availability</label><input name="availability" value={form.availability} onChange={change} placeholder="Days / times that work for you"/></div>
            <button className="btn btn-primary full" disabled={busy}>{busy?'Submitting registration...':'Submit registration'} <ArrowRight size={17}/></button><small className="form-footnote">Status after submission: Pending Approval. You cannot sign in until the administrator approves your registration and creates your account.</small>
         </form></section></>;
}

function Login({role}) {
   const admin=role==='admin';const [identifier,setIdentifier]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);const nav=useNavigate();
   async function submit(e){e.preventDefault();setBusy(true);setError('');try{const r=await post(admin?'/auth/admin/login':'/auth/student/login',admin?{email:identifier,password}:{email:identifier,password});setSession(r.token,r.user);nav(admin?'/admin/dashboard':'/student/dashboard');}catch(err){setError(err.message)}finally{setBusy(false)}}
   return <div className="login-page"><div className="login-art"><div className="login-art-content"><span className="eyebrow light">Voice for Her Education</span><h2>{admin?'Lead with purpose.':'Your learning journey, in one place.'}</h2><p>{admin?'Manage applications, learning programs, and community updates.':'Access your courses, announcements, and student information.'}</p></div></div><div className="login-panel"><Link to="/" className="back-link">← Back to website</Link><div className="login-box"><span className="login-icon">{admin?<ShieldCheck/>:<GraduationCap/>}</span><span className="eyebrow">{admin?'Administrator access':'Student portal'}</span><h1>{admin?'Welcome back':'Welcome, learner'}</h1><p>{admin?'Sign in with your administrator email.':'Sign in using the email address and temporary password sent by the team.'}</p><form onSubmit={submit}><Alert message={error} type="error"/><div className="field"><label>{admin?'Admin email':'Student email'}</label><input value={identifier} onChange={e=>setIdentifier(e.target.value)} type={'email'} placeholder={admin?'name@example.com':'student@example.com'} required/></div><div className="field"><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></div><button className="btn btn-primary full" disabled={busy}>{busy?'Signing in...':'Sign in'} <ArrowRight size={17}/></button></form><small className="login-switch">{admin?'Are you a student?':'Are you an administrator?'} <Link to={admin?'/student-login':'/admin-login'}>{admin?'Student login':'Admin login'}</Link></small></div></div></div>;
}

function RequireRole({role}) {
   const user=getUser();
   if(!getToken()||!user) return <Navigate to={role==='admin'?'/admin-login':'/student-login'} replace/>;
   if(user.role!==role) return <Navigate to={user.role==='admin'?'/admin/dashboard':'/student/dashboard'} replace/>;
   return <Outlet/>;
}
function PortalShell({role,children}) {
   const nav=useNavigate();const admin=role==='admin';const [collapsed,setCollapsed]=useState(false);
   function logout(){clearSession();nav('/');}
   const items=admin?[['Overview','/admin/dashboard',LayoutDashboard],['Applications','/admin/applications',ClipboardList],['Students','/admin/students',Users],['Courses','/admin/courses',BookOpen],['Team','/admin/team',UserRound],['Announcements','/admin/announcements',Bell],['Messages','/admin/messages',Mail]]:[['My overview','/student/dashboard',LayoutDashboard],['My courses','/student/dashboard',BookMarked],['Announcements','/student/dashboard',Bell]];
   return <div className="portal-layout"><aside className={collapsed?'portal-sidebar collapsed':'portal-sidebar'}><Link to="/" className="portal-brand"><span className="brand-mark"><GraduationCap/></span>{!collapsed&&<span><b>Voice for Her</b><small>{admin?'ADMIN PORTAL':'STUDENT PORTAL'}</small></span>}</Link><div className="portal-nav-label">{!collapsed&&'WORKSPACE'}</div>{items.map(([label,path,Icon])=><NavLink key={label} to={path} end={label==='Overview'||label==='My overview'} className="portal-nav-link" title={label}><Icon size={18}/>{!collapsed&&label}</NavLink>)}<button className="portal-nav-link logout" onClick={logout}><LogOut size={18}/>{!collapsed&&'Sign out'}</button></aside><section className="portal-main"><header className="portal-topbar"><button className="icon-button" onClick={()=>setCollapsed(!collapsed)}><Menu/></button><div className="portal-top-right"><ThemeToggle/><span>{admin?'Administrator workspace':'Student learning space'}</span><span className="user-avatar">{(getUser()?.name||'U').slice(0,1)}</span><b>{getUser()?.name}</b></div></header><div className="portal-content">{children}</div></section></div>;
}
function PortalPageTitle({title,sub}){return <div className="portal-page-title"><div><span className="eyebrow">VOICE FOR HER EDUCATION</span><h1>{title}</h1><p>{sub}</p></div></div>}

function AdminDashboard() {
   const [stats,setStats]=useState(null);const [error,setError]=useState('');
   useEffect(()=>{api('/admin/overview').then(setStats).catch(e=>setError(e.message));},[]);
   return <><PortalPageTitle title="Overview" sub="A snapshot of applications, learners, and active programs."/><Alert message={error} type="error"/><div className="stat-grid">{[['Total applications',stats?.applications??'—',ClipboardList],['Pending review',stats?.pending??'—',Clock3],['Student accounts',stats?.students??'—',Users],['Active programs',stats?.courses??'—',BookOpen]].map(([label,value,Icon])=><div className="stat-card" key={label}><span><Icon/></span><small>{label}</small><strong>{value}</strong></div>)}</div><div className="dashboard-welcome"><div><span className="eyebrow light">Administrator workspace</span><h2>Every application is a possible new opportunity.</h2><p>Review applications carefully, keep program information current, and support learners through their next steps.</p></div><Link to="/admin/applications" className="btn btn-light">Review applications <ArrowRight/></Link></div><div className="quick-grid"><Link to="/admin/applications"><ClipboardList/><b>Review applications</b><small>Check new submissions</small></Link><Link to="/admin/students"><Users/><b>Manage students</b><small>View learner accounts</small></Link><Link to="/admin/courses"><BookOpen/><b>Manage programs</b><small>Update opportunities</small></Link></div></>;
}

function AdminApplications() {
   const [rows,setRows]=useState([]);const [error,setError]=useState('');const [notice,setNotice]=useState('');const [busy,setBusy]=useState(null);const [details,setDetails]=useState(null);const [docs,setDocs]=useState([]);
   const load=()=>api('/admin/applications').then(setRows).catch(e=>setError(e.message)); useEffect(()=>{load()},[]);
   async function review(id,decision){if(!window.confirm(`Are you sure you want to ${decision} this registration?`))return;setBusy(id);setError('');setNotice('');try{const r=await post(`/admin/applications/${id}/review`,{decision});setNotice(r.message);load();}catch(e){setError(e.message)}finally{setBusy(null)}}
   async function showDetails(r){try{const detail=await api(`/admin/applications/${r.id}`);setDetails(detail);const files=Array.isArray(detail.documents)?detail.documents:[];setDocs(files.map((d,index)=>({...d,id:index,original_name:d.originalName||d.original_name,file_size:d.size||d.file_size||0})));}catch(e){setError(e.message)}}
   async function download(index,name){try{const response=await fetch(`${API_URL}/admin/applications/${details.id}/documents/${index}`,{headers:{Authorization:`Bearer ${getToken()}`}});if(!response.ok)throw new Error('Could not download document.');const blob=await response.blob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}catch(e){setError(e.message)}}
   async function requestInfo(r){const message=window.prompt('What additional information should the applicant provide?');if(!message?.trim())return;setBusy(r.id);try{const out=await post(`/admin/applications/${r.id}/review`,{decision:'additional_info_required',adminNote:message});setNotice(out.message);load()}catch(e){setError(e.message)}finally{setBusy(null)}}
   async function createAccount(r){if(!window.confirm(`Create a Student Portal account for ${r.full_name} and email the login credentials to ${r.email}?`))return;setBusy(r.id);setError('');try{const out=await post(`/admin/applications/${r.id}/create-account`,{});setNotice(`${out.message} Student ID: ${out.studentId} · ${out.email}`);load()}catch(e){setError(e.message)}finally{setBusy(null)}}
   return <><PortalPageTitle title="Student Registration Requests" sub="Review student details and documents. Approval and account creation are separate administrator actions."/><Alert message={notice}/><Alert message={error} type="error"/>
      {details&&<div className="table-card detail-card"><div className="table-heading"><h3>Registration details — {details.reference_code}</h3><button className="mini-reject" onClick={()=>setDetails(null)}>Close</button></div><div className="detail-grid">{[['Full name',details.full_name],['Email',details.email],['Phone',details.phone],['Date of birth',details.date_of_birth?.slice(0,10)],['Department',details.department],['Program',details.course_title],['Location',details.location],['Registration date',new Date(details.created_at).toLocaleString()],['Application status',details.status],['Admin note',details.admin_note]].map(([k,v])=><div key={k}><small>{k}</small><b>{v||'Not provided'}</b></div>)}</div><h4>Educational documents</h4>{docs.length?docs.map(d=><div className="simple-row" key={d.id}><span>{d.original_name} · {(d.file_size/1024).toFixed(0)} KB</span><button className="mini-approve" onClick={()=>download(d.id,d.original_name)}>Download</button></div>):<p>No documents uploaded.</p>}</div>}
      <div className="table-card"><div className="table-heading"><h3>All registration requests</h3><span>{rows.length} records</span></div><div className="table-scroll"><table><thead><tr><th>Student / Contact</th><th>Department / Program</th><th>Submitted</th><th>Status</th><th>Administrator actions</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td><b>{r.full_name}</b><small>{r.email}<br/>{r.phone||'No phone'}<br/>{r.reference_code}</small></td><td>{r.department||'—'}<small>{r.course_title||'No program selected'}</small></td><td>{new Date(r.created_at).toLocaleDateString()}<small>{r.document_count} document(s)</small></td><td><span className={`status status-${r.status==='additional_info_required'?'pending':r.status}`}>{r.status==='additional_info_required'?'Additional information required':r.status}</span><small>{r.account_created?'Account created':'No student account'}</small></td><td><div className="table-actions action-stack"><button className="mini-neutral" onClick={()=>showDetails(r)}>View details</button>{(r.status==='pending'||r.status==='additional_info_required')&&<><button disabled={busy===r.id} onClick={()=>review(r.id,'approved')} className="mini-approve">Approve</button><button disabled={busy===r.id} onClick={()=>review(r.id,'rejected')} className="mini-reject">Reject</button><button disabled={busy===r.id} onClick={()=>requestInfo(r)} className="mini-neutral">Request information</button></>}{r.status==='approved'&&!Number(r.account_created)&&<button disabled={busy===r.id} onClick={()=>createAccount(r)} className="mini-approve">Create student account & email credentials</button>}{(r.status==='account_created'||Number(r.account_created)>0)&&<small>Account activated</small>}</div></td></tr>)}{!rows.length&&<tr><td colSpan="5" className="empty-cell">No registration requests yet.</td></tr>}</tbody></table></div></div></>;
}

function AdminStudents() {
   const [rows,setRows]=useState([]);const [error,setError]=useState('');const [notice,setNotice]=useState('');const [busy,setBusy]=useState(false);
   const [form,setForm]=useState({fullName:'',email:'',phone:'',location:'',sendCredentials:true});
   const load=()=>api('/admin/students').then(setRows).catch(e=>setError(e.message));
   useEffect(()=>{load()},[]);
   async function toggle(s){try{await patch(`/admin/students/${s.id}/status`,{isActive:!s.is_active});load();}catch(e){setError(e.message)}}
   async function create(e){e.preventDefault();setBusy(true);setError('');setNotice('');try{const result=await post('/admin/students',form);setNotice(result.emailSent?result.message:`${result.message} ${result.emailWarning||''} ${result.temporaryPassword?`Temporary password (share securely): ${result.temporaryPassword}`:''}`);setForm({fullName:'',email:'',phone:'',location:'',sendCredentials:true});load();}catch(e){setError(e.message)}finally{setBusy(false)}}
   async function resend(s){if(!window.confirm(`Generate a new temporary password and email it to ${s.email}?`))return;setError('');setNotice('');try{const r=await post(`/admin/students/${s.id}/resend-credentials`,{});setNotice(r.message)}catch(e){setError(e.message)}}
   return <><PortalPageTitle title="Students" sub="Add learners directly or manage accounts created from approved registration requests."/><Alert message={notice}/><Alert message={error} type="error"/>
      <div className="admin-two-col student-create-layout">
         <form className="form-card compact-form" onSubmit={create}><h3>Add a student</h3><p>Create an account without requiring a public registration request.</p>
            <div className="field"><label>Full name</label><input value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} required/></div>
            <div className="field"><label>Email address</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
            <div className="field"><label>Phone (optional)</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
            <div className="field"><label>Location (optional)</label><input value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></div>
            <label className="send-credentials-option"><input type="checkbox" checked={form.sendCredentials} onChange={e=>setForm({...form,sendCredentials:e.target.checked})}/> Email login credentials after creating the account</label>
            <button className="btn btn-primary full" disabled={busy}>{busy?'Creating account...':'Create student account'} <ArrowRight size={16}/></button>
            <small className="form-footnote">A secure temporary password is generated automatically. The student must change it after first sign-in.</small>
         </form>
         <div className="table-card"><div className="table-heading"><h3>Student directory</h3><span>{rows.length} learners</span></div><div className="table-scroll"><table><thead><tr><th>Student</th><th>Student ID</th><th>Contact</th><th>Account</th><th>Action</th></tr></thead><tbody>{rows.map(s=><tr key={s.id}><td><b>{s.full_name}</b></td><td>{s.student_id}</td><td>{s.email}<small>{s.phone}</small></td><td><span className={`status ${s.is_active?'status-approved':'status-rejected'}`}>{s.is_active?'Active':'Inactive'}</span></td><td><div className="table-actions action-stack"><button className="mini-neutral" onClick={()=>resend(s)}>Resend login details</button><button className="mini-reject" onClick={()=>toggle(s)}>{s.is_active?'Deactivate':'Activate'}</button></div></td></tr>)}{!rows.length&&<tr><td colSpan="5" className="empty-cell">No student accounts yet.</td></tr>}</tbody></table></div></div>
      </div></>;
}

function AdminCourses() {
   const [rows,setRows]=useState([]);const [form,setForm]=useState({title:'',category:'Learning program',description:'',level:'',duration:'',deliveryMode:'Online'});const [error,setError]=useState('');const [notice,setNotice]=useState('');
   const load=()=>api('/admin/courses').then(setRows).catch(e=>setError(e.message));
   useEffect(()=>{load()},[]);
   async function submit(e){e.preventDefault();try{await post('/admin/courses',form);setNotice('Program created.');setForm({title:'',category:'Learning program',description:'',level:'',duration:'',deliveryMode:'Online'});load()}catch(e){setError(e.message)}}
   return <><PortalPageTitle title="Programs & courses" sub="Maintain the learning opportunities shown on the public website."/><Alert message={notice}/><Alert message={error} type="error"/><div className="admin-two-col"><form className="form-card compact-form" onSubmit={submit}><h3>Add a program</h3><div className="field"><label>Title</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div><div className="field"><label>Category</label><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></div><div className="field"><label>Description</label><textarea rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required/></div><div className="field"><label>Level / eligibility</label><input value={form.level} onChange={e=>setForm({...form,level:e.target.value})}/></div><div className="field"><label>Duration</label><input value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}/></div><button className="btn btn-primary full">Add program</button></form><div className="table-card"><div className="table-heading"><h3>Current programs</h3><span>{rows.length}</span></div>{rows.map(c=><div className="simple-row" key={c.id}><div><b>{c.title}</b><small>{c.category} · {c.delivery_mode}</small></div><span className={`status ${c.is_active?'status-approved':'status-rejected'}`}>{c.is_active?'Active':'Inactive'}</span></div>)}</div></div></>;
}

function AdminTeam() {
   const [rows,setRows]=useState([]);const [form,setForm]=useState({name:'',roleTitle:'',biography:'',profileUrl:''});const [notice,setNotice]=useState('');const [error,setError]=useState('');
   const load=()=>api('/admin/team').then(setRows).catch(e=>setError(e.message));useEffect(()=>{load()},[]);
   async function submit(e){e.preventDefault();try{await post('/admin/team',form);setNotice('Team member added.');setForm({name:'',roleTitle:'',biography:'',profileUrl:''});load()}catch(e){setError(e.message)}}
   return <><PortalPageTitle title="Founder & staff" sub="Manage the public team directory."/><Alert message={notice}/><Alert message={error} type="error"/><div className="admin-two-col"><form className="form-card compact-form" onSubmit={submit}><h3>Add team member</h3>{[['name','Full name'],['roleTitle','Role'],['profileUrl','Profile URL']].map(([key,label])=><div className="field" key={key}><label>{label}</label><input value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/></div>)}<div className="field"><label>Biography</label><textarea rows="4" value={form.biography} onChange={e=>setForm({...form,biography:e.target.value})}/></div><button className="btn btn-primary full">Add team member</button></form><div className="table-card"><div className="table-heading"><h3>Team directory</h3></div>{rows.map(m=><div className="simple-row" key={m.id}><div><b>{m.name}</b><small>{m.role_title}</small></div></div>)}</div></div></>;
}

function AdminAnnouncements() {
   const [rows,setRows]=useState([]);const [form,setForm]=useState({title:'',body:'',audience:'both'});const [notice,setNotice]=useState('');const [error,setError]=useState('');
   const load=()=>api('/admin/announcements').then(setRows).catch(e=>setError(e.message));useEffect(()=>{load()},[]);
   async function submit(e){e.preventDefault();try{await post('/admin/announcements',form);setNotice('Announcement published.');setForm({title:'',body:'',audience:'both'});load()}catch(e){setError(e.message)}}
   return <><PortalPageTitle title="Announcements" sub="Share updates with the public, students, or both."/><Alert message={notice}/><Alert message={error} type="error"/><div className="admin-two-col"><form className="form-card compact-form" onSubmit={submit}><h3>Publish announcement</h3><div className="field"><label>Title</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div><div className="field"><label>Message</label><textarea rows="5" value={form.body} onChange={e=>setForm({...form,body:e.target.value})} required/></div><div className="field"><label>Audience</label><select value={form.audience} onChange={e=>setForm({...form,audience:e.target.value})}><option value="both">Public and students</option><option value="public">Public only</option><option value="students">Students only</option></select></div><button className="btn btn-primary full">Publish</button></form><div className="table-card"><div className="table-heading"><h3>Recent announcements</h3></div>{rows.map(a=><div className="simple-row" key={a.id}><div><b>{a.title}</b><small>{a.audience} · {new Date(a.created_at).toLocaleDateString()}</small></div></div>)}</div></div></>;
}

function AdminMessages() {
   const [rows,setRows]=useState([]);const [error,setError]=useState('');const [notice,setNotice]=useState('');const [reply,setReply]=useState(null);const [subject,setSubject]=useState('');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
   const load=()=>api('/admin/messages').then(setRows).catch(e=>setError(e.message));useEffect(()=>{load()},[]);
   async function mark(id){try{await patch(`/admin/messages/${id}/read`,{});load()}catch(e){setError(e.message)}}
   async function send(e){e.preventDefault();setBusy(true);setError('');setNotice('');try{const r=await post(`/admin/messages/${reply.id}/reply`,{subject,message});setNotice(r.message);setReply(null);setSubject('');setMessage('');load()}catch(e){setError(e.message)}finally{setBusy(false)}}
   return <><PortalPageTitle title="Contact messages" sub="Read public enquiries and send email replies directly from the administrator workspace."/><Alert message={notice}/><Alert message={error} type="error"/>
      {reply&&<form className="form-card reply-form" onSubmit={send}><div className="table-heading"><h3>Reply to {reply.name}</h3><button type="button" className="mini-neutral" onClick={()=>setReply(null)}>Close</button></div><p>To: {reply.email}</p><div className="field"><label>Email subject</label><input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Message from Voice for Her Education"/></div><div className="field"><label>Your message</label><textarea rows="6" value={message} onChange={e=>setMessage(e.target.value)} required/></div><button className="btn btn-primary" disabled={busy}>{busy?'Sending...':'Send email'} <Send size={16}/></button></form>}
      <div className="message-list">{rows.map(m=><article className="message-card" key={m.id}><div className="message-head"><b>{m.name}</b><span className={m.is_read?'status':'status status-pending'}>{m.is_read?'Read':'Unread'}</span></div><a href={`mailto:${m.email}`}>{m.email}</a><h4>{m.subject||'General inquiry'}</h4><p>{m.message}</p><small>{new Date(m.created_at).toLocaleString()}</small><div className="message-actions"><button className="mini-approve" onClick={()=>{setReply(m);setSubject(m.subject?`Re: ${m.subject}`:'Message from Voice for Her Education');setMessage(`Dear ${m.name},\n\nThank you for contacting Voice for Her Education.\n\n`);}}>Reply by email</button>{!m.is_read&&<button className="mini-neutral" onClick={()=>mark(m.id)}>Mark as read</button>}</div></article>)}{!rows.length&&<div className="empty-state">No messages received yet.</div>}</div>
   </>;
}

function StudentDashboard() {
   const [data,setData]=useState(null);const [error,setError]=useState('');const [notice,setNotice]=useState('');
   const [pw,setPw]=useState({currentPassword:'',newPassword:''});
   useEffect(()=>{api('/student/dashboard').then(setData).catch(e=>setError(e.message));},[]);
   async function change(e){e.preventDefault();try{const r=await post('/auth/change-password',pw);setNotice(r.message);setPw({currentPassword:'',newPassword:''});setData({...data,student:{...data.student,must_change_password:0}})}catch(e){setError(e.message)}}
   if(!data&&!error)return <div className="loading">Loading your student portal...</div>;
   return <><PortalPageTitle title={`Welcome, ${data?.student?.full_name?.split(' ')[0]||'learner'}`} sub="Your learning information and updates in one place."/><Alert message={error} type="error"/><Alert message={notice}/>{data?.student?.must_change_password===1&&<div className="notice-banner"><ShieldCheck/><div><b>Update your temporary password</b><p>For your security, please change the initial password provided by the team.</p></div></div>}<div className="student-profile-card"><div className="user-avatar large">{data?.student?.full_name?.slice(0,1)}</div><div><span className="eyebrow">Student account</span><h2>{data?.student?.full_name}</h2><p>Student ID: <b>{data?.student?.student_id}</b> · {data?.student?.email}</p></div></div><div className="portal-section"><div className="portal-section-heading"><h2>My courses</h2><span>{data?.courses?.length||0} enrolled</span></div><div className="card-grid two">{data?.courses?.map(c=><article className="program-card" key={c.id}><div className="program-icon"><BookOpen/></div><h3>{c.title}</h3><p>{c.description}</p></article>)}{!data?.courses?.length&&<div className="empty-state">No courses are linked to your account yet. Please contact the team if you believe this is incorrect.</div>}</div></div><div className="portal-section"><div className="portal-section-heading"><h2>Announcements</h2></div>{data?.announcements?.map(a=><article className="announcement-card" key={a.id}><span><Bell/></span><div><b>{a.title}</b><p>{a.body}</p></div></article>)}{!data?.announcements?.length&&<div className="empty-state">No announcements yet.</div>}</div><div className="portal-section"><h2>Change password</h2><form className="password-form" onSubmit={change}><div className="field"><label>Current password</label><input type="password" value={pw.currentPassword} onChange={e=>setPw({...pw,currentPassword:e.target.value})} required/></div><div className="field"><label>New password (at least 10 characters)</label><input type="password" minLength="10" value={pw.newPassword} onChange={e=>setPw({...pw,newPassword:e.target.value})} required/></div><button className="btn btn-primary">Update password</button></form></div></>;
}

function StudentLayout(){return <PortalShell role="student"><StudentDashboard/></PortalShell>}
function AdminLayout(){return <PortalShell role="admin"><Routes><Route path="dashboard" element={<AdminDashboard/>}/><Route path="applications" element={<AdminApplications/>}/><Route path="students" element={<AdminStudents/>}/><Route path="courses" element={<AdminCourses/>}/><Route path="team" element={<AdminTeam/>}/><Route path="announcements" element={<AdminAnnouncements/>}/><Route path="messages" element={<AdminMessages/>}/><Route path="*" element={<Navigate to="/admin/dashboard" replace/>}/></Routes></PortalShell>}

export default function App(){
   useEffect(() => { document.documentElement.dataset.theme = localStorage.getItem('vhe-theme') === 'dark' ? 'dark' : 'light'; }, []);
   return <Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="about" element={<About/>}/><Route path="team" element={<Team/>}/><Route path="programs" element={<Programs/>}/><Route path="contact" element={<Contact/>}/><Route path="apply" element={<Apply/>}/></Route><Route path="/admin-login" element={<Login role="admin"/>}/><Route path="/student-login" element={<Login role="student"/>}/><Route element={<RequireRole role="admin"/>}><Route path="/admin/*" element={<AdminLayout/>}/></Route><Route element={<RequireRole role="student"/>}><Route path="/student/*" element={<StudentLayout/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>;
}
