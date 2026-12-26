// Google Maps URLs work without a key. No Maps JavaScript is requested unless
// someone explicitly asks for a live search in a build with a browser key.
const maps='https://www.google.com/maps/';
const placeId=p=>p.mapsId?'&query_place_id='+encodeURIComponent(p.mapsId):'';
export function areaSearch(query=''){
  return maps+'search/?api=1&query='+encodeURIComponent([query.trim(),'near Amar Paradigm, Baner, Pune'].filter(Boolean).join(' '));
}
export function mapsListing(p){
  // Prefer a known outlet page over a name search, especially when two
  // branches with the same name are less than a block apart.
  if(!p.mapsId){
    const direct=[p.url,p.hoursUrl,p.menuUrl].find(url=>/^https:\/\/www\.google\.com\/maps(?:\/place\/|\?cid=\d+)/.test(url));
    if(direct)return direct;
  }
  const address=p.address||p.location||p.building||'';
  const locality=/\bPune\b/i.test(address)?'India':/\b(Baner|Balewadi)\b/i.test(address)?'Pune, India':'Baner, Pune, India';
  const query=[p.name,address!==p.name&&address,locality].filter(Boolean).join(', ');
  return maps+'search/?api=1&query='+encodeURIComponent(query)+placeId(p);
}
export function directions(p){
  const pin=p.mapsId?'&destination_place_id='+encodeURIComponent(p.mapsId):'';
  return maps+'dir/?api=1&destination='+p.lat+','+p.lon+pin+'&travelmode=walking';
}
export function streetView(p){
  return maps+'@?api=1&map_action=pano&viewpoint='+p.lat+','+p.lon;
}

const key=typeof __PLACES_BROWSER_KEY__==='string'?__PLACES_BROWSER_KEY__:'';
export const liveEnabled=!!key;
let loading;
async function loadPlaces(){
  if(!key)throw Error('Live search is off');
  if(!window.google?.maps?.importLibrary){
    loading??=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const done=error=>{
        delete window.littleBoroughMapsReady;
        if(error){loading=undefined;script.remove();reject(error);}
        else resolve();
      };
      window.littleBoroughMapsReady=()=>done();
      script.onerror=()=>done(Error('Could not load Maps'));
      script.async=true;
      script.src='https://maps.googleapis.com/maps/api/js?loading=async&v=weekly&key='+
        encodeURIComponent(key)+'&callback=littleBoroughMapsReady';
      document.head.append(script);
    });
    await loading;
  }
  await window.google.maps.importLibrary('places');
}

// The provider renders and attributes its own results. Use only the selected
// coordinates for this session. Never put results in the packaged directory.
export async function showLivePlaces(container,query,select,status){
  await loadPlaces();
  if(!container.isConnected)return;
  const list=document.createElement('gmp-place-search');
  list.selectable=true;
  const request=document.createElement('gmp-place-text-search-request');
  request.maxResultCount=10;
  list.append(document.createElement('gmp-place-all-content'),request);
  list.addEventListener('gmp-select',({place})=>{
    if(!container.isConnected||!place?.location)return;
    select({mapsId:place.id,lat:place.location.lat(),lon:place.location.lng()});
  });
  list.addEventListener('gmp-load',()=>status(list.places.length?'Choose a place to see its pin.':'No Google Maps results for this search.'));
  list.addEventListener('gmp-error',()=>status('Google Maps could not complete this search.'));
  container.append(list);
  request.locationBias={lat:18.5665964,lng:73.7720174};
  request.textQuery=query.trim()+' near Amar Paradigm, Baner, Pune';
}
