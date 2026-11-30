import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
const URL='https://zazhkyiefnrkolfilqhk.supabase.co';
const KEY='sb_publishable_tySzg_Fjq_oZ3KnTVm9gZA_Y9G4d4fi';
const sb=createClient(URL,KEY);
const API=URL+'/functions/v1/afterglow-api';
const $=s=>document.querySelector(s);
const loginPanel=$('#login-panel'),workspace=$('#workspace'),notice=$('#notice'),status=$('#status');
let session=null;
function say(message,kind=''){notice.className=kind==='error'?'admin-error':kind==='success'?'admin-success':'admin-note';notice.textContent=message}
async function api(path,options={}){const token=session?.access_token;if(!token)throw new Error('Sesi login tidak tersedia.');const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);try{const res=await fetch(API+path,{...options,signal:controller.signal,headers:{'Content-Type':'application/json','apikey':KEY,'Authorization':'Bearer '+token,...(options.headers||{})}});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error?.message||'Request gagal ('+res.status+')');return data}finally{clearTimeout(timer)}}
async function updateSession(s){session=s;const logged=!!s;loginPanel.classList.toggle('hidden',logged);workspace.classList.toggle('hidden',!logged);if(logged){$('#whoami').textContent='Login: '+(s.user.email||'admin');await refreshAll()}}
$('#login-form').addEventListener('submit',async e=>{e.preventDefault();say('Memeriksa akun…');const f=new FormData(e.currentTarget);const {data,error}=await sb.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(error){say(error.message,'error');return}await updateSession(data.session);if(data.session)say('Login berhasil.','success')});
$('#logout').addEventListener('click',async()=>{await sb.auth.signOut();session=null;await updateSession(null);say('Sudah keluar.')});
$('#refresh').addEventListener('click',()=>refreshAll().catch(e=>say(e.message,'error')));
async function refreshAll(){
 status.textContent='Memuat data panel…';
 status.className='admin-note';
 const jobs=[
  {key:'overview',path:'/admin/overview',target:$('#stats')},
  {key:'articles',path:'/admin/articles',target:$('#articles')},
  {key:'tickets',path:'/admin/tickets',target:$('#tickets')},
  {key:'reviews',path:'/admin/reviews',target:$('#review-moderation')},
  {key:'chats',path:'/admin/nindy/chats',target:$('#nindy-chats')}
 ];
 const results=await Promise.allSettled(jobs.map(job=>api(job.path)));
 const data={};const failed=[];
 results.forEach((result,index)=>{
  const job=jobs[index];
  if(result.status==='fulfilled')data[job.key]=result.value?.data??[];
  else{
   failed.push(job.key);data[job.key]=null;
   if(job.target){
    job.target.replaceChildren();
    const note=document.createElement('p');
    note.className='admin-error';
    note.textContent='Tidak dapat memuat bagian ini: '+(result.reason?.message||'endpoint belum tersedia');
    job.target.append(note);
   }
  }
 });
 if(data.overview!==null){
  const d=data.overview||{};
  $('#stats').innerHTML=[['Rilis',d.releases],['Artikel',d.articles],['Tiket',d.tickets],['Event trafik',d.trafficEvents],['Ulasan menunggu',d.reviewsPending],['Pesan Nindy',d.nindyMessages]].map(([k,v])=>'<div class="admin-stat"><span>'+k+'</span><strong>'+Number(v||0).toLocaleString('id-ID')+'</strong></div>').join('');
 }else $('#stats').replaceChildren();
 if(data.articles!==null)renderArticles(data.articles);
 if(data.tickets!==null)renderTickets(data.tickets);
 if(data.reviews!==null)renderReviews(data.reviews);
 if(data.chats!==null)renderChats(data.chats);
 status.textContent=failed.length?'Panel aktif sebagian. Bagian gagal: '+failed.join(', ')+'. Bagian lain tetap bisa digunakan.':'Semua data panel berhasil dimuat.';
 status.className=failed.length?'admin-error':'admin-success';
}
function renderArticles(rows){const root=$('#articles');root.replaceChildren();if(!rows.length){root.textContent='Belum ada artikel.';return}for(const a of rows){const item=document.createElement('div');item.className='admin-item';const label=document.createElement('div');label.textContent=a.title+' · '+a.status;const actions=document.createElement('div');actions.className='admin-row';const toggle=document.createElement('button');toggle.className='btn secondary';toggle.textContent=a.status==='published'?'Jadikan draft':'Publikasikan';toggle.onclick=async()=>{try{await api('/admin/articles/'+a.id,{method:'PATCH',body:JSON.stringify({status:a.status==='published'?'draft':'published'})});say('Status artikel diperbarui.','success');await refreshAll()}catch(e){say(e.message,'error')}};const del=document.createElement('button');del.className='btn secondary';del.textContent='Hapus';del.onclick=async()=>{if(!confirm('Hapus artikel ini?'))return;try{await api('/admin/articles/'+a.id,{method:'DELETE'});say('Artikel dihapus.','success');await refreshAll()}catch(e){say(e.message,'error')}};actions.append(toggle,del);item.append(label,actions);root.append(item)}}
function renderTickets(rows){const root=$('#tickets');root.replaceChildren();if(!rows.length){root.textContent='Belum ada tiket.';return}for(const t of rows){const item=document.createElement('div');item.className='admin-item';const info=document.createElement('div');info.style.flex='1';const title=document.createElement('strong');title.textContent='#'+t.ticket_number+' · '+t.subject;const detail=document.createElement('p');detail.textContent=(t.requester_name||'Pengguna')+' · '+t.requester_email+' · '+t.status;const msg=document.createElement('p');msg.textContent=t.initial_message;msg.className='admin-note';info.append(title,detail,msg);const select=document.createElement('select');select.setAttribute('aria-label','Status tiket '+t.ticket_number);for(const [v,l] of [['open','Open'],['in_progress','Diproses'],['waiting_user','Menunggu pengguna'],['resolved','Selesai'],['closed','Ditutup']]){const op=document.createElement('option');op.value=v;op.textContent=l;select.append(op)}select.value=t.status;select.onchange=async()=>{try{await api('/admin/tickets/'+t.id,{method:'PATCH',body:JSON.stringify({status:select.value})});say('Status tiket diperbarui.','success')}catch(e){say(e.message,'error')}};item.append(info,select);root.append(item)}}
function renderReviews(rows){const root=$('#review-moderation');root.replaceChildren();if(!rows.length){root.textContent='Belum ada ulasan masuk.';return}for(const review of rows){const item=document.createElement('article');item.className='admin-item admin-review';const title=document.createElement('strong');title.textContent=(review.device_model||review.display_name||'Pengguna')+' · '+'★'.repeat(Number(review.rating)||0)+' · '+review.status;const body=document.createElement('p');body.textContent=review.review_text||'';const date=document.createElement('small');date.className='admin-note';date.textContent=review.created_at?new Date(review.created_at).toLocaleString('id-ID'):'';const controls=document.createElement('div');controls.className='admin-row';const state=document.createElement('select');state.setAttribute('aria-label','Status ulasan');for(const [value,label] of [['pending','Menunggu'],['published','Publikasikan'],['hidden','Sembunyikan']]){const option=document.createElement('option');option.value=value;option.textContent=label;state.append(option)}state.value=review.status||'pending';const reply=document.createElement('textarea');reply.maxLength=1000;reply.placeholder='Balasan resmi Afterglow (opsional)…';reply.value=review.dev_reply||'';const save=document.createElement('button');save.type='button';save.className='btn';save.textContent='Simpan moderasi';save.onclick=async()=>{save.disabled=true;try{await api('/admin/reviews/'+review.id,{method:'PATCH',body:JSON.stringify({status:state.value,dev_reply:reply.value.trim()})});say('Moderasi dan balasan ulasan disimpan.','success');await refreshAll()}catch(e){say(e.message,'error')}finally{save.disabled=false}};controls.append(state,save);item.append(title,date,body,reply,controls);root.append(item)}}
function renderChats(rows){const root=$('#nindy-chats');root.replaceChildren();if(!rows.length){root.textContent='Belum ada percakapan Nindy yang tersimpan.';return}const groups=new Map();for(const row of [...rows].reverse()){if(!groups.has(row.session_id))groups.set(row.session_id,[]);groups.get(row.session_id).push(row)}for(const [sessionId,messages] of [...groups.entries()].reverse()){const item=document.createElement('article');item.className='admin-item';const content=document.createElement('div');content.style.flex='1';const heading=document.createElement('strong');heading.textContent='Percakapan · '+messages.length+' pesan';content.append(heading);for(const msg of messages.slice(-6)){const line=document.createElement('p');line.textContent=(msg.role==='user'?'Pengguna: ':'Nindy: ')+(msg.message||'');content.append(line)}const clear=document.createElement('button');clear.type='button';clear.className='btn secondary';clear.textContent='Hapus riwayat';clear.onclick=async()=>{if(!confirm('Hapus riwayat percakapan ini?'))return;try{await api('/admin/nindy/chats/'+sessionId,{method:'DELETE'});say('Riwayat percakapan dihapus.','success');await refreshAll()}catch(e){say(e.message,'error')}};item.append(content,clear);root.append(item)}}
$('#article-form').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const payload={title:f.get('title'),slug:f.get('slug'),excerpt:f.get('excerpt'),body_md:f.get('body_md'),tags:String(f.get('tags')||'').split(',').map(x=>x.trim()).filter(Boolean),status:f.get('status')};try{await api('/admin/articles',{method:'POST',body:JSON.stringify(payload)});e.currentTarget.reset();say('Artikel tersimpan.','success');await refreshAll()}catch(e){say(e.message,'error')}});
$('#release-form').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget),file=f.get('file');if(!(file instanceof File)||!file.size){say('Pilih file APK/AAB dulu.','error');return}if(file.size>95*1024*1024){say('Ukuran file maksimal 95 MB untuk pemeriksaan aman.','error');return}say('Membuat link upload aman…');try{const signed=await api('/admin/releases/upload-url',{method:'POST',body:JSON.stringify({version:f.get('version'),filename:file.name})});const {error:uploadError}=await sb.storage.from(signed.data.bucket).uploadToSignedUrl(signed.data.path,signed.data.token,file,{contentType:file.type||'application/octet-stream'});if(uploadError)throw uploadError;say('Memeriksa struktur APK/AAB dan menghitung SHA-256 di server…');const verified=await api('/admin/releases/verify',{method:'POST',body:JSON.stringify({version:f.get('version'),filename:file.name,path:signed.data.path})});const saved=await api('/admin/releases',{method:'POST',body:JSON.stringify({version:f.get('version'),title:f.get('title'),channel:f.get('channel'),platform:f.get('platform'),release_notes_md:f.get('release_notes_md'),download_url:verified.data.storage_path,sha256:verified.data.sha256,file_size_bytes:verified.data.file_size_bytes,status:f.get('publish')?'published':'draft'})});e.currentTarget.reset();say('File berhasil diunggah. Rilis '+saved.data.version+' tersimpan sebagai '+saved.data.status+'.','success');await refreshAll()}catch(e){say('Upload gagal: '+e.message,'error')}});
const {data:{session:initial}}=await sb.auth.getSession();if(initial)await updateSession(initial);sb.auth.onAuthStateChange((_event,s)=>{if(s&&s.access_token)updateSession(s)});
