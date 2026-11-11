import {
  onAuthChange, loginEmail, loginGoogle, logout,
  createMemberAccount,
  addMember, getMembers, deleteMember,
  addEvent, getEvents, updateEvent, deleteEvent,
  addAnnouncement, getAnnouncements, deleteAnnouncement,
  addPost, getPosts, likePost, deletePost,
  addQuiz, getQuizzes, deleteQuiz,
  saveAttendance, getAllAttendance,
} from "./firebase.js";

const ADMIN_EMAIL = "nishtha.barot7@gmail.com";

let currentUser=null, isAdmin=false;
let members=[],events=[],announcements=[],posts=[],quizzes=[],allAttendance=[];
let quizQCount=0, activeQuiz=null;

document.addEventListener("DOMContentLoaded",()=>{
  onAuthChange(async(user)=>{
    currentUser=user;
    if(user){ isAdmin=user.email===ADMIN_EMAIL; showApp(); await loadAllData(); applyRoleUI(); }
    else showAuth();
  });
  document.querySelectorAll("[data-page]").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.page,btn)));
});

function applyRoleUI(){
  const show=(id,v)=>{ const e=document.getElementById(id); if(e) e.style.display=v?"":"none"; };
  show("nav-members",isAdmin); show("nav-attendance",isAdmin);
  show("add-event-tab",isAdmin); show("add-member-btn",isAdmin);
  show("post-announce-form",isAdmin);
  const cqs=document.getElementById("create-quiz-section");
  if(cqs) cqs.style.display=isAdmin?"block":"none";
  const badge=document.getElementById("role-badge");
  if(badge){ badge.textContent=isAdmin?"Admin":"Member"; badge.style.background=isAdmin?"rgba(201,168,76,0.2)":"rgba(91,141,239,0.2)"; badge.style.color=isAdmin?"#F0D080":"#5B8DEF"; }
}

function showAuth(){ document.getElementById("auth-screen").style.display="flex"; document.getElementById("app-screen").style.display="none"; }
function showApp(){ document.getElementById("auth-screen").style.display="none"; document.getElementById("app-screen").style.display="block"; document.getElementById("user-email").textContent=currentUser?.email||""; }

window.doLogin=async()=>{
  const err=document.getElementById("auth-err"); err.textContent="";
  try{ await loginEmail(v("auth-email"),v("auth-pass")); }
  catch(e){ err.textContent=friendlyError(e.code); }
};
window.doGoogle=async()=>{
  try{ await loginGoogle(); }
  catch(e){ document.getElementById("auth-err").textContent=friendlyError(e.code); }
};
window.doLogout=async()=>{ await logout(); };

function friendlyError(code){
  const m={"auth/wrong-password":"Incorrect password.","auth/user-not-found":"No account with this email.","auth/invalid-credential":"Incorrect email or password.","auth/invalid-email":"Enter a valid email.","auth/too-many-requests":"Too many attempts. Try later."};
  return m[code]||"Something went wrong.";
}

async function loadAllData(){
  try{
    [members,events,announcements,posts,quizzes,allAttendance]=await Promise.all([
      getMembers(),getEvents(),getAnnouncements(),getPosts(),getQuizzes(),getAllAttendance()
    ]);
    renderAll();
  }catch(e){ console.error(e); toast("Error loading data.",true); }
}

function showPage(id,btn){
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
  document.querySelectorAll("[data-page]").forEach(b=>b.classList.remove("active"));
  document.getElementById("page-"+id)?.classList.add("active");
  btn?.classList.add("active");
}

function v(id){ return document.getElementById(id)?.value?.trim()||""; }
function set(id,val){ const e=document.getElementById(id); if(e) e.value=val; }
function clear(...ids){ ids.forEach(id=>set(id,"")); }
window.toggleSection=(id)=>{ const e=document.getElementById(id); if(e) e.style.display=e.style.display==="none"?"block":"none"; };
function toast(msg="Saved!",isErr=false){
  const t=document.getElementById("toast"); t.textContent=msg;
  t.style.background=isErr?"var(--red)":"var(--green)"; t.style.opacity=1;
  setTimeout(()=>t.style.opacity=0,2400);
}
function initials(n=""){ return n.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase(); }

const typeColors={Workshop:"badge-blue",Seminar:"badge-gold",Competition:"badge-red",Social:"badge-green","Guest Lecture":"badge-blue"};
const catColors={General:"badge-gold",Event:"badge-blue",Deadline:"badge-red",Achievement:"badge-green",Opportunity:"badge-green"};
const tagColors={Markets:"badge-blue",Investing:"badge-gold",Macro:"badge-blue",Crypto:"badge-red",Career:"badge-green",Events:"badge-gold",General:"badge-gold"};

function renderAll(){ renderStats();renderHomeAnnouncements();renderHomeEvents();renderMembers();renderEvents();renderAnnouncements();renderForum();renderQuizzes();renderAttendancePage(); }
function renderStats(){ document.getElementById("stat-members").textContent=members.length; document.getElementById("stat-events").textContent=events.length; document.getElementById("stat-posts").textContent=posts.length; }

// ── MEMBERS ──────────────────────────────────────────────────
window.addMemberClick=async()=>{
  if(!isAdmin){ toast("Only admin can add members.",true); return; }
  const name=v("m-name"), email=v("m-email"), pass=document.getElementById("m-pass")?.value||"";
  if(!name)  { toast("Enter the member's name.",true);     return; }
  if(!email) { toast("Enter the member's email.",true);    return; }
  if(!pass)  { toast("Enter a password.",true);            return; }
  if(pass.length<6){ toast("Password must be at least 6 characters.",true); return; }

  const btn=document.getElementById("add-member-submit");
  const status=document.getElementById("add-member-status");
  if(btn){ btn.textContent="Creating…"; btn.disabled=true; }
  if(status){ status.style.display="block"; status.style.background="var(--dark3)"; status.style.color="var(--muted)"; status.textContent="Creating login account…"; }

  try{
    // Create Firebase Auth account via REST API (does not affect admin session)
    await createMemberAccount(email,pass);
    if(status) status.textContent="Account created! Saving details…";

    // Save to Firestore
    await addMember({ name, year:v("m-year")||"1st Year", role:v("m-role")||"Member", email });
    members=await getMembers();
    renderMembers(); renderStats();

    // Clear inputs
    clear("m-name","m-email");
    document.getElementById("m-pass").value="";

    if(status){ status.style.background="rgba(76,175,130,0.1)"; status.style.color="var(--green)"; status.textContent=`✓ ${name} added! They can sign in with: ${email}`; }
    toast(`${name} added successfully!`);
  }catch(e){
    console.error("Add member error:",e);
    if(status){ status.style.background="rgba(224,85,85,0.1)"; status.style.color="var(--red)"; status.textContent="Error: "+e.message; }
    toast(e.message||"Error adding member.",true);
  }finally{
    if(btn){ btn.textContent="Add Member"; btn.disabled=false; }
  }
};

window.deleteMemberClick=async(id)=>{
  if(!isAdmin||!confirm("Remove this member?")) return;
  try{ await deleteMember(id); members=await getMembers(); renderMembers(); renderStats(); toast("Removed."); }
  catch(e){ toast("Error.",true); }
};

function renderMembers(){
  const el=document.getElementById("members-list"); if(!el) return;
  if(!members.length){ el.innerHTML=`<div class="empty-state"><div class="e-icon">👥</div><p>No members yet.</p></div>`; return; }
  el.innerHTML=members.map(m=>`
    <div class="list-item">
      <div class="avatar">${initials(m.name)}</div>
      <div class="body">
        <div class="title">${m.name} <span class="badge badge-gold">${m.role}</span></div>
        <div class="meta">${m.year} · ${m.email||"No email"}</div>
      </div>
      ${isAdmin?`<button class="btn btn-danger btn-sm" onclick="deleteMemberClick('${m.id}')">✕</button>`:""}
    </div>`).join("");
  renderAttendanceMemberSelect();
}

// ── EVENTS ────────────────────────────────────────────────────
window.addEventClick=async()=>{
  if(!isAdmin){ toast("Only admin can add events.",true); return; }
  const title=v("ev-title"); if(!title){ toast("Enter a title.",true); return; }
  const dateStr=v("ev-date");
  try{
    await addEvent({title,date:dateStr,time:v("ev-time"),venue:v("ev-venue"),desc:v("ev-desc"),type:v("ev-type")||"Workshop",summary:v("ev-summary"),past:dateStr&&new Date(dateStr)<new Date()});
    events=await getEvents(); renderEvents(); renderHomeEvents(); renderAttendanceEventSelect();
    clear("ev-title","ev-venue","ev-desc","ev-summary"); toast("Event saved!");
  }catch(e){ toast("Error.",true); console.error(e); }
};
window.openEditEvent=(id)=>{
  const e=events.find(ev=>ev.id===id); if(!e) return;
  set("edit-ev-id",id); set("edit-ev-title",e.title||""); set("edit-ev-date",e.date||"");
  set("edit-ev-time",e.time||""); set("edit-ev-venue",e.venue||"");
  set("edit-ev-desc",e.desc||""); set("edit-ev-summary",e.summary||"");
  const t=document.getElementById("edit-ev-type"); if(t) t.value=e.type||"Workshop";
  document.getElementById("edit-event-modal").style.display="flex";
};
window.closeEditEvent=()=>{ document.getElementById("edit-event-modal").style.display="none"; };
window.saveEditEvent=async()=>{
  if(!isAdmin) return;
  const id=v("edit-ev-id"); if(!id) return;
  const dateStr=v("edit-ev-date");
  try{
    await updateEvent(id,{title:v("edit-ev-title"),date:dateStr,time:v("edit-ev-time"),venue:v("edit-ev-venue"),desc:v("edit-ev-desc"),type:v("edit-ev-type")||"Workshop",summary:v("edit-ev-summary"),past:dateStr&&new Date(dateStr)<new Date()});
    events=await getEvents(); renderEvents(); renderHomeEvents(); renderAttendanceEventSelect();
    closeEditEvent(); toast("Event updated!");
  }catch(e){ toast("Error.",true); console.error(e); }
};
window.deleteEventClick=async(id)=>{
  if(!isAdmin||!confirm("Delete this event?")) return;
  try{ await deleteEvent(id); events=await getEvents(); renderEvents(); renderHomeEvents(); toast("Deleted."); }
  catch(e){ toast("Error.",true); }
};
window.switchEventsTab=(tab,btn)=>{
  ["upcoming","past","add-event"].forEach(t=>{ const el=document.getElementById("tab-"+t); if(el) el.style.display=t===tab?"block":"none"; });
  document.querySelectorAll(".tab-btn").forEach(b=>b.classList.remove("active")); btn.classList.add("active");
};
function renderEvents(){
  const upcoming=events.filter(e=>!e.past), past=events.filter(e=>e.past);
  const evCard=(e,showSummary)=>`
    <div class="list-item">
      <div class="icon icon-gold">📅</div>
      <div class="body">
        <div class="title">${e.title} <span class="badge ${typeColors[e.type]||"badge-gold"}">${e.type}</span></div>
        <div class="meta">${e.date||""} ${e.time||""} · ${e.venue||""}</div>
        <div class="meta" style="margin-top:4px">${e.desc||""}</div>
        ${showSummary&&e.summary?`<div class="meta" style="margin-top:6px;padding:8px;background:rgba(201,168,76,0.07);border-radius:8px"><b>Summary:</b> ${e.summary}</div>`:""}
      </div>
      ${isAdmin?`<div style="display:flex;flex-direction:column;gap:5px;flex-shrink:0"><button class="btn btn-outline btn-sm" onclick="openEditEvent('${e.id}')">✏️</button><button class="btn btn-danger btn-sm" onclick="deleteEventClick('${e.id}')">✕</button></div>`:""}
    </div>`;
  const up=document.getElementById("upcoming-list"), pa=document.getElementById("past-list");
  if(up) up.innerHTML=upcoming.length?upcoming.map(e=>evCard(e,false)).join(""):`<div class="empty-state"><div class="e-icon">🗓️</div><p>No upcoming events.</p></div>`;
  if(pa) pa.innerHTML=past.length?past.map(e=>evCard(e,true)).join(""):`<div class="empty-state"><div class="e-icon">📖</div><p>No past events yet.</p></div>`;
}
function renderHomeEvents(){
  const el=document.getElementById("home-events"); if(!el) return;
  const upcoming=events.filter(e=>!e.past).slice(0,2);
  el.innerHTML=upcoming.map(e=>`
    <div class="list-item" style="cursor:pointer" onclick="document.querySelector('[data-page=events]').click()">
      <div class="icon icon-gold">📅</div>
      <div class="body"><div class="title">${e.title}</div><div class="meta">${e.date||""} · ${e.venue||""}</div></div>
      <span class="badge ${typeColors[e.type]||"badge-gold"}">${e.type}</span>
    </div>`).join("")||`<div style="color:var(--muted);font-size:13px;padding:8px">No upcoming events.</div>`;
}

// ── ANNOUNCEMENTS ─────────────────────────────────────────────
window.addAnnouncementClick=async()=>{
  if(!isAdmin) return;
  const title=v("an-title"); if(!title){ toast("Enter a title.",true); return; }
  try{
    await addAnnouncement({title,cat:v("an-cat")||"General",body:v("an-body"),date:new Date().toLocaleDateString("en-IN")});
    announcements=await getAnnouncements(); renderAnnouncements(); renderHomeAnnouncements();
    clear("an-title","an-body"); toast("Published!");
  }catch(e){ toast("Error.",true); }
};
window.deleteAnnouncementClick=async(id)=>{
  if(!isAdmin||!confirm("Delete?")) return;
  try{ await deleteAnnouncement(id); announcements=await getAnnouncements(); renderAnnouncements(); renderHomeAnnouncements(); toast("Deleted."); }
  catch(e){ toast("Error.",true); }
};
function renderAnnouncements(){
  const el=document.getElementById("announce-list"); if(!el) return;
  el.innerHTML=announcements.map(a=>`
    <div class="list-item">
      <div class="icon icon-blue">📢</div>
      <div class="body">
        <div class="title">${a.title} <span class="badge ${catColors[a.cat]||"badge-gold"}">${a.cat}</span></div>
        <div class="meta" style="margin-top:4px">${a.body||""}</div>
        <div class="meta" style="margin-top:4px">${a.date||""}</div>
      </div>
      ${isAdmin?`<button class="btn btn-danger btn-sm" onclick="deleteAnnouncementClick('${a.id}')">✕</button>`:""}
    </div>`).join("")||`<div class="empty-state"><div class="e-icon">📢</div><p>No announcements yet.</p></div>`;
}
function renderHomeAnnouncements(){
  const el=document.getElementById("home-announcements"); if(!el) return;
  el.innerHTML=announcements.slice(0,2).map(a=>`
    <div class="list-item" style="cursor:pointer;margin-bottom:8px" onclick="document.querySelector('[data-page=announce]').click()">
      <div class="icon icon-blue">📢</div>
      <div class="body"><div class="title">${a.title}</div><div class="meta">${(a.body||"").slice(0,80)}${(a.body||"").length>80?"…":""}</div></div>
    </div>`).join("")||`<div style="color:var(--muted);font-size:13px;padding:8px">No announcements.</div>`;
}

// ── FORUM ─────────────────────────────────────────────────────
window.addPostClick=async()=>{
  const body=v("f-body"); if(!body){ toast("Write something first.",true); return; }
  try{
    await addPost({author:v("f-author")||currentUser?.email?.split("@")[0]||"Anonymous",tag:v("f-tag")||"General",body,date:new Date().toLocaleDateString("en-IN")});
    posts=await getPosts(); renderForum(); renderStats(); clear("f-body"); toast("Posted!");
  }catch(e){ toast("Error.",true); }
};
window.likePostClick=async(id,n)=>{
  try{ await likePost(id,n); posts=await getPosts(); renderForum(); }catch(e){ toast("Error.",true); }
};
window.deletePostClick=async(id)=>{
  if(!isAdmin||!confirm("Delete?")) return;
  try{ await deletePost(id); posts=await getPosts(); renderForum(); renderStats(); toast("Deleted."); }catch(e){ toast("Error.",true); }
};
function renderForum(){
  const el=document.getElementById("forum-list"); if(!el) return;
  el.innerHTML=posts.map(p=>`
    <div class="forum-post">
      <div class="post-head">
        <div class="avatar">${initials(p.author)}</div>
        <div><div style="font-size:14px;font-weight:500">${p.author}</div><div style="font-size:12px;color:var(--muted)">${p.date||""} · <span class="badge ${tagColors[p.tag]||"badge-gold"}">${p.tag}</span></div></div>
        ${isAdmin?`<button class="btn btn-danger btn-sm" style="margin-left:auto" onclick="deletePostClick('${p.id}')">✕</button>`:""}
      </div>
      <div class="post-body">${p.body}</div>
      <div class="post-footer"><button class="like-btn" onclick="likePostClick('${p.id}',${p.likes||0})">♥ ${p.likes||0}</button></div>
    </div>`).join("")||`<div class="empty-state"><div class="e-icon">💬</div><p>No posts yet.</p></div>`;
}

// ── QUIZ ──────────────────────────────────────────────────────
window.addQuizQuestion=()=>{
  if(!isAdmin) return;
  quizQCount++;
  const qid="q"+quizQCount, div=document.createElement("div");
  div.className="card"; div.style.marginBottom="12px";
  div.innerHTML=`
    <div class="form-row"><label>Question ${quizQCount}</label><input id="${qid}-q" placeholder="Enter question"></div>
    <div class="form-row"><label>Option A</label><input id="${qid}-a" placeholder="Option A"></div>
    <div class="form-row"><label>Option B</label><input id="${qid}-b" placeholder="Option B"></div>
    <div class="form-row"><label>Option C</label><input id="${qid}-c" placeholder="Option C"></div>
    <div class="form-row"><label>Option D</label><input id="${qid}-d" placeholder="Option D"></div>
    <div class="form-row"><label>Correct Answer</label>
      <select id="${qid}-correct"><option value="a">A</option><option value="b">B</option><option value="c">C</option><option value="d">D</option></select>
    </div>`;
  document.getElementById("qz-questions")?.appendChild(div);
};
window.saveQuizClick=async()=>{
  if(!isAdmin){ toast("Only admin can create quizzes.",true); return; }
  const title=v("qz-title"); if(!title){ toast("Add a title!",true); return; }
  const questions=[];
  for(let i=1;i<=quizQCount;i++){
    const qtext=v("q"+i+"-q"); if(!qtext) continue;
    questions.push({q:qtext,a:v("q"+i+"-a"),b:v("q"+i+"-b"),c:v("q"+i+"-c"),d:v("q"+i+"-d"),correct:v("q"+i+"-correct")||"a"});
  }
  if(!questions.length){ toast("Add at least one question!",true); return; }
  try{
    await addQuiz({title,topic:v("qz-topic"),questions,created:new Date().toLocaleDateString("en-IN")});
    quizzes=await getQuizzes(); renderQuizzes();
    clear("qz-title","qz-topic"); document.getElementById("qz-questions").innerHTML=""; quizQCount=0;
    toast("Quiz saved!");
  }catch(e){ toast("Error.",true); }
};
window.openEditQuiz=(id)=>{
  if(!isAdmin) return;
  const qz=quizzes.find(q=>q.id===id); if(!qz) return;
  set("edit-qz-id",id); set("edit-qz-title",qz.title||""); set("edit-qz-topic",qz.topic||"");
  const container=document.getElementById("edit-qz-questions"); container.innerHTML="";
  (qz.questions||[]).forEach((q,i)=>{
    const idx=i+1, div=document.createElement("div");
    div.className="card"; div.style.marginBottom="12px";
    div.innerHTML=`
      <div class="form-row"><label>Question ${idx}</label><input id="eq${idx}-q" value="${q.q||""}"></div>
      <div class="form-row"><label>Option A</label><input id="eq${idx}-a" value="${q.a||""}"></div>
      <div class="form-row"><label>Option B</label><input id="eq${idx}-b" value="${q.b||""}"></div>
      <div class="form-row"><label>Option C</label><input id="eq${idx}-c" value="${q.c||""}"></div>
      <div class="form-row"><label>Option D</label><input id="eq${idx}-d" value="${q.d||""}"></div>
      <div class="form-row"><label>Correct Answer</label>
        <select id="eq${idx}-correct">
          <option value="a"${q.correct==="a"?" selected":""}>A</option><option value="b"${q.correct==="b"?" selected":""}>B</option>
          <option value="c"${q.correct==="c"?" selected":""}>C</option><option value="d"${q.correct==="d"?" selected":""}>D</option>
        </select>
      </div>`;
    container.appendChild(div);
  });
  document.getElementById("edit-quiz-modal").style.display="flex";
};
window.closeEditQuiz=()=>{ document.getElementById("edit-quiz-modal").style.display="none"; };
window.saveEditQuiz=async()=>{
  if(!isAdmin) return;
  const id=v("edit-qz-id"); if(!id) return;
  const qz=quizzes.find(q=>q.id===id);
  const questions=[];
  for(let i=1;i<=(qz?.questions||[]).length;i++){
    const qtext=document.getElementById(`eq${i}-q`)?.value?.trim(); if(!qtext) continue;
    questions.push({q:qtext,a:document.getElementById(`eq${i}-a`)?.value?.trim()||"",b:document.getElementById(`eq${i}-b`)?.value?.trim()||"",c:document.getElementById(`eq${i}-c`)?.value?.trim()||"",d:document.getElementById(`eq${i}-d`)?.value?.trim()||"",correct:document.getElementById(`eq${i}-correct`)?.value||"a"});
  }
  try{
    const {db}=await import("./firebase.js");
    const {doc,updateDoc}=await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
    await updateDoc(doc(db,"quizzes",id),{title:v("edit-qz-title"),topic:v("edit-qz-topic"),questions});
    quizzes=await getQuizzes(); renderQuizzes(); closeEditQuiz(); toast("Quiz updated!");
  }catch(e){ toast("Error updating quiz.",true); console.error(e); }
};
window.deleteQuizClick=async(id)=>{
  if(!isAdmin||!confirm("Delete quiz?")) return;
  try{ await deleteQuiz(id); quizzes=await getQuizzes(); renderQuizzes(); toast("Deleted."); }catch(e){ toast("Error.",true); }
};
window.startQuiz=(id)=>{
  activeQuiz=quizzes.find(q=>q.id===id); if(!activeQuiz) return;
  renderQuizPlayer(0,0);
  document.getElementById("quiz-home").style.display="none";
  document.getElementById("quiz-player").style.display="block";
};
function renderQuizzes(){
  const el=document.getElementById("quiz-list"); if(!el) return;
  el.innerHTML=quizzes.map(qz=>`
    <div class="list-item">
      <div class="icon icon-gold">🧠</div>
      <div class="body"><div class="title">${qz.title}</div><div class="meta">${qz.topic?"📎 "+qz.topic+" · ":""}${qz.questions?.length||0} questions · ${qz.created||""}</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <button class="btn btn-gold btn-sm" onclick="startQuiz('${qz.id}')">▶ Play</button>
        ${isAdmin?`<button class="btn btn-outline btn-sm" onclick="openEditQuiz('${qz.id}')">✏️</button><button class="btn btn-danger btn-sm" onclick="deleteQuizClick('${qz.id}')">✕</button>`:""}
      </div>
    </div>`).join("")||`<div style="color:var(--muted);font-size:13px;padding:4px 0 10px">No quizzes yet.</div>`;
}
function renderQuizPlayer(idx,score){
  const q=activeQuiz, player=document.getElementById("quiz-player"); if(!player) return;
  if(idx>=q.questions.length){
    player.innerHTML=`<div style="text-align:center;padding:20px 0"><div style="font-size:40px;margin-bottom:12px">${score>=q.questions.length*0.7?"🏆":"📚"}</div><div style="font-family:'Space Grotesk',sans-serif;font-size:24px;font-weight:700;color:var(--gold)">${score}/${q.questions.length}</div><div style="color:var(--muted);margin:8px 0 20px;font-size:14px">${score>=q.questions.length*0.7?"Excellent work!":"Keep studying!"}</div><button class="btn btn-gold" onclick="document.getElementById('quiz-home').style.display='block';document.getElementById('quiz-player').style.display='none'">Back to Quizzes</button></div>`;
    return;
  }
  const curr=q.questions[idx], pct=Math.round((idx/q.questions.length)*100);
  player.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><div class="section-label" style="margin:0">${q.title}</div><div style="font-size:12px;color:var(--muted)">Q${idx+1}/${q.questions.length}</div></div>
    <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
    <div style="font-size:16px;font-weight:500;margin-bottom:18px;line-height:1.5">${curr.q}</div>
    ${["a","b","c","d"].filter(opt=>curr[opt]).map(opt=>`<button class="quiz-opt" onclick="answerQuiz(${idx},${score},'${opt}','${curr.correct}')"><b style="opacity:0.5;margin-right:8px">${opt.toUpperCase()}</b>${curr[opt]}</button>`).join("")}`;
}
window.answerQuiz=(idx,score,chosen,correct)=>{
  const btns=document.querySelectorAll("#quiz-player .quiz-opt"), opts=["a","b","c","d"].filter((_,i)=>btns[i]);
  btns.forEach((b,i)=>{ b.disabled=true; if(opts[i]===correct) b.classList.add("correct"); else if(opts[i]===chosen) b.classList.add("wrong"); });
  setTimeout(()=>renderQuizPlayer(idx+1,chosen===correct?score+1:score),900);
};

// ── ATTENDANCE ────────────────────────────────────────────────
function renderAttendanceEventSelect(){ const sel=document.getElementById("att-event"); if(!sel) return; sel.innerHTML=`<option value="">-- Select Event --</option>`+events.map(e=>`<option value="${e.id}">${e.title} (${e.date||""})</option>`).join(""); }
function renderAttendanceMemberSelect(){ const el=document.getElementById("att-members"); if(!el) return; if(!members.length){ el.innerHTML=`<div style="color:var(--muted);font-size:13px">Add members first.</div>`; return; } el.innerHTML=members.map(m=>`<label style="display:flex;align-items:center;gap:10px;padding:8px;background:var(--dark3);border-radius:10px;margin-bottom:6px;cursor:pointer"><input type="checkbox" value="${m.id}" style="width:16px;height:16px;accent-color:var(--gold)"><div class="avatar" style="width:28px;height:28px;font-size:11px">${initials(m.name)}</div><div><div style="font-size:14px">${m.name}</div><div style="font-size:11px;color:var(--muted)">${m.role} · ${m.year}</div></div></label>`).join(""); }
window.markAllPresent=()=>{ document.querySelectorAll("#att-members input[type=checkbox]").forEach(cb=>cb.checked=true); };
window.clearAll=()=>{ document.querySelectorAll("#att-members input[type=checkbox]").forEach(cb=>cb.checked=false); };
window.saveAttendanceClick=async()=>{
  if(!isAdmin){ toast("Only admin can mark attendance.",true); return; }
  const eventId=v("att-event"), date=v("att-date");
  if(!eventId){ toast("Select an event.",true); return; }
  if(!date){ toast("Select a date.",true); return; }
  const presentIds=[...document.querySelectorAll("#att-members input[type=checkbox]:checked")].map(cb=>cb.value);
  const event=events.find(e=>e.id===eventId);
  try{ await saveAttendance(eventId,event?.title||"",date,presentIds); allAttendance=await getAllAttendance(); renderAttendancePage(); toast(`Saved! ${presentIds.length}/${members.length} present`); }
  catch(e){ toast("Error.",true); console.error(e); }
};
function renderAttendancePage(){
  renderAttendanceEventSelect(); renderAttendanceMemberSelect();
  const di=document.getElementById("att-date"); if(di&&!di.value) di.value=new Date().toISOString().split("T")[0];
  const histEl=document.getElementById("att-history"); if(!histEl) return;
  if(!allAttendance.length){ histEl.innerHTML=`<div class="empty-state"><div class="e-icon">📋</div><p>No records yet.</p></div>`; return; }
  histEl.innerHTML=[...allAttendance].sort((a,b)=>a.date<b.date?1:-1).map(rec=>{
    const pc=rec.presentIds?.length||0, tc=members.length, pct=tc?Math.round((pc/tc)*100):0;
    const color=pct>=75?"var(--green)":pct>=50?"var(--gold)":"var(--red)";
    const names=(rec.presentIds||[]).map(id=>members.find(m=>m.id===id)?.name).filter(Boolean).join(", ");
    return `<div class="card" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div><div style="font-size:14px;font-weight:500">${rec.eventTitle||"Event"}</div><div style="font-size:12px;color:var(--muted)">${rec.date}</div></div><div style="text-align:right"><div style="font-size:18px;font-weight:700;color:${color}">${pct}%</div><div style="font-size:11px;color:var(--muted)">${pc}/${tc}</div></div></div><div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${color}"></div></div>${names?`<div style="font-size:12px;color:var(--muted);margin-top:8px">Present: ${names}</div>`:""}</div>`;
  }).join("");
  const sumEl=document.getElementById("att-summary");
  if(sumEl&&allAttendance.length>0){
    const avg=allAttendance.reduce((s,r)=>s+(members.length?((r.presentIds?.length||0)/members.length)*100:0),0)/allAttendance.length;
    sumEl.innerHTML=`<div class="stats-row" style="margin-bottom:14px"><div class="stat-box"><div class="stat-num" style="font-size:20px">${allAttendance.length}</div><div class="stat-lbl">Sessions</div></div><div class="stat-box"><div class="stat-num" style="font-size:20px;color:${avg>=75?"var(--green)":"var(--gold)"}">${Math.round(avg)}%</div><div class="stat-lbl">Avg</div></div><div class="stat-box"><div class="stat-num" style="font-size:20px">${members.length}</div><div class="stat-lbl">Members</div></div></div>`;
  }
}
