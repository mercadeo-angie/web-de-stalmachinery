(() => {
  const byId = id => document.getElementById(id);
  const labels = JSON.parse(byId('admin-labels').textContent);
  const lang = document.documentElement.lang;
  const languageCodes = Array.from(document.querySelectorAll('[data-locale]'), fieldset => fieldset.dataset.locale);
  const activeCopy = item => item.locales[lang] || item.locales.en;
  const api = '/api/admin/equipment';
  const editor = byId('editor'), form = byId('equipment-form'), confirmDelete=byId('delete-dialog');
  let items = JSON.parse(byId('catalog-data').textContent);
  let editing, deleting, photos = [], replaceIndex = -1, busy = false;
  const objectURLs = new Set();

  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(text, className, action) {
    const n = node('button', className, text);
    n.type = 'button';
    n.addEventListener('click', action);
    return n;
  }
  function message(code) { return labels.errors[code] || labels.errors.unavailable; }
  async function request(url, options) {
    const response = await fetch(url, options);
    let data;
    try { data=await response.json(); } catch { throw new Error('unavailable'); }
    if (!response.ok) throw new Error(data.error || 'unavailable');
    return data;
  }
  function draw() {
    byId('count-models').textContent=items.length;
    byId('count-photos').textContent=items.reduce((n,item)=>n+item.images.length,0);
    byId('count-specs').textContent=items.reduce((n,item)=>n+item.specs.length,0);
    const query=byId('search').value.trim().toLocaleLowerCase(lang);
    const filtered=items.filter(item=>[item.model,...Object.values(item.locales).map(copy=>copy.name),activeCopy(item).type].join(' ').toLocaleLowerCase(lang).includes(query));
    const rows=byId('rows');
    rows.replaceChildren();
    for (const item of filtered) {
      const row=node('tr'), cell=node('td'), product=node('div','row-product');
      const image=node('img','thumb'); image.alt=''; image.src=item.images[0]?.url || '/stal-logo.png';
      const title=node('div');title.append(node('strong','',item.model),node('small','',activeCopy(item).name));
      product.append(image,title);cell.append(product);
      const actionCell=node('td'), actions=node('div','row-actions');
      const edit=button(labels.edit,'btn light',()=>openEditor(item));
      const remove=button(labels.remove,'text-button delete',()=>openDelete(item));
      edit.setAttribute('aria-label',labels.edit+' '+item.model);
      remove.setAttribute('aria-label',labels.remove+' '+item.model);
      actions.append(edit,remove);actionCell.append(actions);
      row.append(cell,node('td','numeric',item.images.length),node('td','numeric',item.specs.length),actionCell);
      rows.append(row);
    }
    byId('empty').textContent=items.length ? labels.noMatch : labels.none;
    byId('empty').hidden=filtered.length>0;
  }
  function photoPicker(index=-1) {
    replaceIndex=index;
    const input=byId('files');input.multiple=index<0;input.value='';input.click();
  }
  function drawPhotos() {
    const box=byId('gallery');box.replaceChildren();
    photos.forEach((photo,index)=>{
      const tile=node('div','photo'), image=node('img');image.src=photo.preview||photo.url;image.alt='';
      const options=node('div','photo-actions');
      const cover=index===0?node('span','cover-label',labels.cover):button(labels.makeCover,'',()=>{
        photos.splice(index,1); photos.unshift(photo); drawPhotos();
      });
      options.append(button(labels.replace,'',()=>photoPicker(index)),button(labels.removePhoto,'',()=>{
        photos.splice(index,1);drawPhotos();
      }));
      tile.append(image,cover,options);box.append(tile);
    });
    byId('pick').disabled=photos.length>=8;
  }
  byId('files').addEventListener('change',event=>{
    byId('form-error').textContent='';
    const files=[...event.target.files];
    if (!files.length) return;
    if (files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type))) {
      byId('form-error').textContent=message('invalid_image');return;
    }
    if (files.some(f=>f.size>5*1024*1024)) {byId('form-error').textContent=message('too_large');return;}
    if (photos.length+files.length-(replaceIndex>=0?1:0)>8) {byId('form-error').textContent=message('images');return;}
    const selected=files.map(file=>{
      const preview=URL.createObjectURL(file);objectURLs.add(preview);
      return {file,preview,upload:'file-'+crypto.randomUUID()};
    });
    if (replaceIndex>=0) photos.splice(replaceIndex,1,selected[0]); else photos.push(...selected);
    drawPhotos();
  });
  function addSpec(spec={}) {
    const row=node('div','spec-row'), fields=node('div','spec-fields');
    if (editing?.specs.some(field => field.section)) {
      const group=byId('spec-section').content.cloneNode(true);
      group.querySelector('select').value=spec.section || '';
      fields.append(group);
    }
    for (const code of languageCodes) {
      for (const key of ['name','value']) {
        const label=node('label','',(key==='name'?labels.specName:labels.specValue)+' · '+code.toUpperCase());
        const input=node('input');input.dataset.lang=code;input.lang=code;input.dataset.field=key;
        input.maxLength=key==='name'?120:350;input.required=true;input.value=spec[code]?.[key]||'';
        label.append(input);fields.append(label);
      }
    }
    row.append(fields,button(labels.removeSpec,'text-button delete',()=>row.remove()));byId('specs').append(row);
  }
  function openEditor(item=null) {
    editing=item; form.reset(); byId('form-error').textContent='';
    byId('editor-title').textContent=item?labels.formEdit:labels.formAdd;
    byId('save').textContent=item?labels.save:labels.create;
    byId('model').value=item?.model||'';
    byId('category').value=item?.category||'';
    for (const field of form.querySelectorAll('[data-key]')) {
      const value=item?.locales[field.dataset.lang]?.[field.dataset.key];
      field.value=Array.isArray(value)?value.join('\n'):value||'';
    }
    form.querySelectorAll('details').forEach(details=>details.open=false);
    photos=(item?.images||[]).map(image=>({...image}));drawPhotos();
    byId('specs').replaceChildren();(item?.specs||[]).forEach(addSpec);
    editor.showModal();editor.scrollTop=0;byId('model').focus({preventScroll:true});
  }
  function openDelete(item) {
    deleting=item;byId('delete-name').textContent=item.model+' · '+activeCopy(item).name;
    byId('delete-error').textContent='';confirmDelete.showModal();
  }
  function setBusy(value) {
    busy=value;byId('save').disabled=value;byId('delete-confirm').disabled=value;
    for (const b of document.querySelectorAll('[data-close]')) b.disabled=value;
  }
  editor.addEventListener('close',()=>{for(const url of objectURLs)URL.revokeObjectURL(url);objectURLs.clear();});
  for(const dialog of [editor,confirmDelete]) dialog.addEventListener('cancel',evt=>{if(busy)evt.preventDefault();});
  for(const b of document.querySelectorAll('[data-close]')) b.addEventListener('click',()=>{if(!busy)b.closest('dialog').close();});
  byId('new').addEventListener('click',()=>openEditor());
  byId('pick').addEventListener('click',()=>photoPicker());
  byId('add-spec').addEventListener('click',()=>{if(byId('specs').children.length < Number(byId('specs').dataset.limit))addSpec();});
  byId('search').addEventListener('input',draw);
  byId('refresh').addEventListener('click',async()=>{
    try{const data=await request(api);items=data.items;draw();byId('status').textContent='';}
    catch(error){byId('status').textContent=message(error.message);}
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy)return;
    const errorBox=byId('form-error');errorBox.textContent='';
    if(!photos.length && editing?.images.length!==0){errorBox.textContent=message('images');return;}
    const body=new FormData();
    const locales=Object.fromEntries(languageCodes.map(code=>[code,{}]));
    for(const field of form.querySelectorAll('[data-key]')) locales[field.dataset.lang][field.dataset.key]=field.value.trim();
    const specs=Array.from(byId('specs').children,row=>{
      const spec=Object.fromEntries(languageCodes.map(code=>[code,{}]));
      const group=row.querySelector('select');
      if (group) spec.section=group.value;
      for(const field of row.querySelectorAll('input')) spec[field.dataset.lang][field.dataset.field]=field.value.trim();
      return spec;
    });
    const images=photos.map(p=>{
      if(!p.file)return {url:p.url};
      body.append(p.upload,p.file);return {upload:p.upload};
    });
    body.set('record',JSON.stringify({model:byId('model').value.trim(),category:byId('category').value,locales,specs,images}));
    const existing=editing;
    setBusy(true);byId('save').textContent=labels.saving;
    try{
      const {item}=await request(existing?api+'/'+existing.id:api,{
        method:existing?'PUT':'POST',body,headers:existing?{'If-Match':'"'+existing.revision+'"'}:{}
      });
      items=existing?items.map(old=>old.id===item.id?item:old):[...items,item];
      byId('search').value='';draw();editor.close();byId('status').textContent=existing?labels.saved:labels.created;
    }catch(error){errorBox.textContent=message(error.message);}
    finally{setBusy(false);byId('save').textContent=existing?labels.save:labels.create;}
  });
  byId('delete-confirm').addEventListener('click',async()=>{
    if(busy||!deleting)return;
    setBusy(true);const item=deleting;
    try{
      await request(api+'/'+item.id,{method:'DELETE',headers:{'If-Match':'"'+item.revision+'"'}});
      items=items.filter(i=>i.id!==item.id);draw();confirmDelete.close();byId('status').textContent=labels.deleted;
    }catch(error){byId('delete-error').textContent=message(error.message);}
    finally{setBusy(false);}
  });
  draw();
})();
