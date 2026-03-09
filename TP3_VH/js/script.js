document.addEventListener("DOMContentLoaded", function() {

    // =============================
    // MAP BASE
    // =============================
   const map = L.map('map', {
    zoomAnimation: false
}).setView([45.52425, -73.60020], 15);

// Échelle graphique
L.control.scale({
    position: 'bottomleft',  
    metric: true,           
    imperial: false,         
    maxWidth: 150             
}).addTo(map);

// Couches base
    const esri = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'Tiles © Esri' }
    );

    const cartoDB = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}{r}.png',
        { attribution: '&copy; OpenStreetMap &copy; CARTO', 
            subdomains: 'abcd', minZoom: 11, maxZoom: 20 }
    ).addTo(map);


    L.control.layers({ 'Esri': esri, 'CartoDB Voyager': cartoDB }).addTo(map);


    // =============================
    // Couches- variables
    // =============================
    let patrimoineLayer = null;
    let mileEndLayer = null;
    let vanHornePolygon = null;

    let polygoneIM = null;
    let polygoneIM2 = null;
    let polygoneIM3 = null;
    let polygoneIM4 = null;

    let polygoneArt = null;
    let polygoneArt2 = null;

    let polygoneServC = null;

    let zoomProjectsLayer = L.layerGroup();
    let restoCafesLayer = null;

   let reseauCyclableLayer = null;


    // =============================
    //Legende
    // =============================

// légende de la vue générale
function showLegendGenerale() {
    const legend = document.getElementById("legend");
    legend.innerHTML = `
        <strong>Légende :</strong><br>
    <div class="legend-item">
        <img src="img/office3.png" alt="Patrimoine">
        Patrimoine industriel du Mile‑End
    </div>
        <span class="legend-color parcs"></span> Parcs Publics<br>
        <span class="legend-color mileend"></span> Limite quartier Mile-end<br>
        <span class="legend-color reseau"></span> Réseau cyclable de Montréal<br>
     
    `;
    legend.style.display = "block";
}

// légende détaillée de Van Horne
function showLegendVanHorne() {
    const legend = document.getElementById("legend");
    legend.innerHTML = `
        <strong>Légende :</strong><br>
        <img src="img/office3.png" alt="Bureau" style="width:20px; height:20px; vertical-align:middle;"> Patrimoine industriel du Mile‑End<br>
        <img src="img/resto3.png" alt="Resto" style="width:20px; height:20px; vertical-align:middle;"> Restaurants et cafés <br>
        <span class="legend-color patrimoine"></span> L’entrepôt Van Horne <br>
        <span class="legend-color ateliers"></span> Ateliers d'artistes<br>
        <span class="legend-color projets"></span> Projets immobiliers en développement <br>
        <span class="legend-color parcs"></span> Parcs Publics<br>
        <span class="legend-color reseau"></span> Réseau cyclable de Montréal<br>
    `;
    legend.style.display = "block";
}
    // =============================
    // Pop-up bâtiments insdustriels
    // =============================
    function createPopupContent(props) {
        const usage = props["Usage actuel"] || props["Usage Actuel"] || "N/A";
        const date = props["Date de construction"] || "N/A";
        const img = props["Imagen"] ? `<img src="${props["Imagen"]}" style="width:100%; margin-top:5px;">` : "";
        return `
            <div style="width:240px">
                <h3>${props["Nom"] || "Sans nom"}</h3>
                <p><strong>Date :</strong> ${date}</p>
                <p><strong>Adresse :</strong> ${props["Adresse"] || "N/A"}</p>
                <p><strong>Usage actuel :</strong> ${usage}</p>
                ${img}
            </div>
        `;
    }



    // =============================
    // Charger du GeoJSON : reseau_cyclable.geojson
    // =============================

        fetch('data/reseau_cyclable.geojson')
            .then(res => res.json())
            .then(data => {
                reseauCyclableLayer = L.geoJSON(data, {
                    style: {
                        color: '#8bab95',
                        weight: 1.2,
                        dashArray: '0,0',
                        opacity: 1
                    },
                    onEachFeature: (feature, layer) => {
                        if (feature.properties && feature.properties.Nom) {
                            layer.bindPopup(`<b>${feature.properties.Nom}</b>`);
                        }
                    }
                }).addTo(map);
            })
            .catch(err => console.error("Erreur chargement reseau_cyclable.geojson:", err));

    // =============================
    // ZOOM1_VUE GÉNÉRALE
    // =============================
    function loadVueGenerale() {
        map.setView([45.52425, -73.60020], 15.5);
        showLegendGenerale();
        // document.getElementById("legend").style.display = "none";


 
        // =============================
        // PATRIMOINE INDUSTRIEL-geojson
        // =============================

        // Patrimoine
        if(!patrimoineLayer){
            fetch('data/patrimoine_industriel.geojson')
            .then(res => res.json())
            .then(data => {

                const officeIcon = L.icon({
                    iconUrl:'img/office3.png',
                    iconSize:[30,30],
                    iconAnchor:[15,30],
                    popupAnchor:[0,-30]
                });

                patrimoineLayer = L.geoJSON(data, {
                    pointToLayer: (feature, latlng) => {
                        if(feature.properties["Nom"]==="Entrepôt Van Horne"){
                            const marker = L.marker(latlng, {
                                icon: L.icon({
                                    iconUrl:'img/office2.png',
                                    iconSize:[35,35],
                                    iconAnchor:[17,35],
                                    popupAnchor:[0,-35]
                                })
                            });
                            let visible = true;
                            setInterval(()=>{
                                if(marker._icon) marker._icon.style.opacity = visible ? 1 : 0.1;  //icône qui clignote
                                visible = !visible;
                            },1000);
                            return marker;
                        }
                        return L.marker(latlng, { icon: officeIcon });
                    },
                    onEachFeature: (feature, layer) => {
                        layer.bindPopup(createPopupContent(feature.properties), {offset:[0,-35], maxWidth:250});
                        if(feature.properties["Nom"]==="Entrepôt Van Horne"){
                            layer.on('click', loadVueVanHorne);
                        }
                    }
                }).addTo(map);

            });
        } else if(!map.hasLayer(patrimoineLayer)){
            patrimoineLayer.addTo(map);
        }

        // Limite du qartier Mile End 
        if(!mileEndLayer){
            fetch('data/mileend_limit.geojson')
            .then(res=>res.json())
            .then(data=>{
                mileEndLayer = L.geoJSON(data, {
                    style:{
                        color:'#d89d20',
                        weight:5,
                        dashArray:'6,9',
                        fillColor:'#e6b95b',
                        fillOpacity:0.5
                    }
                }).addTo(map);
            });
        } else if(!map.hasLayer(mileEndLayer)){
            mileEndLayer.addTo(map);
        }
    }



    // =============================
    //  PATRIMOINE MILE END- changement de zoom
    // =============================
function loadVueVanHorne() {

    document.getElementById("legend").style.display="block";

    if (mileEndLayer && map.hasLayer(mileEndLayer)){
        map.removeLayer(mileEndLayer);
    }

    map.flyTo([45.52827,-73.60405],17.5);

    // reabrir popup de Van Horne cuando termina el zoom
    map.once('moveend', () => {
        if (patrimoineLayer) {
            patrimoineLayer.eachLayer(layer => {
                if (layer.feature && layer.feature.properties["Nom"] === "Entrepôt Van Horne") {
                    layer.openPopup();
                }
            });
        }
    });

    showLegendVanHorne();

        // =============================
        // ENTREPÔT VAN HORNE-changement de zoom
        // =============================

        if(!vanHornePolygon){

            const coords = [

                [45.528053074821884,-73.60598507315757],
                [45.52808482561588,-73.6057786061113],
                [45.52810070100574,-73.60546386976067],
                [45.52809717314162,-73.60429556842719],
                [45.52810945432884,-73.60427193959836],
                [45.52812813784726,-73.6042643197589],
                [45.52815126981406,-73.60426495474536],
                [45.528168618782615,-73.60428717927662],
                [45.52825018242808,-73.60446425096922],
                [45.528263434083186,-73.60539702166521],
                [45.528247835695765,-73.60599123700207],
                [45.528053074821884,-73.60598507315757]

            ];

            vanHornePolygon = L.polygon(coords,{
                color:'#cc941f',
                weight:1,
                fillColor:'#cc941f',
                fillOpacity:1
            });

         
        }

        if(!map.hasLayer(vanHornePolygon)){
            vanHornePolygon.addTo(map);
        }



        // =============================
        // ZOOM 2 _ZONE VAN HORNE
        // =============================


         // Futurs projets immobiliers     
        if(!polygoneIM){

            polygoneIM = L.polygon([
                [45.52801644248589,-73.60240285829535],
                [45.52767437318556,-73.60271503605334],
                [45.527603342140594,-73.6025469403373],
                [45.52761455757488,-73.60231480815902],
                [45.527874381171216,-73.60208801235207],
                [45.52801644248589,-73.60240285829535]
            ],{
                color:'#21838f',
                fillColor:'#21838f',
                fillOpacity:0.5,
                weight:2,
                dashArray:'4,4'
            });

            polygoneIM.bindPopup("<b>Projet logements abordables A </b><br> Hauteur: Max 5 étages, 20 mètres. <br> Adresse: 15, rue Bernard Est. <br>Lot:2 334 589");

            zoomProjectsLayer.addLayer(polygoneIM);
        }


        if(!polygoneIM2){

            polygoneIM2 = L.polygon([
                [45.52741267943037,-73.60213337152771],
                [45.527246316331826,-73.6017891755383],
                [45.52781643501589,-73.60125820653212],
                [45.5279734502944,-73.60162908438097]
            ],{
                color:'#21838f',
                fillColor:'#21838f',
                fillOpacity:0.5,
                weight:2,
                dashArray:'4,4'
            });

            polygoneIM2.bindPopup("<b>Projet logements abordables B</b><br> Hauteur: Max 4 étages, 16 mètres. <br> Adresse: 5791, boulevard Saint-Laurent. <br>Lot:2 334 585");

            zoomProjectsLayer.addLayer(polygoneIM2);
        }
        if(!polygoneIM3){

            polygoneIM3 = L.polygon([
               [45.52616305847366,-73.59996593295469], 
               [45.52603529695142,-73.60008120091703], 
               [45.52641496477423,-73.6009156033315], 
               [45.52654152014591,-73.60079173328273], 
               [45.52616305847366,-73.59996593295469]
            ],{
                color:'#21838f',
                fillColor:'#21838f',
                fillOpacity:0.5,
                weight:2,
                dashArray:'4,4'
            });

            polygoneIM3.bindPopup("<b>Projet logements abordables C</b><br> 65 à 80 logements et rez-de-chaussée commercial. <br> Adresse: 5791, boulevard Saint-Laurent. <br>Lot: 1 866 540");

            zoomProjectsLayer.addLayer(polygoneIM3);
        }
        if(!polygoneIM4){

            polygoneIM4 = L.polygon([
                [45.529236991779754,-73.60510721223584], 
                [45.52890474623126,-73.60541700195292], 
                [45.52905017381758,-73.60572998537847], 
                [45.52937458784626,-73.60541380824444], 
                [45.529236991779754,-73.60510721223584]
            ],{
                color:'#21838f',
                fillColor:'#21838f',
                fillOpacity:0.5,
                weight:2,
                dashArray:'4,4'
            });

            polygoneIM4.bindPopup("<b>Projet logements mixte D </b><br> Hauteur: 25 étages. <br> Adresse: 6199, boul. Saint-Laurent. <br>Lot: 1 284 2975");

            zoomProjectsLayer.addLayer(polygoneIM4);
        }

        // Ateliers d'artistes
        if(!polygoneArt){

            polygoneArt = L.polygon([
            [45.52797895645989,-73.60759019592186], 
            [45.527829601120146,-73.60804379946093], 
            [45.52764211194145,-73.60847472282322], 
            [45.52723853141882,-73.60923677676956], 
            [45.52706692937451,-73.60888296600865], 
            [45.5272575982807,-73.60860626784972], 
            [45.52747686672345,-73.60820256069977], 
            [45.527829601120146,-73.6071910248068], 
            [45.52790904549926,-73.60724092119645], 
            [45.52787726776097,-73.60731803379785], 
            [45.52795671207275,-73.60737700225789], 
            [45.52790586772619,-73.60751308331992], 
            [45.52797895645989,-73.60759019592186]  
            ],{
                color:'#a0a5ed',
                fillColor:'#a0a5ed',
                fillOpacity:0.7,
                weight:1.5
            });

            polygoneArt.bindPopup("<b>135 Avenue Van Horne </b><br> Ateliers d'artistes");

            zoomProjectsLayer.addLayer(polygoneArt);
        }
        if(!polygoneArt2){

            polygoneArt2 = L.polygon([
            [45.52930811811663,-73.60054659515598], 
            [45.52916173501589,-73.60068241652738], 
            [45.52896655695602,-73.60026102201584], 
            [45.529303238686,-73.5984640007918], 
            [45.52942278461222,-73.59869733494331], 
            [45.52914465696236,-73.60020181782804], 
            [45.52930811811663,-73.60054659515598] 
            ],{
                color:'#a0a5ed',
                fillColor:'#a0a5ed',
                fillOpacity:0.7,
                weight:1.5
            });

            polygoneArt2.bindPopup("<b>5795 Av. de Gaspé </b><br> Ateliers d'artistes");

            zoomProjectsLayer.addLayer(polygoneArt2);
        }

        if(!polygoneServC){

            polygoneServC = L.polygon([
                [45.52626671383405,-73.60062313238242],
                [45.52609194596397,-73.60078141077844],
                [45.52585329654684,-73.60026184473898],
                [45.526032886353846,-73.60010700717731]
            ],{
                color:'#757bf7',
                fillColor:'#757bf7',
                fillOpacity:0.7,
                weight:1.5
            });

            polygoneServC.bindPopup("<b>Projet de rénovation social</b><br>Centre communautaire 5611 CLARK<br> OBNL et COOP recherchées");

            zoomProjectsLayer.addLayer(polygoneServC);
        }


        if(map.getZoom()>=17){
            zoomProjectsLayer.addTo(map);
        }


        
        // Restaurants et cafés
    
        if(!restoCafesLayer){

            fetch('data/Restos_cafes.geojson')
            .then(res=>res.json())
            .then(data=>{

                const restoIcon = L.icon({
                    iconUrl:'img/resto3.png',
                    iconSize:[30,30],
                    iconAnchor:[15,30],
                    popupAnchor:[0,-30]
                });

                restoCafesLayer = L.geoJSON(data,{
                    pointToLayer:(feature,latlng)=>L.marker(latlng,{icon:restoIcon}),
                    onEachFeature:(feature,layer)=>{
                        layer.bindPopup(feature.properties["Nom"]||"Sans nom");
                    }
                });

                if(map.getZoom()>=17){
                    restoCafesLayer.addTo(map);
                }

            });

        }

    }
 
    // =============================
    // GESTION ZOOM
    // =============================
    
    map.on('zoomstart', () => {
    map.closePopup();   // cierra todas las fenêtres contextuelles
});
    map.on('zoomend',()=>{

        if(map.getZoom()>=17){

            if(!map.hasLayer(zoomProjectsLayer)){
                zoomProjectsLayer.addTo(map);
            }

            if(restoCafesLayer && !map.hasLayer(restoCafesLayer)){
                restoCafesLayer.addTo(map);
            }

        }else{

            if(map.hasLayer(zoomProjectsLayer)){
                map.removeLayer(zoomProjectsLayer);
            }

            if(restoCafesLayer && map.hasLayer(restoCafesLayer)){
                map.removeLayer(restoCafesLayer);
            }

        }

    });


    // =============================
    // BOUTONS OVERLAY- images du projet Van Horne
    // =============================
const btnGenerale = document.getElementById('btn-vue-generale'); 
const btnVanHorne = document.getElementById('btn-vue-vanhorne'); 
const btnImages = document.getElementById("btn-images-projet"); 
const overlay = document.getElementById("project-overlay"); 
const closeOverlay = document.getElementById("close-overlay"); 
        if (btnGenerale) btnGenerale.addEventListener('click', loadVueGenerale); 
        if (btnVanHorne) btnVanHorne.addEventListener('click', loadVueVanHorne); 

        if (btnImages && overlay && closeOverlay) { btnImages.addEventListener("click", 
            () => overlay.classList.remove("overlay-hidden")); 
            closeOverlay.addEventListener("click", () => overlay.classList.add("overlay-hidden")); 
            overlay.addEventListener("click", e => { if (e.target === overlay) 
                overlay.classList.add("overlay-hidden");
             }); 
            }




    loadVueGenerale();

});