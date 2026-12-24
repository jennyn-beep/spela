const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.get("/health", (_, res) => res.json({ ok: true }));

// The solution and private character knowledge remain server-side.
const CASE = {
  id: "bjorkgarden",
  title: "Mordet på Björkgården",
  subtitle: "Julafton 2026 · Ett slutet rum · Fem misstänkta",
  intro: "Den förmögne fastighetsägaren Viktor Hallberg hittas död i sitt låsta arbetsrum på julafton. Fem personer befann sig på herrgården. Alla har något att dölja.",
  victim: "Viktor Hallberg, 58, fastighetsägare",
  suspects: [
    { id:"helena", name:"Helena Hallberg", age:54, role:"Victors fru", public:"Viktor hade nyligen sagt att han ville skiljas. Helena skulle förlora både trygghet och ekonomisk status vid en skilsmässa.", portrait:"H", color:"#9b6b78" },
    { id:"marcus", name:"Marcus Hallberg", age:32, role:"Victors son", public:"Marcus har stora skulder. Han bad sin pappa om pengar under kvällen och fick avslag.", portrait:"M", color:"#66849a" },
    { id:"sofia", name:"Sofia Lind", age:29, role:"Familjens advokat", public:"Viktor hade hotat att avslöja något om Sofias yrkesutövning.", portrait:"S", color:"#927eae" },
    { id:"erik", name:"Erik Andersson", age:61, role:"Hushållets förvaltare", public:"Erik har arbetat på Björkgården i 22 år. Han hittade kroppen och bar en mörkblå arbetsväst.", portrait:"E", color:"#6e8d7b" },
    { id:"karin", name:"Karin Berg", age:46, role:"Victors affärspartner", public:"Karin och Viktor grälade om en försvunnen summa pengar under middagen.", portrait:"K", color:"#aa805d" }
  ],
  locations: [
    { id:"office", name:"Arbetsrummet", desc:"Rummet där Viktor hittades. Dörren var låst när kroppen upptäcktes. Fönstret var stängt." },
    { id:"kitchen", name:"Köket", desc:"Erik säger att han tillbringade större delen av tiden här efter middagen." },
    { id:"hall", name:"Korridoren", desc:"Passagen mellan arbetsrummet, biblioteket och köket." },
    { id:"library", name:"Biblioteket", desc:"Här har flera av gästerna setts under kvällen." },
    { id:"dining", name:"Matsalen", desc:"Middagen avslutades omkring 21.00. Ett gräl hördes från bordet." }
  ],
  evidence: [
    { id:"e1", title:"Obduktionsrapport", type:"Forensik", place:"Rättsmedicin", desc:"Viktor dog av förgiftning. Dödstid uppskattas till 21.35–22.00. Inga tydliga yttre våldsskador. Ett mindre blåmärke finns på höger handled.", detail:"Den preliminära analysen visar att giftet intogs via munnen. Exakt bärare är ännu inte fastställd.", unlock:"start" },
    { id:"e2", title:"Glaset med rödvin", type:"Forensik", place:"Arbetsrummet", desc:"Glaset innehåller rester av rödvin, men den första analysen visar inget spår av den misstänkta substansen.", detail:"Det gör glaset mindre sannolikt som direkt förgiftningskälla, men utesluter inte att Viktor drack ur det tidigare.", unlock:"office" },
    { id:"e3", title:"Mörkblå tygfiber", type:"Forensik", place:"Arbetsrummet", desc:"Ett litet fragment av mörkblått tyg hittades under Victors vänstra fingernagel.", detail:"Fibern är ännu inte säkert kopplad till något plagg. Färg ensam räcker inte för identifiering.", unlock:"office" },
    { id:"e4", title:"Handskriven lapp", type:"Dokument", place:"Victors ficka", desc:"'Jag vet vad du gjorde. I morgon berättar jag allt. Du har fram till midnatt.' Ingen underskrift.", detail:"Papperet är av samma typ som används i herrgårdens arbetsrum. Handskriften är inte ännu verifierad.", unlock:"start" },
    { id:"e5", title:"Kaffekoppen", type:"Forensik", place:"Arbetsrummet", desc:"En kopp kaffe står på ett sidobord. Den är nästan orörd.", detail:"Koppen innehåller spår av samma gift som påvisats i magsäcksinnehållet. På koppens öra finns ett tydligt fingeravtryck som ännu inte identifierats.", unlock:"office" },
    { id:"e6", title:"Reservnyckeln", type:"Föremål", place:"Städskrubben", desc:"Erik uppger att han hämtade reservnyckeln här för att öppna arbetsrummet.", detail:"Nyckeln förvaras i ett skåp som normalt inte är låst. Flera personer känner till platsen.", unlock:"hall" },
    { id:"e7", title:"Köksjournalen", type:"Dokument", place:"Köket", desc:"En handskriven lista över vem som varit i köket under kvällen.", detail:"Anteckningarna visar att Erik lämnade köket vid 21.32 och återkom 21.51. Ingen orsak anges.", unlock:"kitchen" },
    { id:"e8", title:"Rivna kontoutdrag", type:"Dokument", place:"Biblioteket", desc:"Pappersrester i kaminen visar flera överföringar från ett av Victors bolag.", detail:"Tre betalningar har gått till ett konto kopplat till ett konsultbolag. Mottagarens namn saknas på de brända delarna.", unlock:"library" },
    { id:"e9", title:"Sönderslagen vas", type:"Föremål", place:"Arbetsrummet", desc:"En kristallvas ligger krossad på golvet nära skrivbordet.", detail:"Vasen verkar ha fallit efter att den slagits omkull. Den är inte mordvapnet. Ett tunt blodspår finns på en skärva.", unlock:"office" },
    { id:"e10", title:"Servett med anteckning", type:"Dokument", place:"Matsalen", desc:"På en servett står siffrorna 21:40 och initialerna 'E.A.'.", detail:"Anteckningen är gjord med blå bläckpenna. Det går inte att avgöra vem som skrev den.", unlock:"dining" }
  ],
  // Statements are deliberately incomplete. More details unlock through follow-up questions.
  interrogations: {
    erik: {
      intro:"Erik sitter stelt i biblioteket. Han håller händerna knäppta och svarar artigt, men verkar noga med sina formuleringar.",
      questions:[
        { id:"last_seen", q:"När såg du Viktor vid liv senast?", a:"Vid 21.10. Han gick in i arbetsrummet. Han bad mig ta med en kopp kaffe, men jag hann aldrig göra det. Jag hade annat att ta hand om." },
        { id:"where", q:"Vad gjorde du mellan 21.10 och 22.15?", a:"Jag var i köket större delen av tiden. Sedan gick jag genom korridoren mot arbetsrummet vid 22.10. Dörren var låst. Jag knackade, men fick inget svar." },
        { id:"entry", q:"Hur kom du in i arbetsrummet?", a:"Jag hämtade reservnyckeln i städskrubben. När jag öppnade dörren såg jag honom. Jag ringde polisen direkt." },
        { id:"argument", q:"Varför berättade du inte om grälet tidigare?", a:"Jag ville inte skapa onödig oro. Jag hörde Viktor höja rösten, men jag såg inte vem han pratade med." },
        { id:"voice", q:"Vem tror du att Viktor grälade med?", a:"Jag kan inte säga säkert. Rösten lät... bekant. Men det kan ha varit någon av gästerna." },
        { id:"vest", q:"Kan vi få undersöka din arbetsväst?", a:"Naturligtvis. Jag har inget att dölja. Den är min arbetsuniform." },
        { id:"kitchenlog", q:"Köksjournalen visar att du lämnade köket 21.32 till 21.51. Var var du?", a:"Jag gick för att hämta mer ved. Det är mitt ansvar när elden falnar. Jag tänkte inte att det var relevant." },
        { id:"coffee", q:"Vem gjorde kaffet?", a:"Jag satte på kaffet efter att Viktor bett om det. Men jag minns inte om jag själv bar in koppen. Jag ställde den på brickan i köket." },
        { id:"midnight", q:"Vad skulle hända vid midnatt?", a:"Jag vet inte. Viktor hade många hemligheter. Jag tänkte att lappen gällde någon av affärerna." },
        { id:"money", q:"Vet du något om de försvunna pengarna?", a:"Jag vet att Viktor misstänkte oegentligheter. Jag sköter inte bokföringen." }
      ]
    },
    helena: { intro:"Helena sitter med armarna i kors. Hon är behärskad, men hennes ögon är rödkantade.", questions:[
      {id:"where",q:"Var var du mellan 21.30 och 22.00?",a:"I vinterträdgården. Jag behövde vara ensam efter middagen."},
      {id:"divorce",q:"Stämde det att Viktor ville skiljas?",a:"Ja. Han sa det för tre dagar sedan. Men det betyder inte att jag ville se honom död."},
      {id:"note",q:"Känner du igen lappen?",a:"Nej. Men Viktor brukade hota människor när han ville få sin vilja igenom."},
      {id:"coffee",q:"Vet du vem som gjorde kaffe åt Viktor?",a:"Erik brukade alltid sköta det. Viktor litade på honom."}
    ]},
    marcus: { intro:"Marcus ser trött och irriterad ut. Han rör ständigt vid sin mobiltelefon.", questions:[
      {id:"where",q:"Var var du under den uppskattade dödstiden?",a:"På övervåningen. Jag ringde en vän. Jag kan visa samtalsloggen."},
      {id:"debt",q:"Hur stora är dina skulder?",a:"Det angår inte er. Okej, stora nog. Pappa vägrade hjälpa mig."},
      {id:"argument",q:"Bråkade du med Viktor?",a:"Ja, vid middagen. Men jag gick därifrån före nio."},
      {id:"blue",q:"Varför har du en mörkblå jacka?",a:"För att det är vinter? Den har jag haft hela kvällen."}
    ]},
    sofia: { intro:"Sofia har lagt sin telefon med skärmen nedåt på bordet. Hon verkar förberedd på frågorna.", questions:[
      {id:"where",q:"Var befann du dig mellan 21.30 och 22.00?",a:"I biblioteket. Jag gick igenom några handlingar."},
      {id:"threat",q:"Vad hotade Viktor att avslöja?",a:"Det rör en klientrelation. Jag kan inte kommentera det utan att bryta sekretessen."},
      {id:"note",q:"Har du sett den här lappen?",a:"Nej. Men formuleringen låter som Viktor."},
      {id:"money",q:"Känner du till överföringarna?",a:"Jag granskade bolagshandlingar tidigare i år. Jag såg inget som tydde på brott."}
    ]},
    karin: { intro:"Karin lutar sig bakåt och möter er blick utan att blinka. Hon verkar arg snarare än rädd.", questions:[
      {id:"where",q:"Var var du mellan 21.30 och 22.00?",a:"I matsalen och sedan i hallen. Jag behövde ringa ett samtal."},
      {id:"money",q:"Vad handlade grälet om?",a:"Viktor hade flyttat pengar från vårt gemensamma projekt. Jag ville veta vart de tagit vägen."},
      {id:"note",q:"Vad vet du om lappen i hans ficka?",a:"Viktor hade pressat flera av oss. Det kan ha varit riktat till vem som helst."},
      {id:"coffee",q:"Såg du någon gå in i arbetsrummet?",a:"Jag såg Erik komma från korridoren med en bricka tidigare på kvällen. Jag vet inte vad som fanns på den."}
    ]}
  },
  // Private solution: never sent to clients before a correct final accusation.
  solution: {
    killer:"erik",
    method:"Erik förgiftade kaffet som Viktor bett honom ordna. Giftet fanns i koppen, inte i vinglaset.",
    motive:"Viktor hade upptäckt att Erik i hemlighet fört över pengar från ett av bolagen under flera år. Lappen var riktad till Erik. Viktor tänkte konfrontera honom vid midnatt och därefter polisanmäla honom.",
    timeline:[
      "21.10 Viktor går in i arbetsrummet och ber om kaffe.",
      "21.24 Erik förbereder kaffet och tillsätter giftet.",
      "21.32 Erik lämnar köket med brickan. Han går till arbetsrummet och serverar kaffet.",
      "21.40 Viktor konfronterar Erik. Under tumultet får Viktor tag i Eriks mörkblå arbetsväst och river loss en fiber.",
      "21.51 Erik återvänder till köket. Viktor blir snabbt sämre och låser inte upp dörren.",
      "22.10 Erik hämtar reservnyckeln och iscensätter upptäckten."
    ],
    explanation:"Köksjournalen placerar Erik utanför köket vid rätt tid. Kaffet innehåller giftet, vinglaset gör det inte. Den mörkblå fibern kommer från Eriks arbetsväst. Lappen och de brända kontoutdragen visar motivet. Erik ljög om sin frånvaro från köket och om brickan."
  }
};

const rooms = new Map();
const safe = (s, n=500) => String(s || "").trim().slice(0,n);
const code = () => crypto.randomBytes(3).toString("hex").toUpperCase();

function publicState(room) {
  return {
    code: room.code,
    case: { title: CASE.title, subtitle: CASE.subtitle, intro: CASE.intro, victim: CASE.victim, suspects: CASE.suspects, locations: CASE.locations },
    players: [...room.players.values()].map(p => ({id:p.id,name:p.name,online:p.online})),
    evidence: room.evidence,
    log: room.log.slice(-80),
    unlockedInterviews: [...room.unlockedInterviews],
    status: room.status,
    accusation: room.status === "solved" ? room.accusation : null
  };
}
function broadcast(room) { io.to(room.code).emit("state", publicState(room)); }
function addLog(room, type, text, by="Utredningen") {
  room.log.push({id:crypto.randomUUID(),type,text,by,at:new Date().toISOString()});
}
function getRoom(socket) { return socket.data.room ? rooms.get(socket.data.room) : null; }

io.on("connection", socket => {
  socket.on("createRoom", ({name}, cb) => {
    const playerName = safe(name,24) || "Utredare";
    let c = code(); while (rooms.has(c)) c = code();
    const room = {code:c, players:new Map(), evidence:CASE.evidence.filter(e=>e.unlock==="start"), log:[], unlockedInterviews:new Set(), status:"active", accusation:null};
    room.players.set(socket.id,{id:socket.id,name:playerName,online:true});
    rooms.set(c,room); socket.join(c); socket.data.room=c;
    addLog(room,"system",`${playerName} skapade utredningsrummet.`);
    cb && cb({ok:true,code:c,state:publicState(room)});
    broadcast(room);
  });
  socket.on("joinRoom", ({code:raw,name}, cb) => {
    const c = safe(raw,8).toUpperCase(), room=rooms.get(c);
    if (!room) return cb && cb({ok:false,error:"Rummet hittades inte. Kontrollera koden."});
    if (room.players.size >= 3 && !room.players.has(socket.id)) return cb && cb({ok:false,error:"Rummet är fullt. Max tre utredare."});
    const playerName=safe(name,24)||"Utredare";
    room.players.set(socket.id,{id:socket.id,name:playerName,online:true});
    socket.join(c); socket.data.room=c;
    addLog(room,"system",`${playerName} anslöt till utredningen.`);
    cb && cb({ok:true,state:publicState(room)});
    broadcast(room);
  });
  socket.on("investigate", ({target}, cb) => {
    const room=getRoom(socket); if(!room || room.status!=="active") return;
    const loc=CASE.locations.find(x=>x.id===target);
    if(!loc) return;
    const newly=CASE.evidence.filter(e=>e.unlock===target && !room.evidence.some(x=>x.id===e.id));
    newly.forEach(e=>room.evidence.push(e));
    addLog(room,"discovery",`Ni undersöker ${loc.name}. ${loc.desc}`,room.players.get(socket.id)?.name);
    newly.forEach(e=>addLog(room,"evidence",`Nytt bevis: ${e.title}. ${e.desc}`, "Forensiken"));
    broadcast(room); cb && cb({ok:true});
  });
  socket.on("interview", ({suspect,question}, cb) => {
    const room=getRoom(socket); if(!room || room.status!=="active") return;
    const person=CASE.suspects.find(s=>s.id===suspect), interview=CASE.interrogations[suspect];
    if(!person || !interview) return cb && cb({ok:false,error:"Förhöret kunde inte öppnas."});
    room.unlockedInterviews.add(suspect);
    if(!question) {
      cb && cb({ok:true,intro:interview.intro,questions:interview.questions.map(q=>({id:q.id,q:q.q}))});
      broadcast(room); return;
    }
    const item=interview.questions.find(q=>q.id===question);
    if(!item) return cb && cb({ok:false,error:"Frågan finns inte."});
    const response={suspect:person.name,question:item.q,answer:item.a};
    addLog(room,"interview",`${person.name}: "${item.a}"`,room.players.get(socket.id)?.name);
    broadcast(room); cb && cb({ok:true,response});
  });
  socket.on("chat", ({text:message}, cb) => {
    const room=getRoom(socket); if(!room || room.status!=="active") return;
    const p=room.players.get(socket.id); if(!p) return;
    const msg=safe(message,500); if(!msg) return;
    addLog(room,"chat",msg,p.name); broadcast(room); cb && cb({ok:true});
  });
  socket.on("accuse", ({suspect,reason}, cb) => {
    const room=getRoom(socket); if(!room || room.status!=="active") return;
    const p=room.players.get(socket.id); if(!p) return;
    if(suspect===CASE.solution.killer) {
      room.status="solved";
      room.accusation={by:p.name,suspect,reason:safe(reason,800),solution:CASE.solution};
      addLog(room,"solved",`${p.name} pekade ut rätt gärningsperson. Fallet är löst!`);
      cb && cb({ok:true,correct:true,solution:CASE.solution});
    } else {
      addLog(room,"wrong",`${p.name} anklagade ${CASE.suspects.find(s=>s.id===suspect)?.name || "en misstänkt"}. Anklagelsen håller inte. Utredningen fortsätter.`);
      cb && cb({ok:true,correct:false});
    }
    broadcast(room);
  });
  socket.on("disconnect", () => {
    const room=getRoom(socket); if(!room) return;
    const p=room.players.get(socket.id); if(p) { p.online=false; addLog(room,"system",`${p.name} tappade anslutningen.`); broadcast(room); }
  });
});

server.listen(PORT, () => console.log(`Mordutredarna kör på port ${PORT}`));
