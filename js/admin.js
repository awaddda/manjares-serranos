/* Panel de administración de Manjares Serranos.
   Lee y guarda js/productos.js y js/puntos.js en el repositorio de GitHub; Vercel publica solo cada cambio.
   Con ?demo en la dirección se abre en modo de prueba: usa los archivos locales y no publica nada. */
(function(){
    var REPO='awaddda/manjares-serranos',BRANCH='main',API='https://api.github.com/repos/'+REPO+'/contents/';
    var FILES={productos:'js/productos.js',puntos:'js/puntos.js'};
    var HEAD={
        productos:'/* Productos del sitio. Este archivo lo edita el panel de administración (admin.html).\n   Si lo cambiás a mano, respetá el formato: comillas dobles y comas entre elementos. */\nwindow.PRODUCTOS = ',
        puntos:'/* Puntos de venta de "Dónde comprar". Este archivo lo edita el panel de administración (admin.html).\n   Si lo cambiás a mano, respetá el formato: comillas dobles y comas entre elementos.\n   aprox: true quiere decir que el punto del mapa es aproximado. */\nwindow.PUNTOS = '
    };
    var DEMO=/[?&]demo\b/.test(location.search);
    var KEY='ms-admin-token';
    var store={get:function(){try{return localStorage.getItem(KEY)}catch(e){return null}},
               set:function(v){try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch(e){}}};

    var token=store.get();
    var S={productos:null,puntos:null,sha:{},dirty:{productos:false,puntos:false},uploads:{},previews:{}};

    var $=function(s){return document.querySelector(s)};
    var h=function(tag,props){
        var e=document.createElement(tag);
        if(props)Object.keys(props).forEach(function(k){
            if(k==='text')e.textContent=props[k];
            else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),props[k]);
            else if(k==='class')e.className=props[k];
            else e.setAttribute(k,props[k]);
        });
        for(var i=2;i<arguments.length;i++){var c=arguments[i];if(c==null||c===false)continue;e.appendChild(typeof c==='string'?document.createTextNode(c):c)}
        return e;
    };
    var norm=function(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim()};
    var slug=function(s){return norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'producto'};
    var fullName=function(p){return [p.nombre,p.variante,p.envase?p.envase.toLowerCase():''].filter(Boolean).join(' ')};
    var src=function(path){return S.previews[path]||path};

    /* ---------- Texto ↔ base64 (GitHub guarda los archivos en base64) ---------- */
    var toB64=function(str){
        var bytes=new TextEncoder().encode(str),bin='';
        for(var i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
        return btoa(bin);
    };
    var fromB64=function(b64){
        var bin=atob(b64.replace(/\s/g,'')),bytes=new Uint8Array(bin.length);
        for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
        return new TextDecoder().decode(bytes);
    };
    var parseData=function(text){
        var start=text.indexOf('=',text.indexOf('window.'))+1,end=text.lastIndexOf(';');
        return JSON.parse(text.slice(start,end));
    };
    var serialize=function(kind){
        if(kind==='productos')return HEAD.productos+JSON.stringify(S.productos,null,2)+';\n';
        var keys=['nombre','direccion','localidad','provincia','lat','lng','aprox','horario','telefono','tipo'];
        var rows=S.puntos.map(function(p){
            var o={};keys.forEach(function(k){if(p[k]!==undefined&&p[k]!==''&&p[k]!==false&&p[k]!==null)o[k]=p[k]});
            return '    '+JSON.stringify(o);
        });
        return HEAD.puntos+'[\n'+rows.join(',\n')+'\n];\n';
    };

    /* ---------- GitHub ---------- */
    var gh=function(path,opts){
        opts=opts||{};
        var url=API+path+(opts.method?'':'?ref='+BRANCH+'&_='+Date.now());
        return fetch(url,{method:opts.method||'GET',headers:{'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json'},
            body:opts.body?JSON.stringify(opts.body):undefined}).then(function(r){
            return r.json().catch(function(){return {}}).then(function(j){if(!r.ok){var e=new Error(j.message||('Error '+r.status));e.status=r.status;throw e}return j});
        });
    };
    var loadLocal=function(file){
        return fetch(file+'?_='+Date.now()).then(function(r){if(!r.ok)throw new Error('No se pudo leer '+file);return r.text()}).catch(function(){
            /* Abierto como archivo (sin servidor): carga el script y toma la variable */
            return new Promise(function(res,rej){
                var s=document.createElement('script');s.src=file+'?_='+Date.now();
                s.onload=function(){res(HEAD[file.indexOf('puntos')>-1?'puntos':'productos']+JSON.stringify(file.indexOf('puntos')>-1?window.PUNTOS:window.PRODUCTOS)+';')};
                s.onerror=function(){rej(new Error('No se pudo leer '+file))};document.head.appendChild(s);
            });
        });
    };
    var load=function(){
        flash('Cargando…');
        var kinds=['productos','puntos'];
        return Promise.all(kinds.map(function(k){
            if(DEMO)return loadLocal(FILES[k]).then(function(t){S[k]=parseData(t)});
            return gh(FILES[k]).then(function(j){S.sha[k]=j.sha;S[k]=parseData(fromB64(j.content))});
        })).then(function(){
            flash(DEMO?'Modo de prueba: podés tocar todo, pero “Publicar cambios” no sube nada.':'',DEMO?'':null);
            renderAll();
        });
    };

    /* ---------- Avisos y estado ---------- */
    var flash=function(msg,kind){
        var f=$('#flash');if(!f)return;
        f.hidden=!msg;f.textContent=msg||'';
        f.className='notice'+(kind==='ok'?' is-ok':kind==='error'?' is-error':'');
        if(msg&&kind)f.scrollIntoView({block:'nearest'});
    };
    var markDirty=function(kind){S.dirty[kind]=true;updateBar()};
    var isDirty=function(){return S.dirty.productos||S.dirty.puntos};
    var updateBar=function(){
        $('#pending').hidden=!isDirty();
        $('#publish').disabled=!isDirty();
        $('#countProd').textContent=S.productos?S.productos.productos.length:'';
        $('#countPts').textContent=S.puntos?S.puntos.length:'';
    };
    window.addEventListener('beforeunload',function(e){if(isDirty()){e.preventDefault();e.returnValue=''}});

    /* ---------- Vistas ---------- */
    var show=function(view){
        $('#login').hidden=view!=='login';
        $('#app').hidden=view!=='app';
        $('#barEnd').hidden=view!=='app';
    };
    var tabs=[['#tabProd','#viewProd'],['#tabPts','#viewPts']];
    tabs.forEach(function(t){
        $(t[0]).addEventListener('click',function(){
            tabs.forEach(function(o){$(o[0]).setAttribute('aria-selected',String(o===t));$(o[1]).hidden=o!==t});
            if(t[1]==='#viewPts')renderPoints();
        });
    });
    var renderAll=function(){renderProducts();renderPoints();updateBar()};

    /* ---------- Productos ---------- */
    var renderProducts=function(){
        var box=$('#prodList');box.textContent='';
        var data=S.productos,cats=data.categorias.slice();
        var known={};cats.forEach(function(c){known[c.id]=1});
        if(data.productos.some(function(p){return !known[p.categoria]}))cats.push({id:'__sin',nombre:'Sin categoría'});
        cats.forEach(function(c){
            var list=data.productos.filter(function(p){return c.id==='__sin'?!known[p.categoria]:p.categoria===c.id});
            var rows=h('div',{class:'rows'});
            list.forEach(function(p,i){
                var badges=h('div',{class:'badges'},
                    p.tipo?h('span',{class:'badge',text:p.tipo}):null,
                    p.destacado?h('span',{class:'badge badge-gold',text:'Inicio: lo más vendido'}):null,
                    p.portada?h('span',{class:'badge badge-gold',text:'Inicio: nuestros productos'}):null,
                    p.etiqueta?h('span',{class:'badge'+(p.etiquetaColor==='bordo'?' badge-bordo':' badge-gold'),text:'Cartel: '+p.etiqueta}):null,
                    p.variedades&&p.variedades.length?h('span',{class:'badge',text:p.variedades.length+' variedades'}):null,
                    p.oculto?h('span',{class:'badge badge-warn',text:'Oculto'}):null);
                rows.appendChild(h('div',{class:'row'},
                    h('img',{class:'row-thumb',src:src(p.foto),alt:'',loading:'lazy'}),
                    h('div',{class:'row-main'},
                        h('div',{class:'row-name'},p.nombre+' ',p.variante?h('span',{class:'t',text:p.variante}):null),
                        p.envase?h('div',{class:'row-sub',text:p.envase}):null,badges),
                    h('div',{class:'row-actions'},
                        h('button',{type:'button',class:'icon-btn','aria-label':'Subir '+fullName(p),title:'Subir',onclick:function(){moveProduct(p,-1)}},'↑'),
                        h('button',{type:'button',class:'icon-btn','aria-label':'Bajar '+fullName(p),title:'Bajar',onclick:function(){moveProduct(p,1)}},'↓'),
                        h('button',{type:'button',class:'btn btn-sm',onclick:function(){editProduct(p)}},'Editar'),
                        h('button',{type:'button',class:'btn btn-sm btn-danger',onclick:function(){removeProduct(p)}},'Eliminar'))));
                var btns=rows.lastChild.querySelectorAll('.icon-btn');
                if(i===0)btns[0].disabled=true;
                if(i===list.length-1)btns[1].disabled=true;
            });
            if(!list.length)rows.appendChild(h('p',{class:'empty',text:'Todavía no hay productos en esta categoría.'}));
            box.appendChild(h('section',{class:'group'},
                h('div',{class:'group-head'},h('h2',{text:c.nombre}),h('small',{text:list.length===1?'1 producto':list.length+' productos'})),rows));
        });
        updateBar();
    };
    var moveProduct=function(p,dir){
        var arr=S.productos.productos,i=arr.indexOf(p),j=i+dir;
        while(j>=0&&j<arr.length&&arr[j].categoria!==p.categoria)j+=dir;
        if(j<0||j>=arr.length)return;
        arr[i]=arr[j];arr[j]=p;
        markDirty('productos');renderProducts();
    };
    var removeProduct=function(p){
        if(!confirm('¿Eliminar “'+fullName(p)+'”? Si solo querés sacarlo por un tiempo, usá “Ocultarlo de la página” dentro de Editar.'))return;
        S.productos.productos.splice(S.productos.productos.indexOf(p),1);
        markDirty('productos');renderProducts();
        flash('Eliminaste “'+fullName(p)+'”. Acordate de tocar Publicar cambios.','ok');
    };

    /* Recorta la foto al formato de las tarjetas (400 × 631) sin estirarla y la guarda a 800 px de ancho */
    var W=800,H=1262;
    var processPhoto=function(file){
        return new Promise(function(res,rej){
            var url=URL.createObjectURL(file),im=new Image();
            im.onload=function(){
                var sw=im.naturalWidth,sh=im.naturalHeight,sx=0,sy=0,r=W/H;
                if(sw/sh>r){var nw=sh*r;sx=(sw-nw)/2;sw=nw}else{var nh=sw/r;sy=(sh-nh)/2;sh=nh}
                var c=document.createElement('canvas');c.width=W;c.height=H;
                var g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
                g.fillStyle='#121212';g.fillRect(0,0,W,H);
                g.drawImage(im,sx,sy,sw,sh,0,0,W,H);
                URL.revokeObjectURL(url);
                res({data:c.toDataURL('image/jpeg',.86),small:sw<W*.9});
            };
            im.onerror=function(){URL.revokeObjectURL(url);rej(new Error('formato'))};
            im.src=url;
        });
    };
    var addUpload=function(base,data){
        var path='img/productos/'+slug(base)+'-'+Date.now().toString(36)+'.jpg';
        S.uploads[path]=data.split(',')[1];S.previews[path]=data;
        return path;
    };
    var photoProblem=function(err){return err&&err.message==='formato'?'No pudimos abrir esa foto. Usá una en JPG o PNG (las fotos de iPhone en formato HEIC no sirven).':'No pudimos procesar la foto.'};

    var editing=null,draft=null;
    var pd=$('#prodDlg');
    var fillCats=function(sel){
        var s=$('#pCat');s.textContent='';
        S.productos.categorias.forEach(function(c){s.appendChild(h('option',{value:c.id,text:c.nombre}))});
        s.value=sel||(S.productos.categorias[0]&&S.productos.categorias[0].id);
    };
    var fillTipos=function(){
        var dl=$('#tipos'),seen={};dl.textContent='';
        S.productos.productos.forEach(function(p){if(p.tipo&&!seen[p.tipo]){seen[p.tipo]=1;dl.appendChild(h('option',{value:p.tipo}))}});
    };
    var renderVars=function(){
        var box=$('#pVars');box.textContent='';
        draft.variedades.forEach(function(v,i){
            var input=h('input',{class:'input',value:v.nombre||'',placeholder:'Ej.: Pimienta','aria-label':'Nombre de la variedad '+(i+1)});
            input.addEventListener('input',function(){v.nombre=input.value});
            var file=h('input',{type:'file',accept:'image/jpeg,image/png,image/webp','aria-label':'Foto de la variedad '+(i+1)});
            file.addEventListener('change',function(){
                if(!file.files[0])return;
                processPhoto(file.files[0]).then(function(r){
                    v.foto=addUpload((draft.nombre||'producto')+'-'+(v.nombre||'variedad'),r.data);renderVars();
                    if(r.small)showFotoMsg('La foto de “'+(v.nombre||'la variedad')+'” es chica y puede verse borrosa. Si podés, usá una más grande.');
                }).catch(function(e){showFotoMsg(photoProblem(e))});
            });
            box.appendChild(h('div',{class:'var-row'},
                h('img',{src:v.foto?src(v.foto):'',alt:''}),input,
                h('span',{class:'btn btn-sm file-btn'},'Foto',file),
                h('button',{type:'button',class:'icon-btn','aria-label':'Quitar variedad '+(v.nombre||i+1),onclick:function(){draft.variedades.splice(i,1);renderVars()}},'✕')));
        });
    };
    var showFotoMsg=function(msg){var m=$('#pFotoMsg');m.hidden=!msg;m.textContent=msg||''};
    var editProduct=function(p){
        editing=p;
        draft=JSON.parse(JSON.stringify(p||{id:'',categoria:'',nombre:'',variante:'',envase:'',tipo:'',descripcion:'',foto:'',alt:'',etiqueta:'',etiquetaColor:'dorado',destacado:false,portada:false}));
        draft.variedades=draft.variedades||[];
        $('#prodDlgTitle').textContent=p?'Editar producto':'Nuevo producto';
        fillCats(draft.categoria);fillTipos();
        $('#pNombre').value=draft.nombre;$('#pVariante').value=draft.variante||'';
        $('#pEnvase').value=draft.envase||'';$('#pTipo').value=draft.tipo||'';
        $('#pEtiqueta').value=draft.etiqueta||'';$('#pEtiquetaColor').value=draft.etiquetaColor||'dorado';
        $('#pDesc').value=draft.descripcion||'';
        $('#pDestacado').checked=!!draft.destacado;$('#pPortada').checked=!!draft.portada;$('#pOculto').checked=!!draft.oculto;
        $('#pFotoPrev').src=draft.foto?src(draft.foto):'';$('#pFoto').value='';
        showFotoMsg('');$('#prodErr').hidden=true;
        renderVars();
        pd.showModal();
        $('#pNombre').focus();
    };
    $('#pFoto').addEventListener('change',function(){
        var f=this.files[0];if(!f)return;
        processPhoto(f).then(function(r){
            draft.foto=addUpload([$('#pNombre').value,$('#pVariante').value].join(' ')||'producto',r.data);
            $('#pFotoPrev').src=r.data;
            showFotoMsg(r.small?'Esta foto es chica y puede verse borrosa en la página. Si podés, usá una más grande.':'');
        }).catch(function(e){showFotoMsg(photoProblem(e))});
    });
    $('#pAddVar').addEventListener('click',function(){draft.variedades.push({nombre:'',foto:''});renderVars();$('#pVars').lastChild.querySelector('.input').focus()});
    $('#prodForm').addEventListener('submit',function(e){
        e.preventDefault();
        var err=$('#prodErr'),nombre=$('#pNombre').value.trim();
        var vars=draft.variedades.filter(function(v){return v.nombre.trim()||v.foto});
        var problem=!nombre?'Falta el nombre.':!draft.foto?'Falta la foto.':!$('#pDesc').value.trim()?'Falta la descripción.':
            vars.some(function(v){return !v.nombre.trim()||!v.foto})?'Cada variedad necesita nombre y foto.':'';
        if(problem){err.textContent=problem;err.hidden=false;return}
        var o=draft;
        o.nombre=nombre;o.variante=$('#pVariante').value.trim();o.envase=$('#pEnvase').value;o.tipo=$('#pTipo').value.trim();
        o.categoria=$('#pCat').value;o.descripcion=$('#pDesc').value.trim();
        o.etiqueta=$('#pEtiqueta').value.trim();o.etiquetaColor=$('#pEtiquetaColor').value;
        o.destacado=$('#pDestacado').checked;o.portada=$('#pPortada').checked;
        if($('#pOculto').checked)o.oculto=true;else delete o.oculto;
        vars.forEach(function(v){v.nombre=v.nombre.trim()});
        if(vars.length)o.variedades=vars;else delete o.variedades;
        if(!editing||!o.alt||editing.nombre!==o.nombre||editing.variante!==o.variante||editing.envase!==o.envase)o.alt=fullName(o).replace(/^./,function(c){return c.toUpperCase()});
        var arr=S.productos.productos;
        if(editing){arr[arr.indexOf(editing)]=o}
        else{
            var base=slug(fullName(o)),id=base,n=2;
            while(arr.some(function(p){return p.id===id}))id=base+'-'+(n++);
            o.id=id;
            /* Va al final de su categoría */
            var last=-1;arr.forEach(function(p,i){if(p.categoria===o.categoria)last=i});
            arr.splice(last<0?arr.length:last+1,0,o);
        }
        pd.close();markDirty('productos');renderProducts();
        flash('Guardaste “'+fullName(o)+'”. Para que se vea en la página, tocá Publicar cambios.','ok');
    });
    $('#addProd').addEventListener('click',function(){editProduct(null)});

    /* ---------- Puntos de venta ---------- */
    var renderPoints=function(){
        var box=$('#ptList');box.textContent='';
        var q=norm($('#ptSearch').value);
        var list=S.puntos.map(function(p,i){return {p:p,i:i}}).filter(function(x){
            return !q||norm([x.p.nombre,x.p.direccion,x.p.localidad,x.p.provincia].join(' ')).indexOf(q)!==-1;
        });
        list.sort(function(a,b){
            var ra=a.p.tipo==='fabrica'?0:a.p.provincia==='Córdoba'?1:2,rb=b.p.tipo==='fabrica'?0:b.p.provincia==='Córdoba'?1:2;
            return ra-rb||String(a.p.provincia).localeCompare(b.p.provincia,'es')||String(a.p.localidad).localeCompare(b.p.localidad,'es')||a.p.nombre.localeCompare(b.p.nombre,'es');
        });
        var group=null,rows=null;
        list.forEach(function(x){
            var p=x.p,g=(p.tipo==='fabrica'?'Fábrica':p.localidad+(p.provincia&&p.provincia!==p.localidad?', '+p.provincia:''));
            if(g!==group){
                group=g;rows=h('div',{class:'rows'});
                box.appendChild(h('section',{class:'group'},h('div',{class:'group-head'},h('h2',{text:g})),rows));
            }
            rows.appendChild(h('div',{class:'row'},
                h('div',{class:'row-pin','aria-hidden':'true'},'⌖'),
                h('div',{class:'row-main'},h('div',{class:'row-name',text:p.nombre}),h('div',{class:'row-sub',text:p.direccion+', '+p.localidad}),
                    h('div',{class:'badges'},p.tipo==='fabrica'?h('span',{class:'badge badge-bordo',text:'Fábrica'}):null,
                        p.aprox?h('span',{class:'badge badge-warn',text:'Ubicación aproximada'}):null,
                        p.horario?h('span',{class:'badge',text:p.horario}):null)),
                h('div',{class:'row-actions'},
                    h('button',{type:'button',class:'btn btn-sm',onclick:function(){editPoint(p)}},'Editar'),
                    p.tipo==='fabrica'?null:h('button',{type:'button',class:'btn btn-sm btn-danger',onclick:function(){removePoint(p)}},'Eliminar'))));
        });
        if(!list.length)box.appendChild(h('p',{class:'empty',text:q?'No hay puntos de venta con esa búsqueda.':'Todavía no hay puntos de venta.'}));
        updateBar();
    };
    $('#ptSearch').addEventListener('input',renderPoints);
    var removePoint=function(p){
        if(!confirm('¿Eliminar “'+p.nombre+'” ('+p.direccion+', '+p.localidad+') de los puntos de venta?'))return;
        S.puntos.splice(S.puntos.indexOf(p),1);
        markDirty('puntos');renderPoints();
        flash('Eliminaste “'+p.nombre+'”. Acordate de tocar Publicar cambios.','ok');
    };

    var tdlg=$('#ptDlg'),tMap=null,tPin=null,tEditing=null,tPlaced=false;
    var placePin=function(lat,lng,zoom){
        tPin.setLatLng([lat,lng]);tMap.setView([lat,lng],zoom||tMap.getZoom());tPlaced=true;
    };
    var editPoint=function(p){
        tEditing=p;
        $('#ptDlgTitle').textContent=p?'Editar punto de venta':'Nuevo punto de venta';
        $('#tNombre').value=p?p.nombre:'';$('#tDir').value=p?p.direccion:'';
        $('#tLoc').value=p?p.localidad:'';$('#tProv').value=p?p.provincia:'Córdoba';
        $('#tHorario').value=p&&p.horario||'';$('#tTel').value=p&&p.telefono||'';
        $('#tAprox').checked=p?!!p.aprox:true;
        $('#tFindMsg').textContent=p?'':'Escribí la dirección y tocá “Buscar”.';
        $('#ptErr').hidden=true;
        var seen={},locs=$('#locs'),provs=$('#provs'),sp={};locs.textContent='';provs.textContent='';
        S.puntos.forEach(function(x){
            if(!seen[x.localidad]){seen[x.localidad]=1;locs.appendChild(h('option',{value:x.localidad}))}
            if(!sp[x.provincia]){sp[x.provincia]=1;provs.appendChild(h('option',{value:x.provincia}))}
        });
        tdlg.showModal();
        if(!tMap&&window.L){
            tMap=L.map('tMap');
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(tMap);
            tPin=L.marker([-31.42,-64.19],{draggable:true,autoPan:true}).addTo(tMap);
            tPin.on('dragend',function(){tPlaced=true;$('#tAprox').checked=false;$('#tFindMsg').textContent='Listo, quedó donde soltaste el pin.'});
            tMap.on('click',function(e){placePin(e.latlng.lat,e.latlng.lng);$('#tAprox').checked=false;$('#tFindMsg').textContent='Listo, quedó donde tocaste.'});
        }
        if(tMap){
            tMap.invalidateSize();
            tPlaced=!!p;
            if(p)placePin(p.lat,p.lng,p.aprox?14:17);else{tPin.setLatLng([-31.42,-64.19]);tMap.setView([-31.6,-64.35],9)}
        }
        $('#tNombre').focus();
    };
    $('#tFind').addEventListener('click',function(){
        var msg=$('#tFindMsg'),dir=$('#tDir').value.trim(),loc=$('#tLoc').value.trim(),prov=$('#tProv').value.trim();
        if(!dir&&!loc){msg.textContent='Escribí primero la dirección y la localidad.';return}
        msg.textContent='Buscando…';
        var url='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&countrycodes=ar&q='+encodeURIComponent([dir,loc,prov,'Argentina'].filter(Boolean).join(', '));
        var exact=true;
        fetch(url,{headers:{'Accept-Language':'es'}}).then(function(r){return r.json()}).then(function(list){
            if(list&&list.length)return list;
            exact=false;
            return fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ar&q='+encodeURIComponent([loc,prov,'Argentina'].filter(Boolean).join(', ')),{headers:{'Accept-Language':'es'}}).then(function(r){return r.json()});
        }).then(function(list){
            if(!list||!list.length){msg.textContent='No la encontramos. Mové el mapa y tocá sobre el local.';return}
            var r=list[0],withNumber=exact&&r.address&&r.address.house_number;
            placePin(+r.lat,+r.lon,withNumber?17:15);
            $('#tAprox').checked=!withNumber;
            msg.textContent=withNumber?'Encontrada. Revisá que el pin esté sobre el local.':'Encontramos la zona, no el número exacto. Arrastrá el pin hasta el local.';
        }).catch(function(){msg.textContent='No pudimos buscar ahora. Mové el mapa y tocá sobre el local.'});
    });
    $('#ptForm').addEventListener('submit',function(e){
        e.preventDefault();
        var err=$('#ptErr');
        var o={nombre:$('#tNombre').value.trim(),direccion:$('#tDir').value.trim(),localidad:$('#tLoc').value.trim(),provincia:$('#tProv').value.trim()};
        var problem=!o.nombre?'Falta el nombre del comercio.':!o.direccion?'Falta la dirección.':!o.localidad?'Falta la localidad.':!o.provincia?'Falta la provincia.':
            (tMap&&!tPlaced)?'Falta ubicarlo en el mapa: tocá “Buscar la dirección en el mapa” o tocá sobre el local.':'';
        if(problem){err.textContent=problem;err.hidden=false;return}
        var ll=tPin?tPin.getLatLng():{lat:tEditing.lat,lng:tEditing.lng};
        o.lat=Math.round(ll.lat*1e5)/1e5;o.lng=Math.round(ll.lng*1e5)/1e5;
        if($('#tAprox').checked)o.aprox=true;
        var hor=$('#tHorario').value.trim(),tel=$('#tTel').value.replace(/\D/g,'');
        if(hor)o.horario=hor;if(tel)o.telefono=tel;
        if(tEditing&&tEditing.tipo)o.tipo=tEditing.tipo;
        if(tEditing)S.puntos[S.puntos.indexOf(tEditing)]=o;else S.puntos.push(o);
        tdlg.close();markDirty('puntos');renderPoints();
        flash('Guardaste “'+o.nombre+'”. Para que se vea en la página, tocá Publicar cambios.','ok');
    });
    $('#addPt').addEventListener('click',function(){editPoint(null)});

    document.querySelectorAll('dialog [data-close]').forEach(function(b){b.addEventListener('click',function(){b.closest('dialog').close()})});

    /* ---------- Publicar ---------- */
    $('#publish').addEventListener('click',function(){
        var btn=this;
        if(DEMO){flash('Modo de prueba: no se publicó nada. Así se vería el archivo de productos listo para subir.','ok');console.log(serialize('productos'));return}
        btn.disabled=true;btn.textContent='Publicando…';
        flash('Publicando… no cierres esta página.');
        /* Solo sube las fotos que siguen en uso */
        var used={};
        S.productos.productos.forEach(function(p){used[p.foto]=1;(p.variedades||[]).forEach(function(v){used[v.foto]=1})});
        var photos=Object.keys(S.uploads).filter(function(k){return used[k]});
        var chain=Promise.resolve();
        photos.forEach(function(path){
            chain=chain.then(function(){
                return gh(path,{method:'PUT',body:{message:'Subir foto desde el panel: '+path.split('/').pop(),content:S.uploads[path],branch:BRANCH}}).then(function(){delete S.uploads[path]});
            });
        });
        ['productos','puntos'].forEach(function(k){
            chain=chain.then(function(){
                if(!S.dirty[k])return;
                return gh(FILES[k],{method:'PUT',body:{message:'Actualizar '+(k==='productos'?'productos':'puntos de venta')+' desde el panel',content:toB64(serialize(k)),sha:S.sha[k],branch:BRANCH}})
                    .then(function(j){S.sha[k]=j.content.sha;S.dirty[k]=false});
            });
        });
        chain.then(function(){
            S.uploads={};
            flash('¡Listo! Los cambios se publicaron. En 1 o 2 minutos se ven en la página (si no, recargala).','ok');
        }).catch(function(e){
            var m=e.status===401?'La clave no es válida o se venció. Tocá Salir y entrá con una clave nueva.':
                  e.status===403||e.status===404?'La clave no tiene permiso para guardar. Revisá que tenga “Contents: Read and write” para manjares-serranos.':
                  e.status===409||e.status===422?'Alguien cambió los datos desde otro lado mientras editabas. Recargá esta página y volvé a hacer el cambio.':
                  'No se pudo publicar ('+e.message+'). Revisá la conexión a internet y probá de nuevo.';
            flash(m,'error');
        }).then(function(){btn.textContent='Publicar cambios';updateBar()});
    });

    /* ---------- Entrar y salir ---------- */
    var start=function(){
        show('app');
        load().catch(function(e){
            /* Un 404 puede ser falta de acceso o que los archivos de datos todavía no estén en GitHub */
            if(e.status===404){
                return fetch('https://api.github.com/repos/'+REPO,{headers:{'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json'}}).then(function(r){
                    if(r.ok)flash('La clave funciona, pero los datos del panel todavía no están subidos a GitHub. Hay que publicar primero la versión nueva del sitio.','error');
                    else throw e;
                });
            }
            throw e;
        }).catch(function(e){
            if(e.status===401||e.status===403||e.status===404){
                store.set(null);token=null;show('login');
                var le=$('#loginError');le.hidden=false;
                le.textContent=e.status===401?'Esa clave no es válida o se venció.':'Esa clave no tiene acceso a manjares-serranos. Revisá los pasos de abajo.';
            }else flash('No pudimos cargar los datos ('+e.message+'). Revisá la conexión y recargá la página.','error');
        });
    };
    $('#loginForm').addEventListener('submit',function(e){
        e.preventDefault();
        var v=$('#token').value.trim();if(!v)return;
        token=v;store.set(v);$('#loginError').hidden=true;start();
    });
    $('#logout').addEventListener('click',function(){
        if(isDirty()&&!confirm('Tenés cambios sin publicar. Si salís se pierden. ¿Salir igual?'))return;
        S.dirty={productos:false,puntos:false};
        store.set(null);token=null;$('#token').value='';show('login');
    });

    if(DEMO||token)start();else show('login');
})();
