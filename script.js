const attributesList = ["vida","forca","agilidade","sorte","carisma","inteligencia","percepcao"];

const races = {
  Humano:{vida:1,percepcao:-1},
  Elfo:{forca:-1,percepcao:-1,agilidade:1,carisma:1},
  Anão:{forca:-1,inteligencia:1},
  Dragonborn:{carisma:-2,agilidade:1,forca:1},
  Orc:{carisma:-2,sorte:-1,vida:1,forca:2},
  Goblin:{carisma:-1},
  Tiefling:{carisma:2,sorte:1},
  Fada:{agilidade:2,vida:-1},
  Tritão:{vida:1,forca:1},
  "Meio-fera":{forca:2,carisma:-1}
};

function showTab(id){
  document.querySelectorAll('.tab').forEach(t=>t.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

function init(){
  for(let r in races){
    pRace.innerHTML += `<option>${r}</option>`;
  }

  attributesList.forEach(a=>{
    attributes.innerHTML += `<div>${a}: <input type='number' value='0' id='attr-${a}'></div>`;
  });

  for(let i=0;i<5;i++) addAttack();

  [4,6,8,10,12,20].forEach(d=>{
    diceGlobal.innerHTML += `<button onclick='rollDice(${d},"toolResult")'>D${d}</button>`;
    bossDice.innerHTML += `<button onclick='rollDice(${d},"bossDiceResult")'>D${d}</button>`;
  });

  notes.value = localStorage.getItem('notes')||"";
  notes.oninput = ()=> localStorage.setItem('notes', notes.value);

  mapUpload.onchange = loadMap;

  loadPlayers();
  loadBoss();
  loadMapState();
}

function addAttack(){
  attacks.innerHTML += `<div><input placeholder='Nome'><input placeholder='Dano'></div>`;
}

function savePlayer(){
  let total = 0;
  let attrs = {};

  attributesList.forEach(a=>{
    let val = Number(document.getElementById(`attr-${a}`).value);
    total += val;
    attrs[a]=val;
  });

  if(total>37) return alert("Passou de 37 pontos!");

  let raceBuff = races[pRace.value];
  for(let k in raceBuff){ attrs[k] += raceBuff[k]; }

  const attacksList = [...attacks.children].map(div=>{
    let i = div.querySelectorAll('input');
    return {name:i[0].value, dmg:i[1].value};
  });

  const player = {
    name:pName.value,
    class:pClass.value,
    race:pRace.value,
    attrs,
    attacks:attacksList
  };

  let players = JSON.parse(localStorage.getItem('players')||'[]');
  players.push(player);
  localStorage.setItem('players',JSON.stringify(players));

  loadPlayers();
}

function loadPlayers(){
  let players = JSON.parse(localStorage.getItem('players')||'[]');
  cards.innerHTML = players.map(p=>`
    <div class='card'>
      <h3>${p.name}</h3>
      <p>${p.class} - ${p.race}</p>
      <p>${Object.entries(p.attrs).map(([k,v])=>k+":"+v).join(' | ')}</p>
      <p>${p.attacks.map(a=>a.name+"("+a.dmg+")").join(', ')}</p>
    </div>
  `).join('');
}

function saveBoss(){
  const attacksList = [...bossAttacks.children].map(div=>{
    let i = div.querySelectorAll('input');
    return {name:i[0].value,dmg:i[1].value};
  });

  const boss = {
    name:bossName.value,
    max:bossMax.value,
    current:bossCurrent.value,
    attacks:attacksList
  };

  localStorage.setItem('boss',JSON.stringify(boss));
  loadBoss();
}

function loadBoss(){
  const boss = JSON.parse(localStorage.getItem('boss'));
  if(!boss) return;

  bossName.value=boss.name;
  bossMax.value=boss.max;
  bossCurrent.value=boss.current;

  bossAttacks.innerHTML="";
  boss.attacks?.forEach(a=>{
    bossAttacks.innerHTML += `<div><input value='${a.name}'><input value='${a.dmg}'></div>`;
  });

  const percent = (boss.current/boss.max)*100;
  bossLife.style.width = percent+"%";
}

function addBossAttack(){
  bossAttacks.innerHTML += `<div><input placeholder='Nome'><input placeholder='Dano'></div>`;
}

function rollDice(max, target){
  document.getElementById(target).innerText = Math.floor(Math.random()*max)+1;
}

function loadMap(e){
  const file = e.target.files[0];
  const reader = new FileReader();

  reader.onload = function(ev){
    mapContainer.innerHTML = `<img src='${ev.target.result}' id='mapImg'>`;
    localStorage.setItem('map', ev.target.result);

    mapContainer.onclick = function(ev){
      const x = ev.offsetX;
      const y = ev.offsetY;
      const text = prompt("Legenda:");

      const pin = document.createElement('div');
      pin.className='pin';
      pin.style.left=x+'px';
      pin.style.top=y+'px';
      pin.title=text;
      mapContainer.appendChild(pin);

      savePins();
    };
  };

  reader.readAsDataURL(file);
}

function savePins(){
  const pins = [...document.querySelectorAll('.pin')].map(p=>({
    x:p.style.left,
    y:p.style.top,
    text:p.title
  }));

  localStorage.setItem('pins',JSON.stringify(pins));
}

function loadMapState(){
  const map = localStorage.getItem('map');
  if(map){
    mapContainer.innerHTML = `<img src='${map}'>`;
  }

  const pins = JSON.parse(localStorage.getItem('pins')||'[]');
  pins.forEach(p=>{
    const pin = document.createElement('div');
    pin.className='pin';
    pin.style.left=p.x;
    pin.style.top=p.y;
    pin.title=p.text;
    mapContainer.appendChild(pin);
  });
}

init();