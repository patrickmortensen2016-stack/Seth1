const $=s=>document.querySelector(s);
let mode='chat', attachment=null, busy=false;
const modes={
 chat:{label:'Chat',instruction:'Be a helpful, friendly creative assistant. Answer clearly and adapt to the request.'},
 music:{label:'Music',instruction:'Act as a music-writing studio. Help create original music concepts. Provide a title, genre, mood, tempo suggestion, original lyrics when suitable, arrangement/instrument ideas, and a detailed prompt for a music-generation tool. Do not claim to render or play an audio file.'},
 image:{label:'Image ideas',instruction:'Act as an image-prompt creator. Return a polished, detailed image-generation prompt with subject, composition, lighting, style, colours and negative prompt. Do not claim to render an image.'},
 code:{label:'Code',instruction:'Act as an expert coding assistant. Produce working, well-structured code, explain where it goes, and include practical setup instructions. Use fenced code blocks.'},
 story:{label:'Stories',instruction:'Act as a creative writing partner. Create original, engaging stories with vivid but age-appropriate details.'}
};
const messages=$('#messages');
function addMessage(who,text){const row=document.createElement('div');row.className='message '+who;const avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=who==='assistant'?'✦':'Y';const bubble=document.createElement('div');bubble.className='bubble';bubble.textContent=text;row.append(avatar,bubble);messages.append(row);messages.scrollTop=messages.scrollHeight;return bubble}
function setMode(next){mode=next;document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));$('#promptInput').placeholder=({chat:'Ask Seth anything...',music:'Describe the song you want to create...',image:'Describe the image you want to imagine...',code:'What do you want to build or code?',story:'What kind of story should Seth write?'})[mode];$('#speechBubble').textContent=({chat:'Hi! How are you?',music:'Let’s make a beat! ♫',image:'Picture this…',code:'Let’s build it!',story:'Once upon a time…'})[mode]}
document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('#musicQuick').addEventListener('click',()=>setMode('music'));
$('#settingsBtn').onclick=()=>{$('#settingsModal').hidden=false;$('#apiKey').value=localStorage.getItem('anythingai_key')||'';$('#modelSelect').value=localStorage.getItem('anythingai_model')||'gemini-2.5-flash'};
$('#closeSettings').onclick=()=>$('#settingsModal').hidden=true;
$('#settingsModal').addEventListener('click',e=>{if(e.target===$('#settingsModal'))$('#settingsModal').hidden=true});
$('#toggleKey').onclick=()=>{const i=$('#apiKey');i.type=i.type==='password'?'text':'password';$('#toggleKey').textContent=i.type==='password'?'Show':'Hide'};
function updateStatus(){const ok=!!localStorage.getItem('anythingai_key');$('#connectionLabel').textContent=ok?'Connected':'Not connected';$('.status').classList.toggle('connected',ok)}
$('#saveSettings').onclick=()=>{const key=$('#apiKey').value.trim();if(!key){alert('Paste your Google AI Studio API key first.');return}localStorage.setItem('anythingai_key',key);localStorage.setItem('anythingai_model',$('#modelSelect').value);updateStatus();$('#settingsModal').hidden=true;addMessage('assistant','Connected! I’m ready. What shall we create? ✦')};
$('#fileInput').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;attachment={file:f};if(f.type.startsWith('image/')){attachment.base64=await fileToBase64(f);attachment.mime=f.type}else if(f.size<150000){attachment.text=await f.text()}else{attachment.text='[File attached: '+f.name+'. This file type is not read as text in this version.]'}$('#attachmentPreview').textContent='Attached: '+f.name+'  ×';$('#attachmentPreview').classList.add('show');$('#attachmentPreview').onclick=()=>{attachment=null;$('#attachmentPreview').classList.remove('show');$('#fileInput').value=''}});
function fileToBase64(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(file)})}
function formatPrompt(userText){return `You are Seth, the friendly creative assistant inside Anything AI. ${modes[mode].instruction}\n\nUser request: ${userText}`;}
async function send(){if(busy)return;const input=$('#promptInput'),text=input.value.trim();if(!text&&!attachment)return;const key=localStorage.getItem('anythingai_key');if(!key){$('#settingsModal').hidden=false;addMessage('assistant','Before I can create that, connect your Google AI Studio API key in Settings.');return}
const userText=text||'Please inspect the attached file and help me with it.';addMessage('user',userText+(attachment?'\n📎 '+attachment.file.name:''));input.value='';busy=true;$('#sendBtn').disabled=true;const wait=addMessage('assistant','Seth is thinking… ✦');
try{
 const parts=[{text:formatPrompt(userText)}];
 if(attachment?.base64)parts.push({inline_data:{mime_type:attachment.mime,data:attachment.base64}});
 else if(attachment?.text)parts.push({text:'Attached file content:\n'+attachment.text.slice(0,30000)});
 const model=localStorage.getItem('anythingai_model')||'gemini-2.5-flash';
 const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{temperature:0.85,maxOutputTokens:4096}})});
 const data=await response.json();if(!response.ok)throw new Error(data.error?.message||'Request failed ('+response.status+')');
 const answer=data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('\n').trim();if(!answer)throw new Error('The AI returned an empty response. Try again.');
 wait.textContent=answer;
}catch(err){wait.textContent='I couldn’t finish that request: '+err.message+'\n\nCheck your API key, model selection and internet connection, then try again.'}
finally{busy=false;$('#sendBtn').disabled=false;attachment=null;$('#attachmentPreview').classList.remove('show');$('#fileInput').value='';messages.scrollTop=messages.scrollHeight}
}
$('#sendBtn').onclick=send;$('#promptInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
$('#clearBtn').onclick=()=>{messages.innerHTML='';addMessage('assistant','Fresh start! What are we making next? ✦')};
updateStatus();setMode('chat');
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
