(function(){
    var header=document.getElementById('header');
    var sheet=document.querySelector('.sheet');
    function onScroll(){
        /* En la portada el negro de la tarjeta sube por detrás del nav,
           y el nav queda negro recién cuando la tarjeta lo cubre entero */
        header.classList.toggle('scrolled',sheet?sheet.getBoundingClientRect().top<=0:window.scrollY>40);
    }
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll);onScroll();

    var toggle=document.getElementById('menuToggle'),nav=document.getElementById('mobileNav');
    function setMenu(open){
        nav.classList.toggle('active',open);
        document.body.classList.toggle('menu-open',open);
        toggle.setAttribute('aria-expanded',String(open));
        toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
    }
    toggle.addEventListener('click',function(){setMenu(!nav.classList.contains('active'))});
    nav.querySelectorAll('a').forEach(function(l){l.addEventListener('click',function(){setMenu(false)})});
    window.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('active')){setMenu(false);toggle.focus()}});
    window.addEventListener('resize',function(){if(window.innerWidth>=900)setMenu(false)});

    /* El parallax de la portada está en el CSS (animación atada al scroll):
       lo mueve el navegador directo, sin JavaScript, y no se atrasa en Safari */

    /* Hojas: cada sección se frena cuando su final llega al borde inferior
       de la pantalla, así la siguiente se desliza por encima */
    var stacks=document.querySelectorAll('.stack');
    if(stacks.length){
        /* En pantallas táctiles la barra de direcciones de Safari cambia el alto
           al hacer scroll; si recalculamos ahí, las hojas pegan un salto. */
        var touch=window.matchMedia('(pointer: coarse)').matches;
        var lastW=window.innerWidth,baseH=window.innerHeight;
        var placeStacks=function(){
            stacks.forEach(function(s){s.style.top=Math.min(0,baseH-s.offsetHeight)+'px'});
        };
        window.addEventListener('resize',function(){
            if(touch&&window.innerWidth===lastW)return;
            lastW=window.innerWidth;baseH=window.innerHeight;
            placeStacks();
        });
        window.addEventListener('load',placeStacks);
        if('ResizeObserver' in window){var ro=new ResizeObserver(placeStacks);stacks.forEach(function(s){ro.observe(s)})}
        placeStacks();
    }

    /* Detalle de producto: al tocar una tarjeta (salvo Consultar) se abre una ventana */
    var cards=document.querySelectorAll('.product');
    var varieties=document.querySelectorAll('.variety-list li');
    if((cards.length||varieties.length)&&window.HTMLDialogElement){
        var dlg=document.createElement('dialog');
        dlg.className='detail';
        dlg.setAttribute('aria-labelledby','detailName');
        dlg.innerHTML='<div class="detail-box">'+
            '<button type="button" class="detail-close" aria-label="Cerrar detalle"></button>'+
            '<div class="detail-photo"><img alt=""><span class="product-tag" hidden></span></div>'+
            '<div class="detail-text"><h3 class="detail-name" id="detailName"></h3><p class="product-kind"></p>'+
            '<p class="detail-desc"></p><a class="btn btn-gold detail-cta" target="_blank" rel="noopener">Consultar por WhatsApp</a></div>'+
            '</div>';
        document.body.appendChild(dlg);
        var part=function(s){return dlg.querySelector(s)};
        var text=function(root,s){var el=root&&root.querySelector(s);return el?el.textContent.trim():''};
        var lastFocus=null;
        var openDetail=function(d){
            var img=part('.detail-photo img');img.src=d.src;img.alt=d.alt;
            var tag=part('.detail-photo .product-tag');
            tag.className='product-tag'+(d.tagBordo?' product-tag-bordo':'');
            tag.textContent=d.tag;tag.hidden=!d.tag;
            part('.product-kind').textContent=d.kind;
            part('.detail-name').innerHTML=d.name;
            part('.detail-desc').textContent=d.desc;
            part('.detail-cta').href=d.href;
            lastFocus=document.activeElement;
            dlg.showModal();
        };
        cards.forEach(function(card){
            var h=card.querySelector('.product-name'),img=card.querySelector('.product-photo img'),tag=card.querySelector('.product-tag'),link=card.querySelector('.product-link');
            if(!h||!img)return;
            var name=h.innerHTML;
            /* El nombre es el botón que abre el detalle con teclado */
            h.innerHTML='<button type="button" class="product-open" aria-haspopup="dialog">'+name+'</button>';
            card.addEventListener('click',function(e){
                if(e.target.closest('a'))return;
                openDetail({src:img.currentSrc||img.src,alt:img.alt,name:name,kind:text(card,'.product-kind'),desc:text(card,'.product-desc'),
                    href:link?link.href:'#',tag:tag?tag.textContent.trim():'',tagBordo:!!(tag&&tag.classList.contains('product-tag-bordo'))});
            });
        });
        varieties.forEach(function(li){
            var box=li.closest('.variety'),img=li.querySelector('img'),label=li.querySelector('p');
            if(!box||!img)return;
            var h3=box.querySelector('.variety-text h3'),vac=h3&&h3.querySelector('.v');
            var base=h3?h3.firstChild.textContent.trim():'',variant=label?label.textContent.trim():'';
            var descEl=box.querySelector('.variety-text>p:not(.product-kind)'),link=box.querySelector('.variety-text a');
            li.tabIndex=0;
            li.setAttribute('role','button');
            li.setAttribute('aria-haspopup','dialog');
            li.setAttribute('aria-label','Ver detalle de '+base+(variant?', '+variant:''));
            var go=function(){
                openDetail({src:img.currentSrc||img.src,alt:img.alt,name:'<span>'+base+'</span> <span class="t">'+variant+'</span>'+(vac?' <span class="v">'+vac.textContent.trim()+'</span>':''),
                    kind:text(box,'.variety-text .product-kind'),desc:descEl?descEl.textContent.trim():'',href:link?link.href:'#',tag:'',tagBordo:false});
            };
            li.addEventListener('click',go);
            li.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
        });
        part('.detail-close').addEventListener('click',function(){dlg.close()});
        /* Tocar fuera de la ventana también la cierra */
        dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
        dlg.addEventListener('close',function(){if(lastFocus&&lastFocus.focus)lastFocus.focus()});
    }

    /* Nombres sobre la foto: en cada fila, la palabra grande arranca a la misma
       altura. Solo se reserva el lugar que ocupa el nombre más largo de esa fila */
    var names=document.querySelectorAll('.product-photo .product-name');
    if(names.length){
        var alignNames=function(){
            var rows={};
            names.forEach(function(n){
                n.style.minHeight='';
                var card=n.closest('.product'),key=card.parentNode.className+'|'+Math.round(card.getBoundingClientRect().top+window.scrollY);
                (rows[key]=rows[key]||[]).push(n);
            });
            Object.keys(rows).forEach(function(k){
                var row=rows[k],max=0;
                row.forEach(function(n){max=Math.max(max,n.offsetHeight)});
                if(row.length>1)row.forEach(function(n){n.style.minHeight=max+'px'});
            });
        };
        var alignQueued=false;
        var queueAlign=function(){if(alignQueued)return;alignQueued=true;requestAnimationFrame(function(){alignQueued=false;alignNames()})};
        window.addEventListener('resize',queueAlign);
        window.addEventListener('load',queueAlign);
        if(document.fonts&&document.fonts.ready)document.fonts.ready.then(queueAlign);
        alignNames();
    }

    /* Dónde comprar: lista de comercios (js/puntos.js) conectada con el mapa */
    var finder=document.getElementById('finder');
    if(finder&&window.PUNTOS){
        var listEl=document.getElementById('finderList'),search=document.getElementById('finderSearch'),
            statusEl=document.getElementById('finderStatus'),emptyEl=document.getElementById('finderEmpty'),
            nearBtn=document.getElementById('finderNear'),mapEl=document.getElementById('finderMap');
        var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var norm=function(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim()};
        var el=function(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
        /* Google Maps busca el comercio por nombre y dirección: llega bien aunque el punto del mapa sea aproximado */
        var route=function(p){return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent([p.nombre,p.direccion.replace(/ y sucursales$/,''),p.localidad,p.provincia,'Argentina'].join(', '))};
        var where=function(p){return p.direccion+', '+p.localidad+(p.provincia&&p.provincia!=='Córdoba'?', '+p.provincia:'')};
        var spots=window.PUNTOS.filter(function(p){return isFinite(p.lat)&&isFinite(p.lng)}).map(function(p){
            return {p:p,lat:+p.lat,lng:+p.lng,key:norm([p.nombre,p.direccion,p.localidad,p.provincia].join(' ')),dist:null};
        });
        /* Comercios con el mismo punto (aproximados en la misma localidad) se abren en ronda para que no se tapen */
        var same={};
        spots.forEach(function(s){var k=s.lat.toFixed(4)+','+s.lng.toFixed(4);(same[k]=same[k]||[]).push(s)});
        Object.keys(same).forEach(function(k){
            var g=same[k];if(g.length<2)return;
            g.forEach(function(s,i){var a=2*Math.PI*i/g.length;s.lat+=.0012*Math.sin(a);s.lng+=.0014*Math.cos(a)});
        });
        /* Orden: la fábrica, después Córdoba por localidad, después las otras provincias */
        var rank=function(s){return s.p.tipo==='fabrica'?0:(s.p.provincia==='Córdoba'?1:2)};
        var byPlace=function(a,b){
            return rank(a)-rank(b)||String(a.p.provincia).localeCompare(b.p.provincia,'es')||
                a.p.localidad.localeCompare(b.p.localidad,'es')||a.p.nombre.localeCompare(b.p.nombre,'es');
        };
        spots.sort(byPlace);
        var map=null,layer=null,meMarker=null,current=null,groups=[],byDistance=false;
        var isDesk=function(){return window.innerWidth>=960};

        if(window.L){
            map=L.map(mapEl,{scrollWheelZoom:false,zoomSnap:.5});
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,
                attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);
            layer=L.layerGroup().addTo(map);
            /* La rueda del mouse solo hace zoom después de tocar el mapa, así no frena el scroll de la página */
            map.on('click focus',function(){map.scrollWheelZoom.enable()});
            mapEl.addEventListener('mouseleave',function(){map.scrollWheelZoom.disable()});
        }else{
            mapEl.classList.add('finder-map-off');
            mapEl.textContent='No pudimos cargar el mapa. La lista de comercios sigue disponible.';
        }
        var pinIcon=function(s,on){
            return L.divIcon({className:'pin'+(s.p.tipo==='fabrica'?' pin-fabrica':'')+(on?' is-current':''),html:'<span></span>',
                iconSize:[30,34],iconAnchor:[15,32],popupAnchor:[0,-30]});
        };
        var popup=function(s){
            var box=el('div');
            box.appendChild(el('strong',null,s.p.nombre));
            box.appendChild(el('span',null,where(s.p)));
            if(s.p.horario)box.appendChild(el('span',null,s.p.horario));
            if(s.p.aprox)box.appendChild(el('em',null,'Ubicación aproximada en el mapa'));
            var a=el('a',null,'Cómo llegar');a.href=route(s.p);a.target='_blank';a.rel='noopener';box.appendChild(a);
            return box;
        };

        var lastGroup=null;
        spots.forEach(function(s){
            var gKey=s.p.tipo==='fabrica'?'fabrica':s.p.provincia+'|'+s.p.localidad;
            if(!lastGroup||lastGroup.key!==gKey){
                var head=el('li','spot-group');
                if(s.p.tipo==='fabrica')head.appendChild(document.createTextNode('Directo de fábrica'));
                else{head.appendChild(document.createTextNode(s.p.localidad));if(s.p.provincia&&s.p.provincia!==s.p.localidad)head.appendChild(el('small',null,s.p.provincia))}
                listEl.appendChild(head);
                lastGroup={key:gKey,head:head,items:[]};groups.push(lastGroup);
            }
            lastGroup.items.push(s);
            var li=el('li','spot'),btn=el('button','spot-main'),name=el('span','spot-name',s.p.nombre);
            btn.type='button';
            s.distEl=el('span','spot-dist');name.appendChild(s.distEl);
            btn.appendChild(name);
            btn.appendChild(el('span','spot-addr',where(s.p)));
            if(s.p.horario)btn.appendChild(el('span','spot-hours',s.p.horario));
            li.appendChild(btn);
            var links=el('div','spot-links'),go=el('a',null,'Cómo llegar');
            go.href=route(s.p);go.target='_blank';go.rel='noopener';
            go.setAttribute('aria-label','Cómo llegar a '+s.p.nombre);
            links.appendChild(go);
            if(s.p.telefono){var tel=el('a',null,'Llamar');tel.href='tel:+54'+String(s.p.telefono).replace(/\D/g,'');links.appendChild(tel)}
            if(s.p.aprox)links.appendChild(el('span','spot-aprox','Ubicación aproximada'));
            li.appendChild(links);
            listEl.appendChild(li);
            s.li=li;
            btn.addEventListener('click',function(){select(s,false)});
            if(map){
                s.marker=L.marker([s.lat,s.lng],{icon:pinIcon(s,false),title:s.p.nombre,keyboard:false}).bindPopup(popup(s),{maxWidth:260});
                s.marker.on('click',function(){select(s,true)});
                s.marker.addTo(layer);
            }
        });

        var select=function(s,fromMap){
            if(current&&current!==s){current.li.classList.remove('is-current');if(map)current.marker.setIcon(pinIcon(current,false))}
            current=s;
            s.li.classList.add('is-current');
            if(!map)return;
            s.marker.setIcon(pinIcon(s,true));
            if(fromMap){
                /* Si la lista tiene su propio scroll, trae el comercio a la vista sin mover la página */
                if(listEl.scrollHeight>listEl.clientHeight+1){
                    var top=s.li.offsetTop-listEl.offsetTop,bottom=top+s.li.offsetHeight;
                    if(top<listEl.scrollTop||bottom>listEl.scrollTop+listEl.clientHeight)listEl.scrollTo({top:top-40,behavior:calm?'auto':'smooth'});
                }
                return;
            }
            var z=Math.max(map.getZoom(),15);
            if(calm)map.setView([s.lat,s.lng],z);else map.flyTo([s.lat,s.lng],z,{duration:.8});
            s.marker.openPopup();
            if(!isDesk())mapEl.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});
        };

        var fit=function(list){
            if(!map||!list.length)return;
            var pts=list.map(function(s){return [s.lat,s.lng]});
            if(meMarker)pts.push(meMarker.getLatLng());
            if(pts.length===1)map.setView(pts[0],15);
            else map.fitBounds(pts,{padding:[40,40],maxZoom:14});
        };
        var count=function(n){return n===1?'1 punto de venta':n+' puntos de venta'};
        var provinces=function(list){var o={};list.forEach(function(s){if(s.p.tipo!=='fabrica')o[s.p.provincia]=1});return Object.keys(o).length};
        var filter=function(){
            var q=norm(search.value),shown=[];
            spots.forEach(function(s){
                var ok=!q||s.key.indexOf(q)!==-1;
                s.li.hidden=!ok;
                if(map){if(ok)s.marker.addTo(layer);else layer.removeLayer(s.marker)}
                if(ok)shown.push(s);
            });
            groups.forEach(function(g){g.head.hidden=byDistance||!g.items.some(function(s){return !s.li.hidden})});
            if(current&&current.li.hidden){current.li.classList.remove('is-current');if(map){current.marker.setIcon(pinIcon(current,false));map.closePopup()}current=null}
            emptyEl.hidden=shown.length>0;
            var shops=shown.filter(function(s){return s.p.tipo!=='fabrica'}).length,pv=provinces(shown);
            if(q)statusEl.textContent=count(shops)+' para «'+search.value.trim()+'»';
            else if(!byDistance)statusEl.textContent=count(shops)+(pv>1?' en '+pv+' provincias':'');
            return shown;
        };
        var typing=null;
        search.addEventListener('input',function(){
            var shown=filter();
            clearTimeout(typing);typing=setTimeout(function(){fit(shown)},250);
        });

        /* Cerca mío: necesita https (en el sitio publicado funciona) */
        if(nearBtn&&'geolocation' in navigator&&window.isSecureContext){
            nearBtn.hidden=false;
            nearBtn.addEventListener('click',function(){
                nearBtn.disabled=true;nearBtn.textContent='Buscando…';
                navigator.geolocation.getCurrentPosition(function(pos){
                    var me={lat:pos.coords.latitude,lng:pos.coords.longitude},R=6371,rad=Math.PI/180;
                    spots.forEach(function(s){
                        var dLat=(s.lat-me.lat)*rad,dLng=(s.lng-me.lng)*rad,
                            h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(me.lat*rad)*Math.cos(s.lat*rad)*Math.sin(dLng/2)*Math.sin(dLng/2);
                        s.dist=2*R*Math.asin(Math.sqrt(h));
                        s.distEl.textContent=s.dist<1?Math.round(s.dist*1000)+' m':s.dist.toLocaleString('es-AR',{maximumFractionDigits:s.dist<10?1:0})+' km';
                    });
                    byDistance=true;
                    spots.slice().sort(function(a,b){return a.dist-b.dist}).forEach(function(s){listEl.appendChild(s.li)});
                    listEl.scrollTop=0;
                    if(map){
                        if(meMarker)meMarker.setLatLng([me.lat,me.lng]);
                        else meMarker=L.marker([me.lat,me.lng],{icon:L.divIcon({className:'pin-me',iconSize:[16,16]}),title:'Tu ubicación',keyboard:false,zIndexOffset:-100}).addTo(map);
                    }
                    var shown=filter();
                    fit(shown.slice().sort(function(a,b){return a.dist-b.dist}).slice(0,3));
                    nearBtn.disabled=false;nearBtn.textContent='Cerca mío';
                    statusEl.textContent='Ordenados del más cercano al más lejano.';
                },function(){
                    nearBtn.disabled=false;nearBtn.textContent='Cerca mío';
                    statusEl.textContent='No pudimos ver tu ubicación. Buscá por localidad.';
                },{enableHighAccuracy:false,timeout:10000,maximumAge:300000});
            });
        }

        filter();
        /* Arranca mostrando Córdoba, donde están casi todos; el resto aparece al alejar o al buscar */
        var home=spots.filter(function(s){return s.p.provincia==='Córdoba'});
        fit(home.length?home:spots);
        /* El mapa cambia de tamaño entre celular y compu */
        if(map)window.addEventListener('resize',function(){map.invalidateSize()});
    }

    /* Marca la línea visible en el catálogo */
    var links=document.querySelectorAll('.catalog-nav a');
    if(links.length&&'IntersectionObserver' in window){
        var seen=new IntersectionObserver(function(entries){
            entries.forEach(function(e){
                if(!e.isIntersecting)return;
                links.forEach(function(l){l.classList.toggle('is-current',l.getAttribute('href')==='#'+e.target.id)});
            });
        },{rootMargin:'-35% 0px -60% 0px'});
        links.forEach(function(l){var t=document.querySelector(l.getAttribute('href'));if(t)seen.observe(t)});
    }
})();
