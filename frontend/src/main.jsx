import React, {useEffect, useState} from "react";
import {createRoot} from "react-dom/client";
import axios from "axios";
import {BarChart3, Bot, CloudSun, Droplets, Gauge, Languages, Leaf, LogOut, Menu, Mic, ScanLine, Settings, ShieldCheck, Sprout, TestTube2, TrendingUp, User, X} from "lucide-react";
import {Bar, Line} from "react-chartjs-2";
import {CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, BarElement, Tooltip} from "chart.js";
import "./styles.css";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend);
const api = axios.create({baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000"});
api.interceptors.request.use(c => {const token=localStorage.getItem("token"); if(token)c.headers.Authorization=`Bearer ${token}`; return c;});
const nav = [
  ["Dashboard", Gauge], ["Crop Recommendation", Sprout], ["Yield Prediction", TrendingUp], ["Soil Analysis", TestTube2],
  ["Disease Detection", ScanLine], ["AI Chatbot", Bot], ["Voice Assistant", Mic], ["Translation", Languages],
  ["Analytics", BarChart3], ["Profile", User], ["Admin Panel", ShieldCheck]
];
const input = (label, value, set, type="number") => <label>{label}<input type={type} value={value} onChange={e=>set(type==="number"?Number(e.target.value):e.target.value)}/></label>;
const Card=({children,className=""})=><section className={`card ${className}`}>{children}</section>;
const Stat=({icon:Icon,label,value,tone="green"})=><Card className="stat"><span className={`icon ${tone}`}><Icon/></span><div><small>{label}</small><strong>{value}</strong></div></Card>;

function Auth({onDone}) {
  const [register,setRegister]=useState(false), [form,setForm]=useState({name:"",email:"",password:"",role:"farmer"}), [error,setError]=useState("");
  const submit=async e=>{e.preventDefault();try{const {data}=await api.post(register?"/api/auth/register":"/api/auth/login",form);localStorage.setItem("token",data.token);localStorage.setItem("user",JSON.stringify(data.user));onDone(data.user)}catch(err){const detail=err.response?.data?.detail;setError(typeof detail==="string"?detail:Array.isArray(detail)?detail.map(issue=>typeof issue?.msg==="string"?issue.msg:"Invalid input").join(". "):"Could not connect to the server")}};
  return <div className="auth"><div className="auth-brand"><div className="logo big"><Leaf/> AI-AgriNova</div><h1>Smarter fields.<br/>Stronger harvests.</h1><p>AI-powered decisions for crops, climate, soil, and farm health.</p></div><form className="auth-form" onSubmit={submit}><h2>{register?"Create your account":"Welcome back"}</h2><p>{register?"Join the intelligent farming network.":"Sign in to manage your farm."}</p>{register&&input("Full name",form.name,v=>setForm({...form,name:v}),"text")}{input("Email",form.email,v=>setForm({...form,email:v}),"email")}{input("Password",form.password,v=>setForm({...form,password:v}),"password")}{register&&<label>Role<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="farmer">Farmer</option><option value="expert">Agricultural Expert</option></select></label>}{error&&<div className="error">{error}</div>}<button className="primary">Continue</button><button type="button" className="link" onClick={()=>setRegister(!register)}>{register?"Already registered? Sign in":"New to AgriNova? Create account"}</button></form></div>
}

function Dashboard(){
  const [data,setData]=useState(null),[weather,setWeather]=useState(null);
  useEffect(()=>{api.get("/api/dashboard").then(r=>setData(r.data));api.get("/api/weather").then(r=>setWeather(r.data))},[]);
  return <><Header title="Farm Overview" subtitle="Good decisions start with a clear view of your farm."/><div className="stats"><Stat icon={TestTube2} label="Soil health" value={`${data?.summary.soil_health||"--"}%`}/><Stat icon={TrendingUp} label="Yield forecast" value={`${data?.summary.yield_forecast||"--"} t/ha`} tone="blue"/><Stat icon={CloudSun} label="Current weather" value={weather?`${weather.temperature}°C`:"--"} tone="orange"/><Stat icon={Gauge} label="Farm score" value={data?.summary.farm_score||"--"} tone="purple"/></div><div className="grid two"><Card><h3>Weather in {weather?.city||"your area"}</h3><div className="weather"><CloudSun/><strong>{weather?.temperature||"--"}°</strong><span>{weather?.condition}<br/>{weather?.humidity}% humidity · {weather?.wind_speed} m/s wind</span></div></Card><Card><h3>Smart Alerts</h3>{data?.alerts.map((a,i)=><div className={`alert ${a.level}`} key={i}>{a.message}</div>)}</Card></div><Card><h3>Quick Actions</h3><div className="quick">{nav.slice(1,6).map(([name,Icon])=><button key={name}><Icon/><span>{name}</span></button>)}</div></Card></>
}
function Header({title,subtitle}){return <header className="page-head"><div><h1>{title}</h1><p>{subtitle}</p></div><span className="live">● Systems operational</span></header>}
function CropRecommendation(){
  const [f,setF]=useState({country:"India",state:"Tamil Nadu",district:"Coimbatore",soil_type:"Loamy",soil_moisture:45,temperature:28,humidity:65,rainfall:120,season:"Kharif",nitrogen:70,phosphorus:45,potassium:45,ph:6.8}),[result,setResult]=useState(null);
  const run=async e=>{e.preventDefault();setResult((await api.post("/api/crops/recommend",f)).data)};
  return <><Header title="Crop Recommendation" subtitle="Match crops to your soil, nutrients, and climate."/><Card><form className="form-grid" onSubmit={run}>{Object.entries(f).map(([k,v])=>input(k.replaceAll("_"," "),v,n=>setF({...f,[k]:n}),typeof v==="number"?"number":"text"))}<button className="primary wide">Find best crops</button></form></Card>{result&&<div className="result-list">{result.recommendations.map((r,i)=><Card key={r.crop}><div className="rank">#{i+1}</div><h3>{r.crop}</h3><strong className="score">{r.suitability}% suitable</strong><p>{r.expected_yield} t/ha · {r.water_requirement} water · {r.growing_season}</p><small>{r.fertilizer}</small></Card>)}</div>}</>
}
function YieldPrediction(){
  const [f,setF]=useState({crop_name:"Rice",area_hectares:2,temperature:28,rainfall:180,humidity:70,soil_moisture:50}),[r,setR]=useState(null);
  return <><Header title="Yield Prediction" subtitle="Forecast production and understand climate risk."/><Card><form className="form-grid" onSubmit={async e=>{e.preventDefault();setR((await api.post("/api/yield/predict",f)).data)}}>{Object.entries(f).map(([k,v])=>input(k.replaceAll("_"," "),v,n=>setF({...f,[k]:n}),typeof v==="number"?"number":"text"))}<button className="primary wide">Predict yield</button></form></Card>{r&&<><div className="stats"><Stat icon={TrendingUp} label="Predicted yield" value={`${r.predicted_yield} t/ha`}/><Stat icon={Sprout} label="Production" value={`${r.expected_production} tons`} tone="blue"/><Stat icon={Gauge} label="Confidence" value={`${r.confidence}%`} tone="purple"/><Stat icon={CloudSun} label="Climate risk" value={r.risk_level} tone="orange"/></div><Card><h3>Future yield projection</h3><Line data={{labels:["Previous","Current -1","Current","Next +1","Next +2"],datasets:[{label:"tons/hectare",data:r.projection,borderColor:"#159a62",backgroundColor:"#159a62",tension:.35}]}}/></Card></>}</>
}
function SoilAnalysis(){
 const [f,setF]=useState({moisture:45,ph:6.8,organic_carbon:.8,nitrogen:70,phosphorus:45,potassium:45}),[r,setR]=useState(null);
 return <><Header title="Soil Analysis" subtitle="Turn nutrient readings into practical improvements."/><Card><form className="form-grid" onSubmit={async e=>{e.preventDefault();setR((await api.post("/api/soil/analyze",f)).data)}}>{Object.entries(f).map(([k,v])=>input(k.replaceAll("_"," "),v,n=>setF({...f,[k]:n}))) }<button className="primary wide">Analyze soil</button></form></Card>{r&&<Card className="soil-result"><div className="soil-score">{r.health_score}<small>/100</small></div><div><h2>{r.status}</h2>{r.recommendations.map(x=><p key={x}>✓ {x}</p>)}</div></Card>}</>
}
function Disease(){
 const [file,setFile]=useState(null),[r,setR]=useState(null);
 const run=async()=>{const f=new FormData();f.append("image",file);setR((await api.post("/api/disease/detect",f)).data)};
 return <><Header title="Disease Detection" subtitle="Upload a clear leaf photo for AI-assisted screening."/><Card className="upload"><ScanLine/><h2>Scan a crop leaf</h2><p>Supports JPG, JPEG, and PNG.</p><input type="file" accept="image/jpeg,image/png" onChange={e=>setFile(e.target.files[0])}/><button disabled={!file} className="primary" onClick={run}>Analyze image</button></Card>{r&&<Card><h2>{r.disease_name}</h2><div className="chips"><span>{r.confidence}% confidence</span><span>{r.severity} severity</span><span>{r.affected_area}% affected</span></div><p>{r.description}</p><h3>Recommended action</h3>{r.treatment.map(x=><p key={x}>✓ {x}</p>)}</Card>}</>
}
function Chat(){
 const [messages,setMessages]=useState([]),[text,setText]=useState(""),[language,setLanguage]=useState("English");
 useEffect(()=>{api.get("/api/chat/history").then(r=>setMessages(r.data.flatMap(x=>[{from:"me",text:x.question},{from:"bot",text:x.answer}])))},[]);
 const send=async e=>{e.preventDefault();if(!text)return;const q=text;setText("");setMessages(m=>[...m,{from:"me",text:q}]);const {data}=await api.post("/api/chat",{message:q,language});setMessages(m=>[...m,{from:"bot",text:data.answer}])};
 return <><Header title="AI Agricultural Assistant" subtitle="Practical guidance in your preferred language."/><Card className="chat"><div className="chat-top"><Bot/> AgriNova Assistant<select value={language} onChange={e=>setLanguage(e.target.value)}>{["English","Tamil","Hindi","Telugu","Malayalam","Kannada"].map(x=><option>{x}</option>)}</select></div><div className="messages">{messages.length===0&&<div className="empty">Ask about crops, soil, fertilizer, irrigation, disease, or weather.</div>}{messages.map((m,i)=><div key={i} className={`message ${m.from}`}>{m.text}</div>)}</div><form onSubmit={send}><input placeholder="Ask a farming question..." value={text} onChange={e=>setText(e.target.value)}/><button className="primary">Send</button></form></Card></>
}
function Voice(){
 const [heard,setHeard]=useState(""),[active,setActive]=useState(false);
 const listen=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){setHeard("Speech recognition is not supported in this browser.");return}const r=new SR();r.lang="en-IN";r.onstart=()=>setActive(true);r.onend=()=>setActive(false);r.onresult=e=>setHeard(e.results[0][0].transcript);r.start()};
 const speak=()=>speechSynthesis.speak(new SpeechSynthesisUtterance(heard||"Ask me anything about your farm."));
 return <><Header title="Voice Assistant" subtitle="Talk to AgriNova hands-free while you work."/><Card className="voice"><button className={`mic ${active?"active":""}`} onClick={listen}><Mic/></button><h2>{active?"Listening...":"Tap to speak"}</h2><p>{heard||"Your recognized question will appear here."}</p><button className="secondary" onClick={speak}>Read response aloud</button></Card></>
}
function Translation(){
 const [text,setText]=useState("Use drip irrigation to save water."),[lang,setLang]=useState("Tamil"),[out,setOut]=useState("");
 return <><Header title="Language Translation" subtitle="Translate recommendations and reports."/><Card><div className="translate"><label>Source text<textarea value={text} onChange={e=>setText(e.target.value)}/></label><label>Target language<select value={lang} onChange={e=>setLang(e.target.value)}>{["Tamil","Hindi","Telugu","Malayalam","Kannada","English"].map(x=><option>{x}</option>)}</select></label><button className="primary" onClick={async()=>setOut((await api.post("/api/translate",{text,target_language:lang})).data.translated_text)}>Translate</button><div className="translated">{out||"Translation appears here"}</div></div></Card></>
}
function Analytics(){
 const [d,setD]=useState(null);useEffect(()=>{api.get("/api/analytics").then(r=>setD(r.data))},[]);if(!d)return <Header title="Analytics" subtitle="Loading farm intelligence..."/>;
 const line=(label,data,color)=>({labels:d.months,datasets:[{label,data,borderColor:color,backgroundColor:color,tension:.35}]});
 return <><Header title="Analytics" subtitle="Track trends and make evidence-based decisions."/><div className="grid two"><Card><h3>Yield trend</h3><Line data={line("Yield t/ha",d.yield,"#159a62")}/></Card><Card><h3>Rainfall trend</h3><Bar data={line("Rainfall mm",d.rainfall,"#3898ec")}/></Card><Card><h3>Temperature</h3><Line data={line("Temperature °C",d.temperature,"#f59e0b")}/></Card><Card><h3>Disease occurrences</h3><Bar data={line("Reported cases",d.diseases,"#8b5cf6")}/></Card></div></>
}
function Profile({user}){return <><Header title="Profile" subtitle="Manage your AgriNova identity and preferences."/><Card className="profile"><div className="avatar">{user.name?.[0]}</div><div><h2>{user.name}</h2><p>{user.email}</p><div className="chips"><span>{user.role}</span><span>English</span><span>India</span></div></div></Card><Card><h3>Digital Farm Record</h3><p>Add farm plots, crop cycles, treatments, harvests, and expenses here as your record grows.</p><button className="secondary">Add farm record</button></Card></>}
function Admin(){
 const [d,setD]=useState(null),[err,setErr]=useState("");useEffect(()=>{api.get("/api/admin/stats").then(r=>setD(r.data)).catch(()=>setErr("Admin access is required for this panel."))},[]);
 return <><Header title="Admin Panel" subtitle="Platform operations, datasets, users, and monitoring." />{err?<Card><div className="error">{err}</div></Card>:<div className="stats"><Stat icon={User} label="Users" value={d?.users||"--"}/><Stat icon={Gauge} label="Activities" value={d?.activities||"--"} tone="blue"/><Stat icon={Bot} label="Chat messages" value={d?.chat_messages||"--"} tone="purple"/><Stat icon={ShieldCheck} label="API status" value={d?.api_status||"--"} tone="green"/></div>}<Card><h3>Administration Modules</h3><div className="quick">{["User Management","Dataset Management","Disease Dataset Upload","API Monitoring","Analytics Reports","Chatbot Monitoring"].map(x=><button><Settings/><span>{x}</span></button>)}</div></Card></>}

function App(){
 const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem("user")||"null")),[page,setPage]=useState("Dashboard"),[open,setOpen]=useState(false);
 if(!user)return <Auth onDone={setUser}/>;
 const pages={"Dashboard":<Dashboard/>,"Crop Recommendation":<CropRecommendation/>,"Yield Prediction":<YieldPrediction/>,"Soil Analysis":<SoilAnalysis/>,"Disease Detection":<Disease/>,"AI Chatbot":<Chat/>,"Voice Assistant":<Voice/>,"Translation":<Translation/>,"Analytics":<Analytics/>,"Profile":<Profile user={user}/>,"Admin Panel":<Admin/>};
 const logout=()=>{localStorage.clear();setUser(null)};
 return <div className="app"><aside className={open?"open":""}><div className="logo"><Leaf/> AI-AgriNova<button className="close" onClick={()=>setOpen(false)}><X/></button></div><nav>{nav.map(([name,Icon])=><button key={name} className={page===name?"active":""} onClick={()=>{setPage(name);setOpen(false)}}><Icon/>{name}</button>)}</nav><button className="logout" onClick={logout}><LogOut/> Sign out</button></aside><main><button className="mobile-menu" onClick={()=>setOpen(true)}><Menu/></button>{pages[page]}</main></div>
}
createRoot(document.getElementById("root")).render(<App/>);
