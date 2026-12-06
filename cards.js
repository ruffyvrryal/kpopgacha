// =====================================================================
//  CARD LIST  -  this is the ONLY file you edit to add cards.
//
//  To add a card:
//   1. Put the image in the  cards  folder (1200 x 1800 px, WebP or PNG).
//   2. Add one line below, like this:
//        {id:'ive-yujin-03', g:'IVE', m:'Yujin', r:'rare', img:'cards/ive-yujin-03.webp'},
//   3. Upload cards.js and the new image to Vercel again.
//
//  id   = a unique name for the card. Never reuse or rename an id, because
//         players' saved collections use it. Add NEW cards at the end of a group.
//  g    = group name (must match the group names in GROUPS below)
//  m    = member name
//  r    = 'common', 'rare' or 'legendary'
//  img  = OPTIONAL. If you leave it out, the photo is found automatically at
//         cards/<group>/<idol>/<idol>_<group>_<rarity>_<number>.webp  (see cards/FILENAMES.txt).
//         Only add img:'...' if a card's photo lives somewhere else.
//
//  The cards below are PLACEHOLDERS (no image). Delete them as you add real ones.
// =====================================================================

// The order of the sections in the photobook:
window.GROUPS = ['IVE','BLACKPINK','ILLIT','KiiiKiii','LE SSERAFIM','aespa','NMIXX','BABYMONSTER','NewJeans','ITZY'];

window.CARDS = [
  // ----- IVE -----
  {id:'ive-yujin-01', g:'IVE', m:'Yujin', r:'common'},
  {id:'ive-yujin-02', g:'IVE', m:'Yujin', r:'legendary'},
  {id:'ive-gaeul-01', g:'IVE', m:'Gaeul', r:'common'},
  {id:'ive-gaeul-02', g:'IVE', m:'Gaeul', r:'rare'},
  {id:'ive-rei-01', g:'IVE', m:'Rei', r:'common'},
  {id:'ive-wonyoung-01', g:'IVE', m:'Wonyoung', r:'common'},
  {id:'ive-liz-01', g:'IVE', m:'Liz', r:'common'},
  {id:'ive-leeseo-01', g:'IVE', m:'Leeseo', r:'common'},
  // ----- BLACKPINK -----
  {id:'blackpink-jisoo-01', g:'BLACKPINK', m:'Jisoo', r:'common'},
  {id:'blackpink-jisoo-02', g:'BLACKPINK', m:'Jisoo', r:'legendary'},
  {id:'blackpink-jennie-01', g:'BLACKPINK', m:'Jennie', r:'common'},
  {id:'blackpink-jennie-02', g:'BLACKPINK', m:'Jennie', r:'rare'},
  {id:'blackpink-rose-01', g:'BLACKPINK', m:'Rosé', r:'common'},
  {id:'blackpink-lisa-01', g:'BLACKPINK', m:'Lisa', r:'common'},
  // ----- ILLIT -----
  {id:'illit-yunah-01', g:'ILLIT', m:'Yunah', r:'common'},
  {id:'illit-yunah-02', g:'ILLIT', m:'Yunah', r:'legendary'},
  {id:'illit-minju-01', g:'ILLIT', m:'Minju', r:'common'},
  {id:'illit-minju-02', g:'ILLIT', m:'Minju', r:'rare'},
  {id:'illit-moka-01', g:'ILLIT', m:'Moka', r:'common'},
  {id:'illit-wonhee-01', g:'ILLIT', m:'Wonhee', r:'common'},
  {id:'illit-iroha-01', g:'ILLIT', m:'Iroha', r:'common'},
  // ----- KiiiKiii -----
  {id:'kiiikiii-jiyu-01', g:'KiiiKiii', m:'Jiyu', r:'common'},
  {id:'kiiikiii-jiyu-02', g:'KiiiKiii', m:'Jiyu', r:'legendary'},
  {id:'kiiikiii-lea-01', g:'KiiiKiii', m:'Lea', r:'common'},
  {id:'kiiikiii-lea-02', g:'KiiiKiii', m:'Lea', r:'rare'},
  {id:'kiiikiii-sui-01', g:'KiiiKiii', m:'Sui', r:'common'},
  {id:'kiiikiii-haum-01', g:'KiiiKiii', m:'Haum', r:'common'},
  {id:'kiiikiii-kya-01', g:'KiiiKiii', m:'Kya', r:'common'},
  // ----- LE SSERAFIM -----
  {id:'lesserafim-chaewon-01', g:'LE SSERAFIM', m:'Chaewon', r:'common'},
  {id:'lesserafim-chaewon-02', g:'LE SSERAFIM', m:'Chaewon', r:'legendary'},
  {id:'lesserafim-sakura-01', g:'LE SSERAFIM', m:'Sakura', r:'common'},
  {id:'lesserafim-sakura-02', g:'LE SSERAFIM', m:'Sakura', r:'rare'},
  {id:'lesserafim-yunjin-01', g:'LE SSERAFIM', m:'Yunjin', r:'common'},
  {id:'lesserafim-kazuha-01', g:'LE SSERAFIM', m:'Kazuha', r:'common'},
  {id:'lesserafim-eunchae-01', g:'LE SSERAFIM', m:'Eunchae', r:'common'},
  // ----- aespa -----
  {id:'aespa-karina-01', g:'aespa', m:'Karina', r:'common'},
  {id:'aespa-karina-02', g:'aespa', m:'Karina', r:'legendary'},
  {id:'aespa-giselle-01', g:'aespa', m:'Giselle', r:'common'},
  {id:'aespa-giselle-02', g:'aespa', m:'Giselle', r:'rare'},
  {id:'aespa-winter-01', g:'aespa', m:'Winter', r:'common'},
  {id:'aespa-ningning-01', g:'aespa', m:'Ningning', r:'common'},
  // ----- NMIXX -----
  {id:'nmixx-lily-01', g:'NMIXX', m:'Lily', r:'common'},
  {id:'nmixx-lily-02', g:'NMIXX', m:'Lily', r:'legendary'},
  {id:'nmixx-haewon-01', g:'NMIXX', m:'Haewon', r:'common'},
  {id:'nmixx-haewon-02', g:'NMIXX', m:'Haewon', r:'rare'},
  {id:'nmixx-sullyoon-01', g:'NMIXX', m:'Sullyoon', r:'common'},
  {id:'nmixx-bae-01', g:'NMIXX', m:'Bae', r:'common'},
  {id:'nmixx-jiwoo-01', g:'NMIXX', m:'Jiwoo', r:'common'},
  {id:'nmixx-kyujin-01', g:'NMIXX', m:'Kyujin', r:'common'},
  // ----- BABYMONSTER -----
  {id:'babymonster-ruka-01', g:'BABYMONSTER', m:'Ruka', r:'common'},
  {id:'babymonster-ruka-02', g:'BABYMONSTER', m:'Ruka', r:'legendary'},
  {id:'babymonster-pharita-01', g:'BABYMONSTER', m:'Pharita', r:'common'},
  {id:'babymonster-pharita-02', g:'BABYMONSTER', m:'Pharita', r:'rare'},
  {id:'babymonster-asa-01', g:'BABYMONSTER', m:'Asa', r:'common'},
  {id:'babymonster-ahyeon-01', g:'BABYMONSTER', m:'Ahyeon', r:'common'},
  {id:'babymonster-rami-01', g:'BABYMONSTER', m:'Rami', r:'common'},
  {id:'babymonster-rora-01', g:'BABYMONSTER', m:'Rora', r:'common'},
  {id:'babymonster-chiquita-01', g:'BABYMONSTER', m:'Chiquita', r:'common'},
  // ----- NewJeans -----
  {id:'newjeans-minji-01', g:'NewJeans', m:'Minji', r:'common'},
  {id:'newjeans-minji-02', g:'NewJeans', m:'Minji', r:'legendary'},
  {id:'newjeans-hanni-01', g:'NewJeans', m:'Hanni', r:'common'},
  {id:'newjeans-hanni-02', g:'NewJeans', m:'Hanni', r:'rare'},
  {id:'newjeans-haerin-01', g:'NewJeans', m:'Haerin', r:'common'},
  {id:'newjeans-hyein-01', g:'NewJeans', m:'Hyein', r:'common'},
  // ----- ITZY -----
  {id:'itzy-yeji-01', g:'ITZY', m:'Yeji', r:'common'},
  {id:'itzy-yeji-02', g:'ITZY', m:'Yeji', r:'legendary'},
  {id:'itzy-lia-01', g:'ITZY', m:'Lia', r:'common'},
  {id:'itzy-lia-02', g:'ITZY', m:'Lia', r:'rare'},
  {id:'itzy-ryujin-01', g:'ITZY', m:'Ryujin', r:'common'},
  {id:'itzy-chaeryeong-01', g:'ITZY', m:'Chaeryeong', r:'common'},
  {id:'itzy-yuna-01', g:'ITZY', m:'Yuna', r:'common'},
];

// ---- Automatic photo paths: just drop photos into the folders, no edits needed. ----
// Photos can be webp, jpg, jpeg, png or avif: the site finds whichever file you uploaded.
// IMG_EXT is just the type it tries first.
window.IMG_EXT = 'webp';
(function(){
  function slug(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
  // Where photos live: your Supabase Storage bucket (default when SUPABASE_URL is set) or the local cards/ folder.
  // Set window.CARD_PHOTOS='local' in supabase-config.js to use the cards/ folder instead.
  // In Supabase Storage all photos sit together in the bucket (no folders needed). Set window.CARD_FOLDERS=true to use folders there too.
  var BASE='cards/',FLAT=false;
  if(window.CARD_PHOTOS!=='local'&&window.SUPABASE_URL){FLAT=!window.CARD_FOLDERS;BASE=String(window.SUPABASE_URL).replace(/\/+$/,'')+'/storage/v1/object/public/'+(window.CARD_BUCKET||'cards')+'/'}
  window.CARDS.forEach(function(c){
    if(c.img!==undefined)return;
    var n=(String(c.id).match(/-(\d+)$/)||[])[1];if(!n)return;
    var g=slug(c.g),m=slug(c.m);
    c.img=BASE+(FLAT?'':g+'/'+m+'/')+m+'_'+g+'_'+c.r+'_'+n+'.'+window.IMG_EXT;
  });
})();
