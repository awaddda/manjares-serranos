/* Arma las tarjetas de productos a partir de js/productos.js.
   Corre antes que main.js, así el detalle y la alineación de nombres encuentran las tarjetas. */
(function(){
    var data=window.PRODUCTOS;
    if(!data||!data.productos)return;
    var WA='https://wa.me/54354715502388';
    var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
    var full=function(p){return [p.nombre,p.variante,p.envase?p.envase.toLowerCase():''].filter(Boolean).join(' ')};
    var wa=function(p){return WA+'?text='+encodeURIComponent('Hola, quiero consultar por '+full(p))};
    var link=function(p,cls){return '<a class="'+cls+'" href="'+esc(wa(p))+'" target="_blank" rel="noopener" aria-label="Consultar por '+esc(full(p))+' en WhatsApp">Consultar</a>'};
    var img=function(src,alt){return '<img src="'+esc(src)+'" alt="'+esc(alt)+'" loading="lazy" width="400" height="631">'};

    var card=function(p){
        var name='<span>'+esc(p.nombre)+'</span>'+(p.variante?' <span class="t">'+esc(p.variante)+'</span>':'')+(p.envase?' <span class="v">'+esc(p.envase)+'</span>':'');
        var tag=p.etiqueta?'<span class="product-tag'+(p.etiquetaColor==='bordo'?' product-tag-bordo':'')+'">'+esc(p.etiqueta)+'</span>':'';
        return '<article class="product">'+
            '<div class="product-media"><div class="product-photo">'+img(p.foto,p.alt||full(p))+'<h3 class="product-name">'+name+'</h3></div>'+tag+'</div>'+
            '<div class="product-text">'+(p.tipo?'<p class="product-kind">'+esc(p.tipo)+'</p>':'')+
            '<p class="product-desc">'+esc(p.descripcion)+'</p>'+link(p,'product-link')+'</div></article>';
    };
    /* Un producto con variedades se muestra en el catálogo como bloque con una foto por variedad */
    var variety=function(p){
        var items=p.variedades.map(function(v){
            return '<li><div class="product-media"><div class="product-photo">'+img(v.foto,[p.nombre,p.variante,'con',v.nombre.toLowerCase()].filter(Boolean).join(' '))+'</div></div><p>'+esc(v.nombre)+'</p></li>';
        }).join('');
        return '<article class="variety"><div class="variety-text">'+(p.tipo?'<p class="product-kind">'+esc(p.tipo)+'</p>':'')+
            '<h3>'+esc([p.nombre,p.variante].filter(Boolean).join(' '))+(p.envase?' <span class="v">'+esc(p.envase)+'</span>':'')+'</h3>'+
            '<p>'+esc(p.descripcion)+'</p>'+link(p,'text-link')+'</div><ul class="variety-list">'+items+'</ul></article>';
    };
    var visible=data.productos.filter(function(p){return !p.oculto});

    document.querySelectorAll('[data-productos]').forEach(function(box){
        var which=box.getAttribute('data-productos');
        box.innerHTML=visible.filter(function(p){return p[which]}).map(card).join('');
    });

    var cat=document.querySelector('[data-catalogo]'),nav=document.querySelector('[data-catalogo-nav]');
    if(cat){
        var html='',links='';
        (data.categorias||[]).forEach(function(c){
            var list=visible.filter(function(p){return p.categoria===c.id});
            if(!list.length)return;
            links+='<a href="#'+esc(c.id)+'">'+esc(c.nombre)+' <small>'+list.length+'</small></a>';
            html+='<section class="catalog-group" id="'+esc(c.id)+'" aria-labelledby="cat-'+esc(c.id)+'"><div class="wrap">'+
                '<header><h2 id="cat-'+esc(c.id)+'">'+esc(c.nombre)+'</h2>'+(c.bajada?'<p>'+esc(c.bajada)+'</p>':'')+'</header>'+
                '<div class="products">'+list.map(function(p){return p.variedades&&p.variedades.length?variety(p):card(p)}).join('')+'</div></div></section>';
        });
        cat.outerHTML=html;
        if(nav)nav.innerHTML=links;
    }
})();
