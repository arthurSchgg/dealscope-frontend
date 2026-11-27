'use strict';
const taxonomy={
  "mouse": [
    "Mouse",
    "\\b(mouse[s]?|rato gamer)\\b",
    [
      "connection",
      "dpi",
      "sensor",
      "dock",
      "rgb",
      "color"
    ]
  ],
  "keyboard": [
    "Teclado",
    "\\b(teclado[s]?|keyboard[s]?)\\b",
    [
      "connection",
      "technology",
      "layout",
      "switch",
      "standard",
      "rgb",
      "color"
    ]
  ],
  "headset": [
    "Headset e fones",
    "\\b(headset[s]?|headphone[s]?|fone[s]?)\\b",
    [
      "connection",
      "microphone",
      "color",
      "rgb"
    ]
  ],
  "monitor": [
    "Monitor",
    "\\b(monitor[es]?)\\b",
    [
      "size",
      "resolution",
      "refresh",
      "panel"
    ]
  ],
  "gpu": [
    "Placa de vídeo",
    "\\b(placa[s]? de video|gpu|geforce|radeon|rtx|gtx|rx\\s*[0-9])\\b",
    [
      "chipset",
      "memory",
      "memorytype"
    ]
  ],
  "cpu": [
    "Processador",
    "\\b(processador[es]?|cpu|ryzen|core i[3579]|core ultra)\\b",
    [
      "chipset",
      "socket",
      "cores"
    ]
  ],
  "motherboard": [
    "Placa-mãe",
    "\\b(placa[s]?[- ]mae|motherboard)\\b",
    [
      "socket",
      "memorytype",
      "form",
      "chipset"
    ]
  ],
  "ram": [
    "Memória RAM",
    "\\b(memoria ram|memoria ddr|ram|ddr[345])\\b",
    [
      "memory",
      "memorytype",
      "frequency",
      "rgb"
    ]
  ],
  "storage": [
    "Armazenamento",
    "\\b(ssd[s]?|nvme|hd[s]?|disco rigido)\\b",
    [
      "capacity",
      "interface",
      "form"
    ]
  ],
  "psu": [
    "Fonte",
    "\\b(fonte[s]?|power supply|psu)\\b",
    [
      "power",
      "efficiency",
      "form"
    ]
  ],
  "case": [
    "Gabinete",
    "\\b(gabinete[s]?|case gamer)\\b",
    [
      "form",
      "color",
      "rgb"
    ]
  ],
  "cooler": [
    "Refrigeração",
    "\\b(water cooler|air cooler|cooler[s]?|ventoinha[s]?)\\b",
    [
      "size",
      "socket",
      "rgb"
    ]
  ],
  "mousepad": [
    "Mousepad",
    "\\b(mousepad[s]?|mouse pad[s]?)\\b",
    [
      "size",
      "rgb",
      "color"
    ]
  ],
  "notebook": [
    "Notebook",
    "\\b(notebook[s]?|laptop[s]?)\\b",
    [
      "chipset",
      "memory",
      "capacity",
      "size",
      "resolution"
    ]
  ],
  "other": [
    "Outros",
    "",
    [
      "color"
    ]
  ]
};
const labels={
  "connection": "Conexão",
  "dpi": "DPI",
  "sensor": "Sensor",
  "dock": "Base de carregamento",
  "rgb": "Iluminação",
  "color": "Cor",
  "technology": "Tecnologia",
  "layout": "Formato",
  "switch": "Switch",
  "standard": "Padrão",
  "microphone": "Microfone",
  "size": "Tamanho",
  "resolution": "Resolução",
  "refresh": "Taxa de atualização",
  "panel": "Painel",
  "chipset": "Chipset / linha",
  "memory": "Memória",
  "memorytype": "Tipo de memória",
  "socket": "Socket",
  "cores": "Núcleos",
  "form": "Formato",
  "frequency": "Frequência",
  "capacity": "Capacidade",
  "interface": "Interface",
  "power": "Potência",
  "efficiency": "Certificação"
};
const presets={
  "connection": [
    "Com fio",
    "Sem fio",
    "Bluetooth",
    "2,4 GHz"
  ],
  "dock": [
    "Com base",
    "Sem base"
  ],
  "layout": [
    "60%",
    "65%",
    "75%",
    "80%",
    "TKL",
    "96%",
    "100%"
  ],
  "technology": [
    "Mecânico",
    "Membrana",
    "Magnético"
  ],
  "switch": [
    "Red",
    "Blue",
    "Brown",
    "Black",
    "Silver"
  ],
  "standard": [
    "ABNT2",
    "ANSI"
  ],
  "resolution": [
    "Full HD",
    "QHD",
    "4K"
  ],
  "panel": [
    "IPS",
    "VA",
    "TN",
    "OLED"
  ],
  "memorytype": [
    "DDR3",
    "DDR4",
    "DDR5",
    "GDDR6",
    "GDDR6X",
    "GDDR7"
  ],
  "interface": [
    "NVMe",
    "SATA"
  ],
  "form": [
    "ATX",
    "Micro-ATX",
    "Mini-ITX"
  ],
  "color": [
    "Preto",
    "Branco",
    "Cinza"
  ],
  "rgb": [
    "RGB",
    "ARGB",
    "Rainbow"
  ],
  "dpi": [
    "8000 DPI",
    "12000 DPI",
    "16000 DPI",
    "22000 DPI",
    "26000 DPI"
  ],
  "refresh": [
    "60 Hz",
    "75 Hz",
    "120 Hz",
    "144 Hz",
    "165 Hz",
    "180 Hz",
    "240 Hz"
  ],
  "memory": [
    "8 GB",
    "16 GB",
    "32 GB",
    "64 GB"
  ],
  "capacity": [
    "256 GB",
    "512 GB",
    "1 TB",
    "2 TB"
  ],
  "power": [
    "450 W",
    "550 W",
    "650 W",
    "750 W",
    "850 W"
  ],
  "socket": [
    "AM4",
    "AM5",
    "LGA1700",
    "LGA1851"
  ]
};
const knownBrands=[
  "Attack Shark",
  "Cooler Master",
  "HyperX",
  "Logitech",
  "Redragon",
  "Razer",
  "Corsair",
  "Havit",
  "Fortrek",
  "Ajazz",
  "Aula",
  "Dareu",
  "Free Wolf",
  "Fire Phoenix",
  "Keychron",
  "Akko",
  "SteelSeries",
  "Pichau",
  "Mancer",
  "Rise Mode",
  "ASUS",
  "Gigabyte",
  "MSI",
  "ASRock",
  "EVGA",
  "Galax",
  "Zotac",
  "Palit",
  "PNY",
  "Sapphire",
  "PowerColor",
  "XFX",
  "NVIDIA",
  "AMD",
  "Intel",
  "Kingston",
  "Crucial",
  "ADATA",
  "XPG",
  "TeamGroup",
  "G.Skill",
  "Samsung",
  "Western Digital",
  "Seagate",
  "Lexar",
  "SanDisk",
  "LG",
  "AOC",
  "Dell",
  "Acer",
  "BenQ",
  "Philips",
  "Lenovo",
  "HP",
  "Thermaltake",
  "DeepCool",
  "Lian Li",
  "NZXT",
  "Fantech",
  "C3Tech",
  "Multilaser",
  "T-Dagger"
];
function normal(v){return String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();}
function categoryOf(v){const t=normal(v);for(const k of ["mousepad","notebook","motherboard","keyboard","mouse","headset","monitor","gpu","cpu","psu","case","cooler","storage","ram"]){if(new RegExp(taxonomy[k][1]).test(t))return k;}return "other";}
function brandOf(v){const t=" "+normal(v).replace(/[^a-z0-9]+/g," ")+" ";return knownBrands.find(b=>t.includes(" "+normal(b).replace(/[^a-z0-9]+/g," ")+" "))||"";}
function inferSpecs(title,kind){
 const t=normal(title),out={},set=(k,v)=>{if(v&&taxonomy[kind][2].includes(k))out[k]=v;},m=r=>t.match(r)?.[1];
 const tri=/\b(tri[- ]?mode|3 modos|3[- ]?mode)\b/.test(t),bt=/\bbluetooth\b/.test(t),radio=/\b(2[.,]4\s*ghz|lightspeed|hyperspeed)\b/.test(t),wired=/\b(com fio|wired)\b/.test(t),wireless=/\b(sem fio|wireless)\b/.test(t);
 const conn=[];if(tri||bt)conn.push("Bluetooth");if(tri||radio)conn.push("2,4 GHz");if(tri||wired)conn.push("Com fio");if(tri||bt||radio||wireless)conn.push("Sem fio");if(conn.length)set("connection",conn.join(" / "));
 const dpi=m(/\b([\d.]+)\s*dpi\b/);if(dpi)set("dpi",dpi.replace(/\./g,"")+" DPI");
 const sensor=m(/\b((?:paw|pmw|pixart|hero|focus pro)\s*\d+[a-z]*)\b/);if(sensor)set("sensor",sensor.toUpperCase());
 if(/\b(base de carregamento|dock de carregamento|charging dock)\b/.test(t))set("dock","Com base");else if(/\bsem base\b/.test(t))set("dock","Sem base");
 if(/\b(argb|rgb|chroma|rainbow)\b/.test(t))set("rgb",/\bargb\b/.test(t)?"ARGB":/\brainbow\b/.test(t)?"Rainbow":"RGB");
 const colors={preto:"Preto",preta:"Preto",black:"Preto",branco:"Branco",branca:"Branco",white:"Branco",rosa:"Rosa",pink:"Rosa",azul:"Azul",blue:"Azul",cinza:"Cinza",gray:"Cinza",grey:"Cinza",vermelho:"Vermelho",vermelha:"Vermelho",red:"Vermelho"};
 const clean=t.replace(/\bswitch\s+(?:outemu\s+|gateron\s+|cherry\s+mx\s+|kailh\s+)?(?:red|blue|brown|black|silver|vermelho|azul|marrom|preto)\b/g,"");
 const color=clean.match(/\b(preto|preta|black|branco|branca|white|rosa|pink|azul|blue|cinza|gray|grey|vermelho|vermelha|red)\b/)?.[1];if(color)set("color",colors[color]);
 if(/\b(hall effect|magnetico)\b/.test(t))set("technology","Magnético");else if(/\bmecanico\b/.test(t))set("technology","Mecânico");else if(/\bmembrana\b/.test(t))set("technology","Membrana");
 const layout=m(/\b(60|65|75|80|96|100)\s*%/);if(layout)set("layout",layout+"%");else if(/\b(tkl|tenkeyless)\b/.test(t))set("layout","TKL");else if(/\b(full[- ]?size|104 teclas|105 teclas|107 teclas)\b/.test(t))set("layout","100%");
 const sw=m(/\bswitch\s+(?:outemu\s+|gateron\s+|cherry\s+mx\s+|kailh\s+)?(red|blue|brown|black|silver|vermelho|azul|marrom|preto)\b/);if(sw)set("switch",({red:"Red",vermelho:"Red",blue:"Blue",azul:"Blue",brown:"Brown",marrom:"Brown",black:"Black",preto:"Black",silver:"Silver"})[sw]);
 if(/\babnt2\b/.test(t))set("standard","ABNT2");else if(/\bansi\b/.test(t))set("standard","ANSI");
 if(/\b(com microfone|microfone integrado)\b/.test(t))set("microphone","Com microfone");
 const inch=m(/\b(\d+(?:[.,]\d+)?)\s*(?:polegadas|pol\b|["”])/);if(inch)set("size",inch.replace(".",",")+'"');
 const mm=m(/\b(\d{2,4})\s*mm\b/);if(mm&&kind==="cooler")set("size",mm+" mm");
 const hz=m(/\b(\d{2,3})\s*hz\b/);if(hz)set("refresh",hz+" Hz");const panel=m(/\b(ips|oled|qled|va|tn)\b/);if(panel)set("panel",panel.toUpperCase());
 if(/\b(4k|uhd|3840\s*x\s*2160)\b/.test(t))set("resolution","4K");else if(/\b(qhd|1440p|2560\s*x\s*1440)\b/.test(t))set("resolution","QHD");else if(/\b(full hd|fhd|1080p|1920\s*x\s*1080)\b/.test(t))set("resolution","Full HD");
 const gpu=m(/\b((?:rtx|gtx|rx)\s*\d{3,4}(?:\s*(?:ti|super|xtx|xt))?)\b/);if(gpu&&kind==="gpu")set("chipset",gpu.toUpperCase());
 const cpu=m(/\b(ryzen\s*[3579]|core\s*i[3579]|core ultra\s*[579])\b/);if(cpu)set("chipset",cpu.toUpperCase());const mb=m(/\b([abhxz][456789]\d{2})\b/);if(mb&&kind==="motherboard")set("chipset",mb.toUpperCase());
 const socket=m(/\b(am[345]\+?|lga\s*\d{4}|tr4|strx4)\b/);if(socket)set("socket",socket.toUpperCase().replace(/\s/g,""));
 const gb=m(/\b(\d{1,3})\s*gb\b/);if(gb&&["gpu","ram","notebook"].includes(kind))set("memory",gb+" GB");
 const cap=m(/\b(\d+(?:[.,]\d+)?\s*(?:tb|gb))\b(?=\s*(?:ssd|hd|nvme|sata))/)||(kind==="storage"?m(/\b(\d+(?:[.,]\d+)?\s*(?:tb|gb))\b/):null);if(cap)set("capacity",cap.toUpperCase().replace(/(\d)(GB|TB)/,"$1 $2"));
 const mt=m(/\b(gddr[567]x?|ddr[345])\b/);if(mt)set("memorytype",mt.toUpperCase());
 const mhz=m(/\b(\d{3,5})\s*(?:mhz|mt\/s)\b/);if(mhz)set("frequency",mhz+" MHz");const cores=m(/\b(\d+)\s*(?:nucleos|cores)\b/);if(cores)set("cores",cores+" núcleos");
 if(/\bnvme\b/.test(t))set("interface","NVMe");else if(/\bsata\b/.test(t))set("interface","SATA");
 if(/\bm[.]?2\b/.test(t)&&kind==="storage")set("form","M.2");else if(/\b(micro[- ]?atx|matx|m-atx)\b/.test(t))set("form","Micro-ATX");else if(/\bmini[- ]?itx\b/.test(t))set("form","Mini-ITX");else if(/\beatx\b/.test(t))set("form","E-ATX");else if(/\batx\b/.test(t))set("form","ATX");else if(/\bsfx\b/.test(t))set("form","SFX");
 const w=m(/\b(\d{3,4})\s*w\b/);if(w)set("power",w+" W");const eff=m(/\b80\s*(?:\+|plus)?\s*(bronze|silver|gold|platinum|titanium|white)\b/);if(eff)set("efficiency","80 Plus "+eff[0].toUpperCase()+eff.slice(1));
 return out;
}
function itemCategory(item){const c=normal(item.category);return Object.keys(taxonomy).find(k=>normal(taxonomy[k][0])===c)||categoryOf([item.title,item.name,item.category].filter(Boolean).join(" "));}
function itemSpecs(item,kind){const out=inferSpecs(item.title||item.name||"",kind),saved=item.specifications||{};for(const key of taxonomy[kind][2])if(saved[key])out[key]=String(saved[key]);if(!out.connection&&["mouse","keyboard","headset"].includes(kind)&&saved.wireless!=null){if(normal(saved.wireless)==="true")out.connection="Sem fio";else if(normal(saved.wireless)==="false")out.connection="Com fio";}return out;}
function storeName(s){const n=normal(s).replace(/[^a-z0-9]/g,"");for(const [k,v] of [["kabum","KaBuM!"],["pichau","Pichau"],["terabyte","TerabyteShop"],["mercadolivre","Mercado Livre"],["amazon","Amazon"]])if(n.includes(k))return v;return String(s||"").trim();}
function facetValues(v){return String(v||"").split(" / ").filter(Boolean);}
function autofill(p,c){
 const title=String(p.title||c.title||"").trim(),kind=categoryOf(title),specs=inferSpecs(title,kind),brand=String(p.brand||brandOf(title)||"Não informada").trim().slice(0,100);
 let model=title.replace(/^(?:mouse|teclado|headset|monitor|processador|placa de v[ií]deo|placa[- ]m[aã]e|mem[oó]ria ram|ssd|fonte|gabinete)(?:\s+gamer)?\s+/i,"").trim();
 if(brand!=="Não informada"&&normal(model).startsWith(normal(brand)+" "))model=model.slice(brand.length).trim();
 const variant=[specs.color,specs.layout,specs.switch].filter(Boolean).join(" / ")||"Não informada";
 return {name:title.slice(0,200),brand,model:(model||title).slice(0,120),category:taxonomy[kind][0],variant:(variant+" · "+p.source+":"+p.remoteId).slice(0,120),specs,kind};
}
