// Los borradores se guardan separados de los votos. No contienen códigos en almacenamiento local.
let draftVersion=0,draftBaseUpdates=-1,draftDirty=false,draftSaving=null,draftMessage='';
function initSavedDraft(data){
 draftVersion=data.draft_version??0;draftBaseUpdates=data.record?.updates??-1;draftDirty=false;
 draft={...(data.draft??{})};editing=!data.record||data.draft!==null&&data.draft!==undefined;
 draftMessage=data.draft?'💾 Avance recuperado. Todavía no has enviado estos cambios.':'El avance se guarda automáticamente. Solo cuenta como voto cuando envías tu papeleta.';
}
function renderDraftStatus(){const node=document.getElementById('draft-save-status');if(node)node.textContent=draftMessage;const retry=document.getElementById('draft-retry');if(retry)retry.hidden=!draftDirty||!!draftSaving}
function draftChanged(){draftDirty=true;flushDraft()}
async function flushDraft(){
 if(draftSaving)return draftSaving;
 if(!draftDirty)return true;
 if(!code||!editing||state?.closed)return false;
 const sessionCode=code;
 draftSaving=(async()=>{
  while(draftDirty){
   const values={...draft};draftDirty=false;draftMessage='💾 Guardando avance…';renderDraftStatus();
   try{
    const result=await api('draft',{code:sessionCode,assignments:values,base_updates:draftBaseUpdates,version:draftVersion});
    if(code!==sessionCode)return false;
    draftVersion=result.version;state.draft={...values};state.draft_version=draftVersion;
    draftMessage=`💾 Avance guardado · ${Object.keys(values).length} de 18. Aún no enviado.`;renderDraftStatus();
   }catch(e){draftDirty=true;draftMessage='⚠️ Avance sin guardar. '+e.message;renderDraftStatus();return false}
  }
  return true;
 })();
 try{return await draftSaving}finally{draftSaving=null;renderDraftStatus()}
}
window.addEventListener('online',()=>{if(draftDirty)flushDraft()});
window.addEventListener('beforeunload',e=>{if(draftDirty||draftSaving){e.preventDefault();e.returnValue=''}});
