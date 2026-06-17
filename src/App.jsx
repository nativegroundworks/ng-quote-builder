import React,{useState} from"react";
import {C,SCOPE_TYPES,CREW_OPTIONS,PAVER_TIERS,BORDER_TYPE,POLY_SAND_OPTIONS,CUT_MULTS,EDGING_TYPES,PLANT_TYPES,STONE_TYPES,LIGHT_FIXTURES,WIRE_ALLOTMENTS,PRESET_ITEMS,DISCHARGE_OPTIONS,TREAD_TYPES,STEP_TYPES,QUOTE_SHEET_URL,HOURS_PER_DAY,SOD_PALLET_500_COST,SOD_PALLET_600_COST,PLANT_MARKUP_PCT,COMPOST_PRICE_CY,COMPOST_SCOOPS_PER_CY,FERT_HANDFULS_PER_BAG,MULCH_PRICE_CY,MULCH_INSTALL_MAN_HR_CY,MULCH_CLEANUP_MAN_HR_CY,SNAPSHOT_SQFT_PER_CAN,SNAPSHOT_COST_PER_CAN,SNAPSHOT_MAN_HR_PER_CAN,GROOVE_CUT_LF_PER_HR,LIGHT_MAN_HR_RATE,LIGHT_CREW_SIZE,IRR_HRS_PER_ZONE_MACHINE,IRR_HRS_PER_ZONE_HAND,STEP_STONE_PLACE_MIN,BOULDER_PRICE_EACH} from"./constants.js";
import {fmt,fmtD,applyMarkup,calcPaver,calcWall,calcSteps,calcDrainage,calcSod,calcExcavGrade,calcStones} from"./calc.js";
const DM=15;
const Label=({children,color})=><div style={{color:color||C.muted,fontSize:10,textTransform:"uppercase",letterSpacing:"0.1em",fontWeight:600,marginBottom:4}}>{children}</div>;
const Row2=({children,gap=8})=><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap}}>{children}</div>;
const Row3=({children})=><div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>{children}</div>;
function Inp({label,value,onChange,type="text",suffix,mono,small,placeholder}){return<div>{label&&<Label>{label}</Label>}<div style={{position:"relative"}}><input type={type} value={value??""} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{width:"100%",padding:suffix?(small?"5px 28px 5px 8px":"8px 36px 8px 10px"):(small?"5px 8px":"8px 10px"),borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:small?11:13,fontFamily:mono?C.mono:"inherit",boxSizing:"border-box",outline:"none"}}/>{suffix&&<span style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",color:C.muted,fontSize:10,pointerEvents:"none"}}>{suffix}</span>}</div></div>;}
function Seg({options,value,onChange,small,wrap}){return<div style={{display:"flex",gap:4,flexWrap:wrap?"wrap":"nowrap"}}>{options.map(opt=>{const id=opt.id??opt.size;const active=value===id||value===opt.size;return<button key={id} onClick={()=>onChange(id)} style={{padding:small?"3px 7px":"6px 10px",borderRadius:6,border:"1px solid "+(active?C.accent:C.border),background:active?C.accent+"22":"transparent",color:active?C.accent:C.muted,fontSize:small?10:12,fontWeight:active?700:400,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0}}><div>{opt.label}</div>{opt.sub&&!small&&<div style={{fontSize:9,opacity:0.7}}>{opt.sub}</div>}</button>;})}  </div>;}
function Toggle({label,checked,onChange}){return<button onClick={()=>onChange(!checked)} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",borderRadius:6,border:"1px solid "+(checked?C.accent:C.border),background:checked?C.accent+"18":"transparent",cursor:"pointer",width:"100%",textAlign:"left"}}><span style={{width:14,height:14,borderRadius:3,border:"2px solid "+(checked?C.accent:C.border),background:checked?C.accent:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{checked&&<span style={{color:C.bg,fontSize:9,fontWeight:900}}>v</span>}</span><span style={{color:checked?C.text:C.muted,fontSize:12}}>{label}</span></button>;}
function Sec({title,icon,children,defaultOpen=true,accent}){const[open,setOpen]=useState(defaultOpen);return<div style={{borderBottom:"1px solid "+C.faint}}><button onClick={()=>setOpen(o=>!o)} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 14px",background:accent?C.accent+"11":C.card,border:"none",cursor:"pointer",textAlign:"left"}}><span style={{color:accent?C.accent:C.text,fontWeight:700,fontSize:12}}>{icon&&<span style={{marginRight:6}}>{icon}</span>}{title}</span><span style={{color:C.muted,fontSize:10}}>{open?"^":"v"}</span></button>{open&&<div style={{padding:"10px 14px",display:"flex",flexDirection:"column",gap:10,background:C.surface}}>{children}</div>}</div>;}
function SL({label,value,color,bold}){return<div style={{display:"flex",justifyContent:"space-between",padding:"2px 0"}}><span style={{color:C.muted,fontSize:11}}>{label}</span><span style={{color:color||C.text,fontSize:12,fontFamily:C.mono,fontWeight:bold?700:400}}>{value}</span></div>;}
function PhaseRow({label,est,act,onOverride,color}){const[ed,setEd]=useState(false);const[v,setV]=useState("");const ov=act!==est;return<div style={{display:"flex",alignItems:"center",gap:6,padding:"4px 0",borderBottom:"0.5px solid "+C.faint}}><div style={{flex:1,fontSize:11,color:color||C.muted}}>{label}</div><div style={{fontSize:10,color:C.muted,minWidth:40,textAlign:"right"}}>{fmtD(est,1)}h</div>{ed?<input type="number" step="0.5" value={v} autoFocus onChange={e=>setV(e.target.value)} onBlur={()=>{onOverride(v===""?null:parseFloat(v));setEd(false);}} style={{width:52,padding:"2px 6px",borderRadius:4,border:"1px solid "+C.accent,background:C.surface,color:C.accent,fontSize:11,textAlign:"center"}}/>:<button onClick={()=>{setV(ov?String(act):"");setEd(true);}} style={{width:52,padding:"2px 6px",borderRadius:4,border:"1px solid "+(ov?C.accent:C.border),background:ov?C.accent+"22":"transparent",color:ov?C.accent:C.muted,fontSize:11,cursor:"pointer"}}>{ov?fmtD(act,1)+"h":"edit"}</button>}<span style={{fontSize:10,color:C.muted}}>h</span></div>;}
function MU({markupPct,rawCost,onChange}){const mu=parseFloat(markupPct)||DM;return<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}><Label>Markup</Label><div style={{display:"flex",gap:4}}>{[10,15,20,25].map(p=><button key={p} onClick={()=>onChange(p)} style={{padding:"2px 7px",borderRadius:5,border:"1px solid "+(mu===p?C.accent:C.border),background:mu===p?C.accent+"22":"transparent",color:mu===p?C.accent:C.muted,fontSize:10,cursor:"pointer"}}>{p}%</button>)}<input type="number" value={markupPct} onChange={e=>onChange(e.target.value)} style={{width:40,padding:"2px 4px",borderRadius:5,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:10,textAlign:"center"}}/></div></div><div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:C.muted,fontSize:11}}>Client price</span><span style={{color:C.accent,fontSize:16,fontFamily:C.mono,fontWeight:900}}>{fmt(Math.round(applyMarkup(rawCost||0,mu)))}</span></div></div>;}
function Rentals({rentals,onChange}){const add=()=>onChange([...(rentals||[]),{id:Date.now(),desc:"",cost:""}]);const upd=(id,k,v)=>onChange((rentals||[]).map(r=>r.id===id?{...r,[k]:v}:r));const del=(id)=>onChange((rentals||[]).filter(r=>r.id!==id));return<div><div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><Label>Rentals</Label><button onClick={add} style={{fontSize:10,color:C.accent,background:"none",border:"none",cursor:"pointer"}}>+ Add</button></div>{(rentals||[]).map(r=><div key={r.id} style={{display:"flex",gap:6,marginBottom:4}}><div style={{flex:2}}><Inp value={r.desc} onChange={v=>upd(r.id,"desc",v)} placeholder="e.g. Plate compactor" small/></div><div style={{flex:1}}><Inp value={r.cost} onChange={v=>upd(r.id,"cost",v)} type="number" suffix="$" mono small/></div><button onClick={()=>del(r.id)} style={{color:C.danger,background:"none",border:"none",cursor:"pointer"}}>x</button></div>)}</div>;}
function AddBtn({onClick,label,disabled}){return<button onClick={onClick} disabled={!!disabled} style={{width:"100%",padding:12,borderRadius:8,border:"none",background:disabled?C.border:C.accent,color:disabled?C.muted:C.bg,fontWeight:900,fontSize:14,cursor:disabled?"not-allowed":"pointer",marginTop:4}}>{label}</button>;}
function ET({d,set,sc=false}){return<div style={{display:"flex",flexDirection:"column",gap:4}}><Toggle label="Mini Excavator ($350/day)" checked={!!d.hasExcavator} onChange={v=>set("hasExcavator",v)}/><Toggle label="Mini Skid Steer ($300/day)" checked={!!d.hasMiniSkid} onChange={v=>set("hasMiniSkid",v)}/>{sc&&<Toggle label="Sod Cutter ($100/day)" checked={!!d.hasSodCutter} onChange={v=>set("hasSodCutter",v)}/>}</div>;}
function DB({cyOut,tonsIn,tc,dc,onTC,onDC}){const t=cyOut>0?Math.ceil(cyOut/4):0;const l=tonsIn>0?Math.ceil(tonsIn/5):0;return<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><Label>Delivery and Disposal (combined line item)</Label>{cyOut>0&&<SL label={"Soil out: "+fmtD(cyOut,1)+" CY = "+t+" truck"+(t!==1?"s":"")} value={fmt(t*(parseFloat(tc)||200))}/>}{tonsIn>0&&<SL label={"Material in: "+fmtD(tonsIn,1)+" tons = "+l+" load"+(l!==1?"s":"")} value={fmt(l*(parseFloat(dc)||100))}/>}<Row2><Inp label="$/truck" value={tc} onChange={onTC} type="number" suffix="$" mono small/><Inp label="$/load" value={dc} onChange={onDC} type="number" suffix="$" mono small/></Row2></div>;}
const J=(...a)=>a.join("\n");
function PaverBuilder({onAdd}){
  const[d,setD]=useState({useTotalSqft:false,totalSqft:"",fieldSqft:"",borderSqft:"",borderPct:"10",digDepthIn:"9",gravDepthIn:"6",hasExcavator:true,hasMiniSkid:true,edgeLf:"",cutComplexity:"simple",paverTier:"standard",borderType:"single",polySandOption:"standard",crewSize:3,markupPct:DM,blockSpec:"",borderSpec:"",hrExcav:null,hrGrav:null,hrLay:null,hrCut:null,hrEdge:null,hrPoly:null,tc:200,dc:100,rentals:[],loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const hasSF=(d.useTotalSqft&&d.totalSqft)||(d.fieldSqft||d.borderSqft);
  const calc=hasSF?calcPaver(d):null;
  const addItems=()=>{
    if(!calc)return;
    const ep=Math.round(applyMarkup((calc.laborCost*(calc.actHrExcav+calc.actHrGrav)/calc.totCrewHrs)+calc.gravCost+calc.chipCost+calc.fabricCost,d.markupPct));
    const ip=Math.round(applyMarkup((calc.laborCost*(calc.actHrLay+calc.actHrCut+calc.actHrEdge+calc.actHrPoly)/calc.totCrewHrs)+calc.paverCost+calc.polyCost+calc.edgeCost,d.markupPct));
    const dt=Math.ceil(calc.dirtOut.loose/4);const gl=Math.ceil(calc.gravTons/5);
    const dp=Math.round(applyMarkup(dt*(parseFloat(d.tc)||200)+gl*(parseFloat(d.dc)||100),d.markupPct));
    const ed=J("Excavation and Base Preparation"+(d.loc?" — "+d.loc:""),"","Includes:","- Excavation: "+fmtD(calc.netDigCY,1)+" CY ("+calc.digDepth+'"' +" depth)","- Base gravel: "+fmtD(calc.gravTons,1)+" tons at "+d.gravDepthIn+'"' ,"- Chip stone bedding layer","- Geotextile fabric","- Cleanup");
    const id2=J("Paver Installation"+(d.loc?" — "+d.loc:""),"","Includes:","- "+(d.blockSpec||"Paver field")+" ("+calc.fieldSF+" SF)",...(calc.borderSF>0?["- "+(d.borderSpec||"Border pavers")+" ("+calc.borderSF+" SF)"]:[""]),"- Polymeric sand: "+calc.polyBags+" bags","- Edge restraint: "+calc.edgeLfNum+" LF","- Final compaction and detailing");
    const dd=J("Delivery and Disposal","","- Soil removal: "+fmtD(calc.dirtOut.loose,1)+" CY loose ("+dt+" trucks)","- Gravel delivery: "+fmtD(calc.gravTons,1)+" tons ("+gl+" loads)");
    const items=[{name:"Excavation and Base Prep"+(d.loc?" — "+d.loc:""),price:ep,description:ed,materials:[]},{name:"Paver Installation"+(d.loc?" — "+d.loc:""),price:ip,description:id2,materials:[]},{name:"Delivery and Disposal",price:dp,description:dd,materials:[],isDelivery:true}];
    if(d.hasExcavator){const n=d.excavDays?parseInt(d.excavDays):(Math.ceil(calc.actHrExcav/HOURS_PER_DAY)||1);items.push({name:"Equipment — Mini Excavator",price:Math.round(applyMarkup(n*350,d.markupPct)),description:"Mini excavator — "+n+" day"+(n!==1?"s":""),materials:[]});}
    if(d.hasMiniSkid){const n=d.skidDays?parseInt(d.skidDays):(Math.ceil(calc.jobDays)||1);items.push({name:"Equipment — Mini Skid Steer",price:Math.round(applyMarkup(n*300,d.markupPct)),description:"Mini skid steer — "+n+" day"+(n!==1?"s":""),materials:[]});}
    onAdd(items);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Area and Depths" icon="🧱">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. Rear patio"/>
      <Toggle label="Enter total SF (auto-split border %)" checked={!!d.useTotalSqft} onChange={v=>set("useTotalSqft",v)}/>
      {d.useTotalSqft?<Row2><Inp label="Total SF" value={d.totalSqft} onChange={v=>set("totalSqft",v)} type="number" suffix="SF" mono/><Inp label="Border %" value={d.borderPct} onChange={v=>set("borderPct",v)} type="number" suffix="%" mono/></Row2>:<Row2><Inp label="Field SF" value={d.fieldSqft} onChange={v=>set("fieldSqft",v)} type="number" suffix="SF" mono/><Inp label="Border SF" value={d.borderSqft} onChange={v=>set("borderSqft",v)} type="number" suffix="SF" mono/></Row2>}
      <Row2><Inp label="Dig Depth" value={d.digDepthIn} onChange={v=>set("digDepthIn",v)} type="number" suffix="in" mono/><Inp label="Gravel Depth" value={d.gravDepthIn} onChange={v=>set("gravDepthIn",v)} type="number" suffix="in" mono/></Row2>
      <Inp label="Edge Restraint LF" value={d.edgeLf} onChange={v=>set("edgeLf",v)} type="number" suffix="LF" mono placeholder={calc?String(calc.edgeLfNum):"auto"}/>
    </Sec>
    <Sec title="Equipment" icon="🟡"><ET d={d} set={set}/></Sec>
    <Sec title="Materials" icon="📦">
      <div><Label>Paver Tier</Label><Seg options={PAVER_TIERS} value={d.paverTier} onChange={v=>set("paverTier",v)} wrap/></div>
      <div><Label>Border</Label><Seg options={BORDER_TYPE} value={d.borderType} onChange={v=>set("borderType",v)} wrap/></div>
      <div><Label>Cut Complexity</Label><Seg options={CUT_MULTS} value={d.cutComplexity} onChange={v=>set("cutComplexity",v)} wrap/></div>
      <div><Label>Poly Sand</Label><Seg options={POLY_SAND_OPTIONS} value={d.polySandOption} onChange={v=>set("polySandOption",v)} wrap/></div>
      <Inp label="Block Spec" value={d.blockSpec} onChange={v=>set("blockSpec",v)} placeholder="e.g. Nicolock Westport Charcoal"/>
      {d.borderType!=="none"&&<Inp label="Border Spec" value={d.borderSpec} onChange={v=>set("borderSpec",v)} placeholder="e.g. Soldier course Chesapeake"/>}
    </Sec>
    {calc&&<Sec title="Labor — Phase Breakdown" icon="⏱️">
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
        <div style={{color:C.warn,fontSize:9,textTransform:"uppercase",fontWeight:600,marginBottom:4}}>Base Prep</div>
        <PhaseRow label={"Excavation · "+fmtD(calc.netDigCY,1)+" CY · "+calc.dirtOut.trucks+" trucks out"} est={calc.estHrExcav} act={calc.actHrExcav} onOverride={v=>set("hrExcav",v)} color={C.warn}/>
        <PhaseRow label={"Base gravel · "+fmtD(calc.gravTons,1)+" tons · "+calc.stoneIn.loads+" loads in"} est={calc.estHrGrav} act={calc.actHrGrav} onOverride={v=>set("hrGrav",v)} color={C.warn}/>
        <div style={{color:C.accent,fontSize:9,textTransform:"uppercase",fontWeight:600,margin:"8px 0 4px"}}>Lay Phase</div>
        <PhaseRow label="Paver laying" est={calc.estHrLay} act={calc.actHrLay} onOverride={v=>set("hrLay",v)}/>
        <PhaseRow label={"Cutting · "+((CUT_MULTS.find(c=>c.id===d.cutComplexity)||{}).label||"")} est={calc.estHrCut} act={calc.actHrCut} onOverride={v=>set("hrCut",v)}/>
        <PhaseRow label={"Edge restraint · "+calc.edgeLfNum+" LF · "+calc.edgeBags+" bags"} est={calc.estHrEdge} act={calc.actHrEdge} onOverride={v=>set("hrEdge",v)}/>
        <PhaseRow label={"Poly sand · "+calc.polyBags+" bags"} est={calc.estHrPoly} act={calc.actHrPoly} onOverride={v=>set("hrPoly",v)}/>
        <div style={{display:"flex",justifyContent:"space-between",paddingTop:6,marginTop:4,borderTop:"1px solid "+C.border}}><span style={{fontWeight:700,fontSize:12,color:C.text}}>Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900}}>{fmtD(calc.totCrewHrs,1)}h = {calc.jobDays}d</span></div>
      </div>
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
        <SL label="Pavers" value={fmt(calc.paverCost)}/><SL label="Gravel base" value={fmt(calc.gravCost)}/><SL label="Chip stone" value={fmt(calc.chipCost)}/><SL label="Fabric" value={fmt(calc.fabricCost)}/><SL label="Poly sand" value={fmt(calc.polyCost)}/><SL label="Edge restraint" value={fmt(calc.edgeCost)}/><SL label="Labor" value={fmt(calc.laborCost)} color={C.warn}/><SL label="Raw total" value={fmt(calc.rawCost)} bold/>
      </div>
      <DB cyOut={calc.dirtOut.loose} tonsIn={calc.gravTons} tc={d.tc} dc={d.dc} onTC={v=>set("tc",v)} onDC={v=>set("dc",v)}/>
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
      <Rentals rentals={d.rentals} onChange={v=>set("rentals",v)}/>
    </Sec>}
    {calc&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={calc.rawCost} onChange={v=>set("markupPct",v)}/>{d.hasExcavator&&<Inp label="Excavator days (auto-calculated)" value={d.excavDays||""} onChange={v=>set("excavDays",v)} type="number" suffix="days" mono placeholder={String(Math.ceil(calc.actHrExcav/HOURS_PER_DAY)||1)}/>}{d.hasMiniSkid&&<Inp label="Skid steer days (auto-calculated)" value={d.skidDays||""} onChange={v=>set("skidDays",v)} type="number" suffix="days" mono placeholder={String(Math.ceil(calc.jobDays)||1)}/>}<AddBtn onClick={addItems} label="+ Add to Quote (excav + install + delivery)"/></Sec>}
  </div>;
}
function WallBuilder({onAdd}){
  const[d,setD]=useState({straightLf:"",curvedLf:"",numCourses:3,blockHeightIn:6,buriedCourses:1,baseDepthIn:8,wallType:"retaining",capType:"fullnose",includeCap:true,includeGeogrid:false,hasExcavator:true,hasMiniSkid:true,crewSize:3,markupPct:DM,blockSpec:"",hrFirst:null,hrStack:null,hrCap:null,hrTrench:null,hrGrav:null,tc:200,dc:100,rentals:[],loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const calc=(d.straightLf||d.curvedLf)?calcWall(d):null;
  const addItems=()=>{
    if(!calc)return;
    const dt=Math.ceil(calc.dirtOut.loose/4);const gl=Math.ceil(calc.gravTons/5);
    const dp=Math.round(applyMarkup(dt*(parseFloat(d.tc)||200)+gl*(parseFloat(d.dc)||100),d.markupPct));
    const wd=J((d.wallType==="retaining"?"Retaining":"Sitting")+" wall — "+calc.totalLF+" LF"+(calc.curvedLF>0?" ("+calc.straightLF+" straight + "+calc.curvedLF+" curved)":""),"",calc.courses+" courses at "+d.blockHeightIn+"\" block, "+d.buriedCourses+" buried","","Includes:","- Trench excavation: "+fmtD(calc.netDigCY,1)+" CY","- Compacted gravel base: "+fmtD(calc.gravTons,1)+" tons","- "+calc.wallFaceSF.toFixed(0)+" SF block installation",...(d.includeCap?["- Cap installation"]:[""]),"- Geotextile fabric","- Cleanup");
    const dd=J("Delivery and Disposal","","- Soil removal: "+fmtD(calc.dirtOut.loose,1)+" CY ("+dt+" trucks)","- Gravel delivery: "+fmtD(calc.gravTons,1)+" tons ("+gl+" loads)");
    const items=[{name:"Wall Installation"+(d.loc?" — "+d.loc:""),price:calc.clientPrice,description:wd,materials:[]},{name:"Delivery and Disposal",price:dp,description:dd,materials:[],isDelivery:true}];
    if(d.hasExcavator)items.push({name:"Equipment — Mini Excavator",price:Math.round(applyMarkup((d.excavDays?parseInt(d.excavDays):Math.ceil(calc.jobDays))*350,d.markupPct)),description:"Mini excavator — "+(d.excavDays||Math.ceil(calc.jobDays))+" days",materials:[]});
    if(d.hasMiniSkid)items.push({name:"Equipment — Mini Skid Steer",price:Math.round(applyMarkup((d.skidDays?parseInt(d.skidDays):Math.ceil(calc.jobDays))*300,d.markupPct)),description:"Mini skid steer — "+(d.skidDays||Math.ceil(calc.jobDays))+" days",materials:[]});
    onAdd(items);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Wall Details" icon="🪨">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. Rear garden wall"/>
      <Row2><Inp label="Straight LF" value={d.straightLf} onChange={v=>set("straightLf",v)} type="number" suffix="LF" mono/><Inp label="Curved LF" value={d.curvedLf} onChange={v=>set("curvedLf",v)} type="number" suffix="LF" mono/></Row2>
      <Row3><Inp label="Courses" value={d.numCourses} onChange={v=>set("numCourses",v)} type="number" mono/><Inp label="Block Ht (in)" value={d.blockHeightIn} onChange={v=>set("blockHeightIn",v)} type="number" mono/><Inp label="Buried" value={d.buriedCourses} onChange={v=>set("buriedCourses",v)} type="number" mono/></Row3>
      <Inp label="Base Depth (in)" value={d.baseDepthIn} onChange={v=>set("baseDepthIn",v)} type="number" suffix="in" mono/>
      {calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Trench: {fmtD(calc.digDepthIn,0)}in deep x 2.5ft | {fmtD(calc.netDigCY,1)} CY out | {fmtD(calc.gravTons,1)} tons in</div>}
      <div><Label>Wall Type</Label><Seg options={[{id:"retaining",label:"Retaining",sub:"One side visible"},{id:"sitting",label:"Sitting Wall",sub:"Both sides visible"},{id:"raised",label:"Raised Patio"}]} value={d.wallType} onChange={v=>set("wallType",v)} wrap/></div>
      <div><Label>Cap Type</Label><Seg options={[{id:"fullnose",label:'Fullnose 6"',sub:"0.5 min/LF str"},{id:"standard",label:'Standard 15"',sub:"0.67 min/LF str"}]} value={d.capType} onChange={v=>set("capType",v)} wrap/></div>
      <Toggle label="Include caps" checked={!!d.includeCap} onChange={v=>set("includeCap",v)}/>
      <Toggle label="Include geogrid" checked={!!d.includeGeogrid} onChange={v=>set("includeGeogrid",v)}/>
      <Inp label="Block Spec" value={d.blockSpec} onChange={v=>set("blockSpec",v)} placeholder="e.g. Cambridge Ledgestone Charcoal"/>
    </Sec>
    <Sec title="Equipment" icon="🟡"><ET d={d} set={set}/></Sec>
    {calc&&<Sec title="Labor Breakdown" icon="⏱️">
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
        <PhaseRow label={"Trench dig · "+fmtD(calc.netDigCY,1)+" CY"} est={calc.estHrTrench} act={calc.actHrTrench} onOverride={v=>set("hrTrench",v)} color={C.warn}/>
        <PhaseRow label={"Gravel base · "+fmtD(calc.gravTons,1)+" tons"} est={calc.estHrGravWall} act={calc.actHrGravW} onOverride={v=>set("hrGrav",v)} color={C.warn}/>
        <PhaseRow label={"First course · "+calc.totalLF+" LF"} est={calc.estHrFirst} act={calc.actHrFirst} onOverride={v=>set("hrFirst",v)}/>
        {calc.actHrStack>0&&<PhaseRow label={"Stacking · "+Math.max(0,d.numCourses-1)+" courses"} est={calc.estHrStack} act={calc.actHrStack} onOverride={v=>set("hrStack",v)}/>}
        {d.includeCap&&<PhaseRow label={"Caps · "+d.capType+" · "+calc.straightLF+"LF str"+(calc.curvedLF>0?"+"+calc.curvedLF+"LF crv":"")} est={calc.estHrCap} act={calc.actHrCap} onOverride={v=>set("hrCap",v)}/>}
        <div style={{display:"flex",justifyContent:"space-between",paddingTop:6,marginTop:4,borderTop:"1px solid "+C.border}}><span style={{fontWeight:700,fontSize:12,color:C.text}}>Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900}}>{fmtD(calc.totCrewHrs,1)}h = {calc.jobDays}d</span></div>
      </div>
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><SL label="Block" value={fmt(calc.blockCost)}/>{d.includeCap&&<SL label="Cap" value={fmt(calc.capCost)}/>}<SL label="Adhesive" value={fmt(calc.adhesiveCost)}/><SL label="Fabric" value={fmt(calc.fabricCost)}/><SL label="Labor" value={fmt(calc.laborCost)} color={C.warn}/><SL label="Raw total" value={fmt(calc.rawCost)} bold/></div>
      <DB cyOut={calc.dirtOut.loose} tonsIn={calc.gravTons} tc={d.tc} dc={d.dc} onTC={v=>set("tc",v)} onDC={v=>set("dc",v)}/>
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
      <Rentals rentals={d.rentals} onChange={v=>set("rentals",v)}/>
    </Sec>}
    {calc&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={calc.rawCost} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function StepsBuilder({onAdd}){
  const[d,setD]=useState({stepType:"standard",numRisers:3,baseWidthFt:5,hasLanding:false,landingWidthFt:"",landingDepthFt:"",isRadius:false,treadType:"wall_cap",crewSize:3,markupPct:DM,blockSpec:"",hrBlock:null,hrCap:null,rentals:[],dc:100,loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const calc=(d.numRisers&&d.baseWidthFt)?calcSteps(d):null;
  const addItems=()=>{
    if(!calc)return;
    const gl=Math.ceil(calc.gravelTons/5);
    const dp=Math.round(applyMarkup(gl*(parseFloat(d.dc)||100),d.markupPct));
    const tl=(TREAD_TYPES.find(t=>t.id===d.treadType)||{label:"Tread"}).label;
    const desc=["Step installation — "+d.numRisers+" risers, "+d.baseWidthFt+"ft wide","Height: "+(d.numRisers*6)+'"'];
    if(d.hasLanding)desc.push("Landing: "+d.landingWidthFt+"ft x "+d.landingDepthFt+"ft");
    desc.push("","Includes:","- Block step construction","- "+tl+" installation");
    if(d.hasLanding)desc.push("- Landing block work","- Landing paver surface");
    desc.push("- Base gravel","- Cleanup");
    onAdd([{name:"Steps"+(d.loc?" — "+d.loc:""),price:calc.clientPrice,description:desc.join("\n"),materials:[]},{name:"Delivery and Disposal",price:dp,description:"Gravel: "+fmtD(calc.gravelTons,1)+" tons ("+gl+" loads)",materials:[],isDelivery:true}]);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Step Details" icon="🪜">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. Front entry"/>
      <div><Label>Step Type</Label><Seg options={STEP_TYPES} value={d.stepType} onChange={v=>set("stepType",v)} wrap/></div>
      <Row2><Inp label="Risers" value={d.numRisers} onChange={v=>set("numRisers",v)} type="number" mono/><Inp label="Base Width (ft)" value={d.baseWidthFt} onChange={v=>set("baseWidthFt",v)} type="number" suffix="ft" mono/></Row2>
      {calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Height: {d.numRisers*6}in | Run: {fmtD(calc.totalRun,1)}ft</div>}
      <Toggle label="Include landing" checked={!!d.hasLanding} onChange={v=>set("hasLanding",v)}/>
      {d.hasLanding&&<Row2><Inp label="Landing Width (ft)" value={d.landingWidthFt} onChange={v=>set("landingWidthFt",v)} type="number" suffix="ft" mono/><Inp label="Landing Depth (ft)" value={d.landingDepthFt} onChange={v=>set("landingDepthFt",v)} type="number" suffix="ft" mono placeholder="door to edge"/></Row2>}
      <div><Label>Tread Type</Label><Seg options={TREAD_TYPES} value={d.treadType} onChange={v=>set("treadType",v)} wrap/></div>
      <Toggle label="Radius / curved steps" checked={!!d.isRadius} onChange={v=>set("isRadius",v)}/>
      <Inp label="Block Spec" value={d.blockSpec} onChange={v=>set("blockSpec",v)} placeholder="e.g. Cambridge Ledgestone"/>
    </Sec>
    {calc&&<Sec title="Labor" icon="⏱️">
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
        <PhaseRow label={"Block work · "+fmtD(calc.totalBuildLf,1)+" LF"} est={calc.estHrBlock} act={calc.actHrBlock} onOverride={v=>set("hrBlock",v)}/>
        <PhaseRow label="Cap cutting and setting" est={calc.estHrCap} act={calc.actHrCap} onOverride={v=>set("hrCap",v)}/>
        <SL label={"Paver cuts ("+(d.isRadius?"radius":"standard")+")"} value={calc.paverCuts+"h"}/>
        <div style={{display:"flex",justifyContent:"space-between",paddingTop:6,marginTop:4,borderTop:"1px solid "+C.border}}><span style={{fontWeight:700,fontSize:12,color:C.text}}>Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900}}>{fmtD(calc.totCrewHrs,1)}h = {calc.jobDays}d</span></div>
      </div>
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><SL label="Block" value={fmt(calc.blockCost)}/><SL label="Tread" value={fmt(calc.treadCost)}/>{calc.landingPaverCost>0&&<SL label="Landing pavers" value={fmt(calc.landingPaverCost)}/>}<SL label="Adhesive" value={fmt(calc.adhesiveCost)}/><SL label="Labor" value={fmt(calc.laborCost)} color={C.warn}/><SL label="Raw total" value={fmt(calc.rawCost)} bold/></div>
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>}
    {calc&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={calc.rawCost} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function DrainBuilder({onAdd}){
  const[d,setD]=useState({drainType:"french",lf:"",numPipes:1,numHookups:0,hasExcavator:true,hasMiniSkid:true,dischargeType:"popup",dischargeLf:"",dischargeQty:1,dischargeHrManual:null,crewSize:3,markupPct:DM,hrManual:null,rentals:[],tc:200,dc:100,loc:"",dischargeNotes:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const calc=d.lf?calcDrainage(d):null;
  const LBLS={french:"French Drain",downspout:"Downspout Extension",channel:"Channel Drain"};
  const addItems=()=>{
    if(!calc)return;
    const dl=(DISCHARGE_OPTIONS.find(o=>o.id===d.dischargeType)||{}).label||d.dischargeType;
    const gl=calc.stoneTons>0?Math.ceil(calc.stoneTons/5):0;
    const dp=Math.round(applyMarkup(gl*(parseFloat(d.dc)||100),d.markupPct));
    const desc=[(LBLS[d.drainType]||"Drainage")+" — "+d.lf+" LF","Discharge: "+dl];
    if(d.dischargeNotes)desc.push(d.dischargeNotes);
    desc.push("","Includes:");
    if(d.drainType==="french")desc.push("- Trench excavation","- Nonwoven fabric wrap","- "+(d.numPipes>=2?"Dual":"Single")+' 4" perforated pipe',"- "+fmtD(calc.stoneTons,1)+" tons drainage stone");
    if(d.drainType==="downspout")desc.push("- "+d.lf+" LF PVC pipe","- "+d.numHookups+" gutter hookup"+(d.numHookups!==1?"s":""));
    if(d.drainType==="channel")desc.push("- Channel drain in paver field");
    desc.push("- Discharge: "+dl,"- Cleanup");
    const items=[{name:(LBLS[d.drainType]||"Drainage")+(d.loc?" — "+d.loc:""),price:calc.clientPrice,description:desc.join("\n"),materials:[]}];
    if(calc.stoneTons>0)items.push({name:"Delivery and Disposal",price:dp,description:"Stone: "+fmtD(calc.stoneTons,1)+" tons ("+gl+" loads)",materials:[],isDelivery:true});
    onAdd(items);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Drainage Details" icon="💧">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. Rear yard along fence"/>
      <div><Label>Type</Label><Seg options={[{id:"french",label:"French Drain"},{id:"downspout",label:"Downspout Ext."},{id:"channel",label:"Channel Drain"}]} value={d.drainType} onChange={v=>set("drainType",v)} wrap/></div>
      <Inp label="Linear Footage" value={d.lf} onChange={v=>set("lf",v)} type="number" suffix="LF" mono/>
      {d.drainType==="french"&&<><div><Label>Pipe Config</Label><Seg options={[{id:1,label:"Single Pipe"},{id:2,label:"Dual Pipe"}]} value={d.numPipes} onChange={v=>set("numPipes",v)}/></div>{calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>Stone: {fmtD(calc.stoneTons,1)} tons | Fabric: {fmtD(parseFloat(d.lf)*1.10,0)} LF</div>}</>}
      {d.drainType==="downspout"&&<Inp label="Hookups at gutter" value={d.numHookups} onChange={v=>set("numHookups",v)} type="number" mono/>}
      {d.drainType==="downspout"?<Toggle label="Mini Excavator available" checked={!!d.hasExcavator} onChange={v=>set("hasExcavator",v)}/>:<ET d={d} set={set}/>}
    </Sec>
    <Sec title="Discharge Method" icon="🔀">
      <Seg options={DISCHARGE_OPTIONS} value={d.dischargeType} onChange={v=>set("dischargeType",v)} wrap/>
      {d.dischargeType==="culvert"&&<Row2><Inp label="Discharge pipe LF" value={d.dischargeLf} onChange={v=>set("dischargeLf",v)} type="number" suffix="LF" mono/><Inp label="Fittings" value={d.dischargeQty} onChange={v=>set("dischargeQty",v)} type="number" mono/></Row2>}
      {(d.dischargeType==="channel"||d.dischargeType==="custom")&&<><Inp label="Discharge labor hours" value={d.dischargeHrManual||""} onChange={v=>set("dischargeHrManual",v===""?null:v)} type="number" suffix="h" mono/><div><Label>Discharge notes (on quote)</Label><textarea value={d.dischargeNotes} onChange={e=>set("dischargeNotes",e.target.value)} rows={2} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:12,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div></>}
    </Sec>
    {calc&&<Sec title="Labor and Cost" icon="⏱️">
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
        <SL label="Est crew-hours" value={fmtD(calc.estHrs,1)+"h"}/>
        {calc.dischargeHrs>0&&<SL label="Discharge routing" value={fmtD(calc.dischargeHrs,1)+"h"}/>}
        <SL label="Total" value={fmtD(calc.totCrewHrs,1)+"h = "+calc.jobDays+"d"} bold/>
        <SL label="Labor" value={fmt(calc.laborCost)} color={C.warn}/><SL label="Materials" value={fmt(calc.matCost)}/><SL label="Raw total" value={fmt(calc.rawCost)} bold/>
      </div>
      <Inp label="Override labor hours" value={d.hrManual||""} onChange={v=>set("hrManual",v===""?null:v)} type="number" suffix="h" mono placeholder={fmtD(calc.estHrs,1)+" est"}/>
      {calc.stoneTons>0&&<DB cyOut={0} tonsIn={calc.stoneTons} tc={d.tc} dc={d.dc} onTC={v=>set("tc",v)} onDC={v=>set("dc",v)}/>}
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>}
    {calc&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={calc.rawCost} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function ExcavGradeBuilder({onAdd}){
  const[d,setD]=useState({mode:"grade",sqft:"",sodCutDepthIn:1,gradeDepthIn:3,materialOnSite:false,deepDigIn:"",deepGravIn:"",hasExcavator:true,hasMiniSkid:true,hasSodCutter:false,topsoilNeeded:false,topsoilCY:"",crewSize:3,markupPct:DM,hrManual:null,rentals:[],tc:200,dc:100,loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const calc=d.sqft?calcExcavGrade(d):null;
  const ML={sodcut:"Sod Cut",grade:"Grading",deep:"Deep Excavation"};
  const addItems=()=>{
    if(!calc)return;
    const dt=Math.ceil(calc.dirtOut.loose/4);const gl=calc.gravTons>0?Math.ceil(calc.gravTons/5):0;
    const dp=Math.round(applyMarkup(dt*(parseFloat(d.tc)||200)+gl*(parseFloat(d.dc)||100),d.markupPct));
    const md={sodcut:"Sod cutting to "+d.sodCutDepthIn+'"',grade:"Grading and leveling to finish elevation",deep:"Excavation to "+d.deepDigIn+'"' +" ("+fmtD(calc.netDigCY,1)+" CY)"};
    const desc=[(ML[d.mode]||"Excavation")+" — "+d.sqft+" SF","","Includes:","- "+md[d.mode]];
    if(calc.gravTons>0)desc.push("- Gravel base: "+fmtD(calc.gravTons,1)+" tons");
    desc.push("- Cleanup");
    const dd=["Delivery and Disposal"];
    if(calc.dirtOut.loose>0)dd.push("- Soil removal: "+fmtD(calc.dirtOut.loose,1)+" CY ("+dt+" trucks)");
    if(calc.gravTons>0)dd.push("- Gravel: "+fmtD(calc.gravTons,1)+" tons ("+gl+" loads)");
    onAdd([{name:(ML[d.mode]||"Excavation")+(d.loc?" — "+d.loc:""),price:calc.clientPrice,description:desc.join("\n"),materials:[]},{name:"Delivery and Disposal",price:dp,description:dd.join("\n"),materials:[],isDelivery:true}]);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Excavation and Grading" icon="⛏️">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. Rear yard regrading"/>
      <div><Label>Mode</Label><Seg options={[{id:"sodcut",label:"Sod Cut",sub:'Top 1-2"'},{id:"grade",label:"Grading",sub:"Move+spread CY"},{id:"deep",label:"Deep Excav",sub:'3"+ full calc'}]} value={d.mode} onChange={v=>set("mode",v)} wrap/></div>
      <Inp label="Area" value={d.sqft} onChange={v=>set("sqft",v)} type="number" suffix="SF" mono/>
      {d.mode==="sodcut"&&<><div><Label>Cut Depth</Label><Seg options={[{id:1,label:'1"'},{id:2,label:'2"'}]} value={d.sodCutDepthIn} onChange={v=>set("sodCutDepthIn",v)}/></div><ET d={d} set={set} sc/></>}
      {d.mode==="grade"&&<><Inp label="Avg Depth" value={d.gradeDepthIn} onChange={v=>set("gradeDepthIn",v)} type="number" suffix="in" mono/><Toggle label="Material already on site (faster)" checked={!!d.materialOnSite} onChange={v=>set("materialOnSite",v)}/><ET d={d} set={set}/></>}
      {d.mode==="deep"&&<><Row2><Inp label="Dig Depth" value={d.deepDigIn} onChange={v=>set("deepDigIn",v)} type="number" suffix="in" mono/><Inp label="Gravel Depth" value={d.deepGravIn} onChange={v=>set("deepGravIn",v)} type="number" suffix="in" mono/></Row2><ET d={d} set={set}/></>}
      <Toggle label="Topsoil delivery needed" checked={!!d.topsoilNeeded} onChange={v=>set("topsoilNeeded",v)}/>
      {d.topsoilNeeded&&<Inp label="Topsoil CY" value={d.topsoilCY} onChange={v=>set("topsoilCY",v)} type="number" suffix="CY" mono/>}
    </Sec>
    {calc&&<Sec title="Labor and Cost" icon="⏱️">
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}>
        {calc.netDigCY>0&&<SL label={"Dirt: "+fmtD(calc.netDigCY,1)+" CY net · "+fmtD(calc.dirtOut.loose,1)+" loose · "+calc.dirtOut.trucks+" trucks"} value=""/>}
        {calc.gravTons>0&&<SL label={"Gravel: "+fmtD(calc.gravTons,1)+" tons · "+calc.stoneIn.loads+" loads"} value=""/>}
        <SL label="Est crew-hours" value={fmtD(calc.estHrs,1)+"h = "+calc.jobDays+"d"} bold/>
        <SL label="Labor" value={fmt(calc.laborCost)} color={C.warn}/>
      </div>
      <Inp label="Override hours" value={d.hrManual||""} onChange={v=>set("hrManual",v===""?null:v)} type="number" suffix="h" mono placeholder={fmtD(calc.estHrs,1)+" est"}/>
      <DB cyOut={calc.dirtOut.loose} tonsIn={calc.gravTons} tc={d.tc} dc={d.dc} onTC={v=>set("tc",v)} onDC={v=>set("dc",v)}/>
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>}
    {calc&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={calc.rawCost} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function SodBuilder({onAdd}){
  const[d,setD]=useState({sqft:"",palletSize:"600",topsoilNeeded:false,topsoilCY:"",deliveryCost:"",soilRemovalCost:"",crewSize:3,markupPct:DM,loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const calc=d.sqft?calcSod(d):null;
  const addItems=()=>{
    if(!calc)return;
    const da=(parseFloat(d.deliveryCost)||0)+(parseFloat(d.soilRemovalCost)||0);
    const desc=["Sod installation — "+d.sqft+" SF","","Includes:","- "+calc.pallets+" pallets tall fescue sod ("+calc.pSize+" SF/pallet)","- Surface preparation","- Sod installation and rolling"];
    if(calc.tsCY>0)desc.push("- "+calc.tsCY+" CY screened topsoil");
    desc.push("- Cleanup");
    const items=[{name:"Sod Installation"+(d.loc?" — "+d.loc:""),price:calc.clientPrice,description:desc.join("\n"),materials:[]}];
    if(da>0)items.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(da,d.markupPct)),description:"Sod delivery and soil removal.",materials:[],isDelivery:true});
    onAdd(items);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Sod Details" icon="🟩">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. Full rear yard"/>
      <Inp label="Total Area" value={d.sqft} onChange={v=>set("sqft",v)} type="number" suffix="SF" mono/>
      <div><Label>Pallet Size</Label><Seg options={[{id:"500",label:"500 SF — $"+SOD_PALLET_500_COST+"/pallet"},{id:"600",label:"600 SF — $"+SOD_PALLET_600_COST+"/pallet"}]} value={d.palletSize} onChange={v=>set("palletSize",v)} wrap/></div>
      {calc&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>{calc.pallets} pallets | {fmtD(calc.estHrLay,1)}h lay + {fmtD(calc.estHrPrep,1)}h prep = {calc.jobDays}d</div>}
      <Toggle label="Topsoil delivery needed" checked={!!d.topsoilNeeded} onChange={v=>set("topsoilNeeded",v)}/>
      {d.topsoilNeeded&&<Inp label="Topsoil CY" value={d.topsoilCY} onChange={v=>set("topsoilCY",v)} type="number" suffix="CY" mono/>}
      <Row2><Inp label="Sod Delivery ($)" value={d.deliveryCost} onChange={v=>set("deliveryCost",v)} type="number" suffix="$" mono/><Inp label="Soil Removal ($)" value={d.soilRemovalCost} onChange={v=>set("soilRemovalCost",v)} type="number" suffix="$" mono/></Row2>
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>
    {calc&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={calc.rawCost} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function EdgeBuilder({onAdd}){
  const[d,setD]=useState({edgeType:"steel",lf:"",crewSize:3,markupPct:DM,loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const et=EDGING_TYPES.find(e=>e.id===d.edgeType)||EDGING_TYPES[0];
  const lfN=parseFloat(d.lf)||0;
  const crew=CREW_OPTIONS.find(c=>c.size===d.crewSize)||CREW_OPTIONS[1];
  const rc=lfN>0?(et.clientPerLf?lfN*et.clientPerLf:lfN/et.lfPerManHr*crew.rate):0;
  const addItems=()=>{
    const desc=[et.label+" installation — "+lfN+" LF",(d.loc?"Location: "+d.loc:""),et.sub||"","","Includes:","- Layout and installation per design"];
    if(d.edgeType.startsWith("curb"))desc.push("- Trench excavation","- Fiber-reinforced concrete base");
    desc.push("- Final cleanup");
    onAdd([{name:et.label+(d.loc?" — "+d.loc:""),price:Math.round(applyMarkup(rc,d.markupPct)),description:desc.join("\n"),materials:[]}]);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Edging" icon="📐">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. All front bed borders"/>
      <div style={{display:"flex",flexDirection:"column",gap:4}}>
        {EDGING_TYPES.map(e=><button key={e.id} onClick={()=>set("edgeType",e.id)} style={{padding:"7px 10px",borderRadius:6,border:"1px solid "+(d.edgeType===e.id?C.accent:C.border),background:d.edgeType===e.id?C.accent+"18":"transparent",color:d.edgeType===e.id?C.accent:C.muted,fontSize:12,cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between"}}>
          <span style={{fontWeight:d.edgeType===e.id?700:400}}>{e.label}</span>
          <span style={{fontFamily:C.mono,fontSize:11}}>{e.clientPerLf?"$"+e.clientPerLf+"/LF":e.lfPerManHr?e.lfPerManHr+" LF/hr":""}</span>
        </button>)}
      </div>
      <Inp label="Linear Footage" value={d.lf} onChange={v=>set("lf",v)} type="number" suffix="LF" mono/>
      {lfN>0&&<div style={{background:C.faint,borderRadius:6,padding:"8px 10px"}}><SL label={et.clientPerLf?lfN+" LF x $"+et.clientPerLf:lfN+" LF / "+et.lfPerManHr+" LF/hr"} value={fmt(rc)} bold/></div>}
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>
    {lfN>0&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={rc} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function StonesBuilder({onAdd}){
  const[tab,setTab]=useState("gravel");
  const[layers,setLayers]=useState([{id:1,stoneType:"pea_3q",sf:"",depth_in:"3",dig_in:""}]);
  const[ss,setSS]=useState([{id:1,qty:"",base:"grass",area:"",dig_in:"4",base_in:"3"}]);
  const[boulders,setBoulders]=useState("");
  const[hx,setHx]=useState(true);const[hs,setHs]=useState(true);
  const[crewSize,setCrew]=useState(3);const[mp,setMp]=useState(DM);
  const[dc,setDc]=useState(100);const[tc,setTc]=useState(200);
  const[loc,setLoc]=useState("");
  const addLayer=()=>setLayers(l=>[...l,{id:Date.now(),stoneType:"pea_3q",sf:"",depth_in:"3",dig_in:""}]);
  const upd=(id,k,v)=>setLayers(l=>l.map(x=>x.id===id?{...x,[k]:v}:x));
  const addSS=()=>setSS(s=>[...s,{id:Date.now(),qty:"",base:"grass",area:"",dig_in:"4",base_in:"3"}]);
  const updSS=(id,k,v)=>setSS(s=>s.map(x=>x.id===id?{...x,[k]:v}:x));
  const calc=calcStones({layers,steppingStones:ss,boulders,hasExcavator:hx,hasMiniSkid:hs,crewSize,markupPct:mp});
  const addItems=()=>{
    if(!calc||calc.rawCost===0)return;
    const gl=Math.ceil(calc.totalTons/5);const dt=Math.ceil(calc.dirtOut.loose/4);
    const dp=Math.round(applyMarkup(gl*(parseFloat(dc)||100)+dt*(parseFloat(tc)||200),mp));
    const desc=["Stone and Gravel Installation"+(loc?" — "+loc:""),"","Includes:"];
    if(calc.layerResults.length>0)calc.layerResults.forEach(r=>desc.push("- "+r.stype.label+": "+r.sf+" SF at "+r.depIn+'"' +" ("+fmtD(r.tons,1)+" tons)"));
    if(calc.boulderQty>0)desc.push("- "+calc.boulderQty+" decorative boulder"+(calc.boulderQty!==1?"s":""));
    desc.push("- Woven geotextile fabric","- Cleanup");
    const dd=["Delivery and Disposal","- Stone: "+fmtD(calc.totalTons,1)+" tons ("+gl+" loads)"];
    if(calc.totalDirtCY>0)dd.push("- Soil removal: "+fmtD(calc.dirtOut.loose,1)+" CY ("+dt+" trucks)");
    onAdd([{name:"Stone and Gravel"+(loc?" — "+loc:""),price:calc.clientPrice,description:desc.join("\n"),materials:[]},{name:"Delivery and Disposal",price:dp,description:dd.join("\n"),materials:[],isDelivery:true}]);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <div style={{display:"flex",gap:4,padding:"10px 14px",background:C.card,borderBottom:"1px solid "+C.faint}}>
      {[["gravel","River Rock / Gravel"],["stepping","Stepping Stones"],["boulders","Boulders"]].map(([id,lbl])=>
        <button key={id} onClick={()=>setTab(id)} style={{padding:"5px 10px",borderRadius:6,border:"1px solid "+(tab===id?C.accent:C.border),background:tab===id?C.accent+"22":"transparent",color:tab===id?C.accent:C.muted,fontSize:11,cursor:"pointer"}}>{lbl}</button>
      )}
    </div>
    <div style={{padding:"10px 14px 4px"}}><Inp label="Location" value={loc} onChange={setLoc} placeholder="e.g. Front beds, dry creek"/></div>
    {tab==="gravel"&&<div>{layers.map((l,i)=>{
      const st=STONE_TYPES.find(s=>s.id===l.stoneType)||STONE_TYPES[0];
      const sf=parseFloat(l.sf)||0,dep=parseFloat(l.depth_in)||3,dig=parseFloat(l.dig_in)||0;
      const tons=sf>0?(sf*1.10*dep/12)/27*1.6:0;
      const mh=tons>0?tons/st.tonsPerManHr:0;
      const fc=sf>0?sf*1.10*0.158:0;
      return<div key={l.id} style={{padding:"10px 14px",borderBottom:"1px solid "+C.faint}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}><Label>Layer {i+1}</Label>{layers.length>1&&<button onClick={()=>setLayers(x=>x.filter(y=>y.id!==l.id))} style={{color:C.danger,background:"none",border:"none",cursor:"pointer",fontSize:11}}>Remove</button>}</div>
        <div style={{marginBottom:8}}><Seg options={STONE_TYPES} value={l.stoneType} onChange={v=>upd(l.id,"stoneType",v)} wrap small/></div>
        <Row3><Inp label="Area (SF)" value={l.sf} onChange={v=>upd(l.id,"sf",v)} type="number" suffix="SF" mono small/><Inp label="Depth (in)" value={l.depth_in} onChange={v=>upd(l.id,"depth_in",v)} type="number" suffix="in" mono small/><Inp label="Dig depth" value={l.dig_in} onChange={v=>upd(l.id,"dig_in",v)} type="number" suffix="in" mono small placeholder="opt"/></Row3>
        {sf>0&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",marginTop:6}}><SL label="Stone" value={fmtD(tons,1)+" tons"}/><SL label="Install" value={fmtD(mh,1)+" man-hrs"} color={C.warn}/><SL label="Fabric" value={fmt(fc)}/><SL label="Cost est." value={fmt(tons*st.pricePerTon)}/></div>}
      </div>;
    })}<div style={{padding:"8px 14px"}}><button onClick={addLayer} style={{fontSize:11,color:C.accent,background:"none",border:"none",cursor:"pointer"}}>+ Add stone layer</button></div></div>}
    {tab==="stepping"&&<div>{ss.map((s,i)=><div key={s.id} style={{padding:"10px 14px",borderBottom:"1px solid "+C.faint}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><Label>Set {i+1}</Label>{ss.length>1&&<button onClick={()=>setSS(x=>x.filter(y=>y.id!==s.id))} style={{color:C.danger,background:"none",border:"none",cursor:"pointer",fontSize:11}}>Remove</button>}</div>
      <Inp label="Number of Pieces" value={s.qty} onChange={v=>updSS(s.id,"qty",v)} type="number" mono small/>
      <div style={{marginTop:8}}><Label>Setting</Label><Seg options={[{id:"grass",label:"In Grass",sub:"Cut + sand bed"},{id:"stone",label:"In Gravel Bed",sub:"Excav + fabric + base"},{id:"surface",label:"On Existing Surface"}]} value={s.base} onChange={v=>updSS(s.id,"base",v)} wrap small/></div>
      {s.base==="stone"&&<Row3 style={{marginTop:8}}><Inp label="Area SF" value={s.area} onChange={v=>updSS(s.id,"area",v)} type="number" suffix="SF" mono small/><Inp label="Dig in" value={s.dig_in} onChange={v=>updSS(s.id,"dig_in",v)} type="number" suffix="in" mono small/><Inp label="Base in" value={s.base_in} onChange={v=>updSS(s.id,"base_in",v)} type="number" suffix="in" mono small/></Row3>}
      {s.qty&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",marginTop:6}}><SL label="Place and level" value={fmtD(s.qty*STEP_STONE_PLACE_MIN/60,1)+" man-hrs"} color={C.warn}/><SL label="$10/piece labor" value={fmt(s.qty*10)}/></div>}
    </div>)}<div style={{padding:"8px 14px"}}><button onClick={addSS} style={{fontSize:11,color:C.accent,background:"none",border:"none",cursor:"pointer"}}>+ Add stepping stone set</button></div></div>}
    {tab==="boulders"&&<div style={{padding:"10px 14px"}}><Inp label="Number of Boulders" value={boulders} onChange={setBoulders} type="number" mono/>{parseFloat(boulders)>0&&<div style={{background:C.faint,borderRadius:6,padding:"8px 10px",marginTop:8}}><SL label="Material" value={fmt(parseFloat(boulders)*BOULDER_PRICE_EACH)}/><SL label="Install" value={fmtD(parseFloat(boulders)*0.75,1)+" crew-hrs"} color={C.warn}/><div style={{fontSize:10,color:C.muted,marginTop:4}}>Mini skid required</div></div>}</div>}
    <Sec title="Equipment" icon="🟡" defaultOpen={false}><ET d={{hasExcavator:hx,hasMiniSkid:hs}} set={(k,v)=>{if(k==="hasExcavator")setHx(v);else setHs(v);}}/></Sec>
    {calc&&calc.rawCost>0&&<Sec title="Client Pricing" icon="💰" accent>
      <div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><SL label="Material" value={fmt(calc.totalMatCost)}/><SL label="Labor" value={fmtD(calc.actHrs,1)+"h = "+fmt(calc.laborCost)} color={C.warn}/><SL label="Raw total" value={fmt(calc.rawCost)} bold/></div>
      <DB cyOut={calc.dirtOut.loose} tonsIn={calc.totalTons} tc={tc} dc={dc} onTC={setTc} onDC={setDc}/>
      <MU markupPct={mp} rawCost={calc.rawCost} onChange={setMp}/>
      <AddBtn onClick={addItems} label="+ Add to Quote"/>
    </Sec>}
  </div>;
}
function StagingBuilder({onAdd}){
  const[d,setD]=useState({laborHrs:"",excavDays:"",skidDays:"",description:"Poor access requires additional staging and material haul time not included in individual scope items.",crewSize:3,markupPct:DM,loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const crew=CREW_OPTIONS.find(c=>c.size===d.crewSize)||CREW_OPTIONS[1];
  const lc=(parseFloat(d.laborHrs)||0)*d.crewSize*crew.rate;
  const ec=(parseFloat(d.excavDays)||0)*350;
  const sc=(parseFloat(d.skidDays)||0)*300;
  const rc=lc+ec+sc;
  const addItems=()=>{
    if(!rc)return;
    const desc=["Staging and Site Access"+(d.loc?" — "+d.loc:""),"",d.description];
    if(d.laborHrs)desc.push("- Extra crew labor: "+d.laborHrs+" crew-hours");
    if(d.excavDays)desc.push("- Excavator: "+d.excavDays+" days");
    if(d.skidDays)desc.push("- Skid steer: "+d.skidDays+" days");
    onAdd([{name:"Staging and Site Access"+(d.loc?" — "+d.loc:""),price:Math.round(applyMarkup(rc,d.markupPct)),description:desc.join("\n"),materials:[]}]);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Staging and Access" icon="🚧">
      <Inp label="Location / Access Issue" value={d.loc} onChange={v=>set("loc",v)} placeholder='e.g. 32" gate, tight rear access'/>
      <div><Label>Client Description</Label><textarea value={d.description} onChange={e=>set("description",e.target.value)} rows={3} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:12,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
      <Row2><Inp label="Extra Labor (crew-hrs)" value={d.laborHrs} onChange={v=>set("laborHrs",v)} type="number" suffix="h" mono/><div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div></Row2>
      <Row2><Inp label="Excavator (days)" value={d.excavDays} onChange={v=>set("excavDays",v)} type="number" suffix="d" mono/><Inp label="Skid steer (days)" value={d.skidDays} onChange={v=>set("skidDays",v)} type="number" suffix="d" mono/></Row2>
      {rc>0&&<div style={{background:C.faint,borderRadius:6,padding:"8px 10px"}}>{lc>0&&<SL label="Extra labor" value={fmt(lc)}/>}{ec>0&&<SL label="Excavator" value={fmt(ec)}/>}{sc>0&&<SL label="Skid steer" value={fmt(sc)}/>}<SL label="Raw total" value={fmt(rc)} bold/></div>}
    </Sec>
    {rc>0&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={rc} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function PlantsBuilder({onAdd}){
  const[plants,setPlants]=useState([]);const[mp,setMp]=useState(DM);const[dc,setDc]=useState("");const[crew,setCrew]=useState(3);const[loc,setLoc]=useState("");
  const cr=CREW_OPTIONS.find(c=>c.size===crew)||CREW_OPTIONS[1];
  const addPlant=()=>setPlants(p=>[...p,{id:Date.now(),typeId:"3gal_flowering",qty:1}]);
  const upd=(id,k,v)=>setPlants(p=>p.map(x=>x.id===id?{...x,[k]:v}:x));
  const tot=plants.reduce((a,p)=>{const pt=PLANT_TYPES.find(t=>t.id===p.typeId);if(!pt)return a;const q=parseInt(p.qty)||0;return{mat:a.mat+q*pt.matCost*(1+PLANT_MARKUP_PCT/100),hrs:a.hrs+(pt.minPerPerson?q*pt.minPerPerson/60:q*(pt.minPerCrew||60)/60),comp:a.comp+q*pt.compost,fert:a.fert+q*pt.fert};},{mat:0,hrs:0,comp:0,fert:0});
  const ccy=tot.comp/COMPOST_SCOOPS_PER_CY;const cc=ccy*COMPOST_PRICE_CY;
  const fb=Math.ceil(tot.fert/(FERT_HANDFULS_PER_BAG||40));const fc=fb*20;
  const lc=(tot.hrs/crew)*crew*cr.rate;const rc=lc+tot.mat+cc+fc;
  const addItems=()=>{
    const dca=parseFloat(dc)||0;
    const desc=["Plant installation — "+plants.reduce((a,p)=>a+(parseInt(p.qty)||0),0)+" plants",...(loc?["Location: "+loc]:[]),"","Plant allowance:",...plants.map(p=>{const pt=PLANT_TYPES.find(t=>t.id===p.typeId);return"- ("+p.qty+") "+(pt?.label||"Plant")+" @ $"+(pt?.matCost||0)+"/ea";}),"","Includes:","- Planting hole excavation","- "+fmtD(ccy,2)+" CY compost amended into backfill","- Slow-release fertilizer","- Installation and watering-in","- Cleanup"];
    const items=[{name:"Plant Installation"+(loc?" — "+loc:""),price:Math.round(applyMarkup(rc,mp)),description:desc.join("\n"),materials:[]}];
    if(dca>0)items.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(dca,mp)),description:"Plant delivery.",materials:[],isDelivery:true});
    onAdd(items);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Plants" icon="🌿">
      <Inp label="Location" value={loc} onChange={setLoc} placeholder="e.g. Front foundation beds"/>
      {plants.map(p=>{const pt=PLANT_TYPES.find(t=>t.id===p.typeId);return<div key={p.id} style={{background:C.faint,borderRadius:7,padding:"8px 10px",display:"flex",gap:8,alignItems:"flex-start"}}><div style={{flex:1}}><select value={p.typeId} onChange={e=>upd(p.id,"typeId",e.target.value)} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:11,marginBottom:6}}>{PLANT_TYPES.map(t=><option key={t.id} value={t.id}>{t.label} — ${t.matCost}</option>)}</select>{pt&&<div style={{fontSize:10,color:C.muted}}>{pt.minPerPerson?pt.minPerPerson+" min/plant":pt.minPerCrew+" min crew"} | {pt.compost} shovel compost</div>}</div><div style={{width:60}}><Inp label="Qty" value={p.qty} onChange={v=>upd(p.id,"qty",v)} type="number" mono small/></div><button onClick={()=>setPlants(x=>x.filter(y=>y.id!==p.id))} style={{color:C.danger,background:"none",border:"none",cursor:"pointer",fontSize:16}}>x</button></div>;})}
      <button onClick={addPlant} style={{padding:"7px 10px",borderRadius:6,border:"1px dashed "+C.border,background:"transparent",color:C.muted,fontSize:11,cursor:"pointer"}}>+ Add Plant Type</button>
      <Inp label="Plant Delivery Cost ($)" value={dc} onChange={setDc} type="number" suffix="$" mono/>
      {plants.length>0&&<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><SL label="Plant material (+20%)" value={fmt(tot.mat)}/><SL label={"Compost ("+fmtD(ccy,2)+" CY)"} value={fmt(cc)}/><SL label="Fertilizer" value={fmt(fc)}/><SL label={"Labor ("+fmtD(tot.hrs,1)+"h)"} value={fmt(lc)} color={C.warn}/><SL label="Raw total" value={fmt(rc)} bold/></div>}
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={crew} onChange={setCrew}/></div>
    </Sec>
    {plants.length>0&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={mp} rawCost={rc} onChange={setMp}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function BedBuilder({onAdd}){
  const[d,setD]=useState({sqft:"",mulchDepth:2,needsCleanup:true,needsSnapshot:false,deliveryCost:"",crewSize:3,markupPct:DM,loc:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const sf=parseFloat(d.sqft)||0;
  const crew=CREW_OPTIONS.find(c=>c.size===d.crewSize)||CREW_OPTIONS[1];
  const mcy=sf>0?Math.ceil((sf*d.mulchDepth/12)/27*1.10):0;
  const mc=mcy*MULCH_PRICE_CY;
  const tmh=mcy*(MULCH_INSTALL_MAN_HR_CY+(d.needsCleanup?MULCH_CLEANUP_MAN_HR_CY:0));
  const sc=d.needsSnapshot?Math.ceil(sf/SNAPSHOT_SQFT_PER_CAN):0;
  const scc=sc*SNAPSHOT_COST_PER_CAN;
  const lc=(tmh+sc*SNAPSHOT_MAN_HR_PER_CAN)/d.crewSize*d.crewSize*crew.rate;
  const rc=lc+mc+scc;
  const addItems=()=>{
    const dca=parseFloat(d.deliveryCost)||0;
    const desc=["Landscape Beds and Mulch — "+sf+" SF",...(d.loc?["Location: "+d.loc]:[]),"","Includes:"];
    if(d.needsCleanup)desc.push("- Bed weeding and cleanup");
    desc.push("- "+mcy+' CY hardwood mulch at '+d.mulchDepth+'"');
    if(d.needsSnapshot)desc.push("- Snapshot pre-emergent ("+sc+" can"+(sc!==1?"s":"")+")" );
    desc.push("- Cleanup");
    const items=[{name:"Landscape Beds and Mulch"+(d.loc?" — "+d.loc:""),price:Math.round(applyMarkup(rc,d.markupPct)),description:desc.join("\n"),materials:[]}];
    if(dca>0)items.push({name:"Delivery and Disposal",price:Math.round(applyMarkup(dca,d.markupPct)),description:"Mulch delivery — "+mcy+" CY",materials:[],isDelivery:true});
    onAdd(items);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Landscape Beds" icon="🍂">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. All foundation beds"/>
      <Inp label="Bed Area" value={d.sqft} onChange={v=>set("sqft",v)} type="number" suffix="SF" mono/>
      <div><Label>Mulch Depth</Label><Seg options={[{id:2,label:'2"'},{id:3,label:'3"'},{id:4,label:'4"'}]} value={d.mulchDepth} onChange={v=>set("mulchDepth",v)}/></div>
      <Toggle label="Bed cleanup / weeding first" checked={!!d.needsCleanup} onChange={v=>set("needsCleanup",v)}/>
      <Toggle label="Snapshot pre-emergent" checked={!!d.needsSnapshot} onChange={v=>set("needsSnapshot",v)}/>
      <Inp label="Mulch Delivery Cost ($)" value={d.deliveryCost} onChange={v=>set("deliveryCost",v)} type="number" suffix="$" mono/>
      {sf>0&&<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><SL label={"Mulch ("+mcy+" CY)"} value={fmt(mc)}/>{d.needsSnapshot&&<SL label={"Snapshot ("+sc+" can"+(sc!==1?"s":"")+")"} value={fmt(scc)}/>}<SL label={"Labor ("+fmtD(tmh,1)+" man-hrs)"} value={fmt(lc)} color={C.warn}/><SL label="Raw total" value={fmt(rc)} bold/></div>}
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>
    {sf>0&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={rc} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function IrrigationBuilder({onAdd}){
  const[d,setD]=useState({zones:1,hasTrencher:true,crewSize:3,markupPct:DM,hrManual:null,loc:"",notes:"",rentals:[]});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  const crew=CREW_OPTIONS.find(c=>c.size===d.crewSize)||CREW_OPTIONS[1];
  const zones=parseInt(d.zones)||1;
  const est=zones*(d.hasTrencher?IRR_HRS_PER_ZONE_MACHINE:IRR_HRS_PER_ZONE_HAND);
  const act=d.hrManual!==null?parseFloat(d.hrManual):est;
  const rc=act*d.crewSize*crew.rate+(d.rentals||[]).reduce((a,r)=>a+(+r.cost||0),0);
  const addItems=()=>{
    const desc=["Irrigation System — "+zones+" zone"+(zones!==1?"s":""),...(d.loc?["Location: "+d.loc]:[]),...(d.notes?[d.notes]:[]),"","Includes:","- "+zones+" zone"+(zones!==1?"s":"")+" installed","- Valve, valve box, heads per zone","- Poly pipe and funny pipe","- Trenching "+(d.hasTrencher?"with trencher":"by hand"),"- System testing and adjustment","- Cleanup"];
    onAdd([{name:"Irrigation System"+(d.loc?" — "+d.loc:""),price:Math.round(applyMarkup(rc,d.markupPct)),description:desc.join("\n"),materials:[]}]);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Irrigation" icon="💦">
      <Inp label="Location" value={d.loc} onChange={v=>set("loc",v)} placeholder="e.g. Front and rear lawn zones"/>
      <Inp label="Number of Zones" value={d.zones} onChange={v=>set("zones",v)} type="number" mono/>
      <Toggle label="Trencher available" checked={!!d.hasTrencher} onChange={v=>set("hasTrencher",v)}/>
      {zones>0&&<div style={{background:C.faint,borderRadius:6,padding:"6px 10px",fontSize:11,color:C.muted}}>{est} crew-hrs = {fmtD(est/HOURS_PER_DAY,1)} days</div>}
      <Inp label="Override hours" value={d.hrManual||""} onChange={v=>set("hrManual",v===""?null:v)} type="number" suffix="h" mono placeholder={est+" est"}/>
      <div><Label>Notes (on quote)</Label><textarea value={d.notes} onChange={e=>set("notes",e.target.value)} rows={2} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:12,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
      <Rentals rentals={d.rentals} onChange={v=>set("rentals",v)}/>
      <div><Label>Crew Size</Label><Seg options={CREW_OPTIONS.map(c=>({...c,id:c.size}))} value={d.crewSize} onChange={v=>set("crewSize",v)}/></div>
    </Sec>
    <Sec title="Client Pricing" icon="💰" accent><MU markupPct={d.markupPct} rawCost={rc} onChange={v=>set("markupPct",v)}/><AddBtn onClick={addItems} label="+ Add to Quote" disabled={zones<1}/></Sec>
  </div>;
}
function LightingBuilder({onAdd}){
  const[fx,setFx]=useState([]);const[ws,setWs]=useState("medium");const[glf,setGlf]=useState("");const[mp,setMp]=useState(DM);const[loc,setLoc]=useState("");
  const addFx=()=>setFx(f=>[...f,{id:Date.now(),typeId:"nail_path",qty:1}]);
  const wire=WIRE_ALLOTMENTS.find(w=>w.id===ws)||WIRE_ALLOTMENTS[1];
  const fmh=fx.reduce((a,f)=>{const ft=LIGHT_FIXTURES.find(x=>x.id===f.typeId);return a+(ft?ft.manHrs*(parseInt(f.qty)||0):0);},0);
  const gmh=parseFloat(glf)>0?parseFloat(glf)/GROOVE_CUT_LF_PER_HR*LIGHT_CREW_SIZE:0;
  const tmh=wire.manHrs+gmh+fmh;
  const lc=tmh*LIGHT_MAN_HR_RATE;
  const mat=fx.reduce((a,f)=>{const ft=LIGHT_FIXTURES.find(x=>x.id===f.typeId);return a+(ft?ft.matCost*(parseInt(f.qty)||0):0);},0);
  const rc=lc+mat;
  const addItems=()=>{
    const desc=["Landscape Lighting"+(loc?" — "+loc:""),"","Includes:","- "+wire.label+" wire run ("+wire.wireFt+" ft)",...(parseFloat(glf)>0?["- "+glf+" LF groove cutting"]:[]),...fx.map(f=>{const ft=LIGHT_FIXTURES.find(x=>x.id===f.typeId);return"- ("+f.qty+") "+(ft?.label||"Fixture");}),"- Final aiming and adjustment","- Cleanup"];
    onAdd([{name:"Landscape Lighting"+(loc?" — "+loc:""),price:Math.round(applyMarkup(rc,mp)),description:desc.join("\n"),materials:[]}]);
  };
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Lighting" icon="💡">
      <Inp label="Location" value={loc} onChange={setLoc} placeholder="e.g. Front landscape, wall uplights"/>
      <div><Label>Wire Run</Label><Seg options={WIRE_ALLOTMENTS} value={ws} onChange={setWs} wrap/></div>
      <Inp label="Groove Cutting LF (for under-cap lights)" value={glf} onChange={setGlf} type="number" suffix="LF" mono/>
      <div><Label>Fixtures</Label>
        {fx.map(f=>{const ft=LIGHT_FIXTURES.find(x=>x.id===f.typeId);return<div key={f.id} style={{display:"flex",gap:6,alignItems:"center",marginBottom:6}}>
          <div style={{flex:2}}><select value={f.typeId} onChange={e=>setFx(x=>x.map(y=>y.id===f.id?{...y,typeId:e.target.value}:y))} style={{width:"100%",padding:"5px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:11}}>{LIGHT_FIXTURES.map(x=><option key={x.id} value={x.id}>{x.label} — {x.manHrs}mh</option>)}</select></div>
          <div style={{width:60}}><Inp value={f.qty} onChange={v=>setFx(x=>x.map(y=>y.id===f.id?{...y,qty:v}:y))} type="number" mono small/></div>
          <button onClick={()=>setFx(x=>x.filter(y=>y.id!==f.id))} style={{color:C.danger,background:"none",border:"none",cursor:"pointer",fontSize:14}}>x</button>
        </div>;})}
        <button onClick={addFx} style={{padding:"5px 10px",borderRadius:5,border:"1px dashed "+C.border,background:"transparent",color:C.muted,fontSize:11,cursor:"pointer"}}>+ Add Fixture</button>
      </div>
      {rc>0&&<div style={{background:C.faint,borderRadius:7,padding:"8px 10px"}}><SL label={"Wire ("+wire.label+")"} value={wire.manHrs+" man-hrs"}/>{gmh>0&&<SL label="Groove cutting" value={fmtD(gmh,1)+" man-hrs"}/>}<SL label={"Fixtures ("+fmtD(fmh,1)+" man-hrs)"} value={fmt(mat)}/><SL label={"Labor ("+fmtD(tmh,1)+" man-hrs)"} value={fmt(lc)} color={C.warn}/><SL label="Raw total" value={fmt(rc)} bold/></div>}
    </Sec>
    {rc>0&&<Sec title="Client Pricing" icon="💰" accent><MU markupPct={mp} rawCost={rc} onChange={setMp}/><AddBtn onClick={addItems} label="+ Add to Quote"/></Sec>}
  </div>;
}
function MobBuilder({onAdd}){
  const[price,setPrice]=useState(385);
  const[desc,setDesc]=useState("Mobilization and site setup.\n\nIncludes:\n- Equipment transport to site\n- Equipment setup and staging\n- Protective mats (lawn protection, removed daily)\n- Marking of irrigation zones and heads\n- Daily equipment removal and site securing\n- Final demobilization and cleanup");
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Mobilization and Setup" icon="🚚">
      <Inp label="Price" value={price} onChange={v=>setPrice(v)} type="number" suffix="$" mono/>
      <div><Label>Description</Label><textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={7} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:11,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
    </Sec>
    <Sec title="" icon="" accent><AddBtn onClick={()=>onAdd([{name:"Mobilization and Setup",price:parseFloat(price)||0,description:desc,materials:[]}])} label="+ Add to Quote" disabled={!price}/></Sec>
  </div>;
}
function DemoBuilder({onAdd}){
  const TMPLS=[
    {id:"pavers",name:"Demo — Remove Existing Pavers",desc:"Demolition and removal of existing paver surface.\n\nIncludes:\n- Removal and disposal of all existing pavers and base material\n- Grading of exposed subgrade\n- Haul-off and disposal of all debris\n- Site cleanup"},
    {id:"concrete",name:"Demo — Break and Remove Concrete",desc:"Demolition and removal of existing concrete.\n\nIncludes:\n- Breaking of existing concrete slab\n- Removal and haul-off of all concrete debris\n- Grading of exposed subgrade\n- Site cleanup"},
    {id:"deck",name:"Demo — Remove Existing Deck",desc:"Demolition and removal of existing deck structure.\n\nIncludes:\n- Deconstruction of deck, posts, and ledger board\n- Haul-off and disposal of all lumber and hardware\n- Site cleanup and grading"},
  ];
  const[t,setT]=useState("pavers");const[name,setName]=useState(TMPLS[0].name);const[desc,setDesc]=useState(TMPLS[0].desc);const[price,setPrice]=useState("");
  const applyT=(id)=>{const tpl=TMPLS.find(x=>x.id===id);if(tpl){setT(id);setName(tpl.name);setDesc(tpl.desc);}};
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Demo" icon="🔨">
      <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{TMPLS.map(tpl=><button key={tpl.id} onClick={()=>applyT(tpl.id)} style={{padding:"5px 10px",borderRadius:6,border:"1px solid "+(t===tpl.id?C.accent:C.border),background:t===tpl.id?C.accent+"22":"transparent",color:t===tpl.id?C.accent:C.muted,fontSize:11,cursor:"pointer"}}>{tpl.id==="pavers"?"Remove Pavers":tpl.id==="concrete"?"Break Concrete":"Remove Deck"}</button>)}</div>
      <Inp label="Line Item Name" value={name} onChange={setName}/>
      <Inp label="Price" value={price} onChange={setPrice} type="number" suffix="$" mono/>
      <div><Label>Description</Label><textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={6} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:11,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
    </Sec>
    <Sec title="" icon="" accent><AddBtn onClick={()=>onAdd([{name,price:parseFloat(price)||0,description:desc,materials:[]}])} label="+ Add to Quote" disabled={!name||!price}/></Sec>
  </div>;
}
function CustomBuilder({onAdd}){
  const[d,setD]=useState({name:"",price:"",description:""});
  const set=(k,v)=>setD(p=>({...p,[k]:v}));
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Custom Line Item" icon="✏️">
      <Inp label="Name" value={d.name} onChange={v=>set("name",v)} placeholder="e.g. Outdoor lighting allowance"/>
      <Inp label="Price" value={d.price} onChange={v=>set("price",v)} type="number" suffix="$" mono/>
      <div><Label>Description</Label><textarea value={d.description} onChange={e=>set("description",e.target.value)} rows={4} style={{width:"100%",padding:"6px 8px",borderRadius:6,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:12,boxSizing:"border-box",resize:"vertical",outline:"none"}}/></div>
    </Sec>
    <Sec title="" icon="" accent><AddBtn onClick={()=>onAdd([{name:d.name,price:parseFloat(d.price)||0,description:d.description,materials:[]}])} label="+ Add to Quote" disabled={!d.name||!d.price}/></Sec>
  </div>;
}
function PresetsBuilder({onAdd}){
  const[sel,setSel]=useState(null);const[qty,setQty]=useState(1);const[tier,setTier]=useState(0);const[mp,setMp]=useState(DM);
  const p=sel?PRESET_ITEMS.find(x=>x.id===sel):null;
  const base=p?.hasTiers?p.tiers[tier]?.price:p?.hasQty?p.unitPrice*qty:p?.price;
  const addItem=()=>{if(!p)return;const nm=p.hasTiers?p.tiers[tier]?.label:p.hasQty?p.label+" (x"+qty+")":p.label;const desc=p.description?p.description(p.hasTiers?p.tiers[tier]:qty):"";onAdd([{name:nm,price:Math.round(applyMarkup(base||0,mp)),description:desc,materials:[]}]);};
  return<div style={{display:"flex",flexDirection:"column",gap:0}}>
    <Sec title="Quick Presets" icon="⚡">
      <div style={{display:"flex",flexDirection:"column",gap:4}}>{PRESET_ITEMS.map(pi=><button key={pi.id} onClick={()=>{setSel(pi.id);setQty(1);setTier(0);}} style={{padding:"7px 10px",borderRadius:6,border:"1px solid "+(sel===pi.id?C.accent:C.border),background:sel===pi.id?C.accent+"18":"transparent",color:sel===pi.id?C.accent:C.muted,fontSize:12,cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span>{pi.icon} {pi.label}</span>{pi.isEstimate&&<span style={{fontSize:9,color:C.muted}}>est</span>}</button>)}</div>
    </Sec>
    {p&&<Sec title={p.label} icon={p.icon} accent>
      {p.hasQty&&<Inp label="Quantity" value={qty} onChange={v=>setQty(parseInt(v)||1)} type="number" mono/>}
      {p.hasTiers&&<div>{p.tiers.map((ti,i)=><button key={i} onClick={()=>setTier(i)} style={{width:"100%",marginBottom:4,padding:"7px 10px",borderRadius:6,border:"1px solid "+(tier===i?C.accent:C.border),background:tier===i?C.accent+"18":"transparent",color:tier===i?C.accent:C.muted,fontSize:11,cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between"}}><span><strong>{ti.label}</strong><br/><span style={{fontSize:10}}>{ti.sub}</span></span><span style={{fontFamily:C.mono,fontWeight:700}}>{fmt(ti.price)}</span></button>)}</div>}
      {base&&<><MU markupPct={mp} rawCost={base} onChange={setMp}/><AddBtn onClick={addItem} label="+ Add to Quote" disabled={!base}/></>}
    </Sec>}
  </div>;
}
function ClientSearch({onSelect}){
  const[q,setQ]=useState("");
  const[results,setResults]=useState([]);
  const[loading,setLoading]=useState(false);
  const[mode,setMode]=useState("search");
  const[m,setM]=useState({firstName:"",lastName:"",email:"",phone:"",street:"",city:"",state:"DE",zip:""});
  const search=async()=>{
    if(!q.trim())return;
    setLoading(true);
    try{
      const r=await fetch(QUOTE_SHEET_URL+"?action=searchLeads&q="+encodeURIComponent(q));
      const data=await r.json();
      setResults(data.results||[]);
    }catch{setResults([]);}
    finally{setLoading(false);}
  };
  if(mode==="manual"){
    return(
      <div style={{display:"flex",flexDirection:"column",gap:8,padding:"12px 14px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
          <span style={{color:C.text,fontWeight:700,fontSize:13}}>New Customer</span>
          <button onClick={()=>setMode("search")} style={{color:C.muted,background:"none",border:"none",fontSize:11,cursor:"pointer"}}>Back</button>
        </div>
        <Row2><Inp label="First Name" value={m.firstName} onChange={v=>setM(x=>({...x,firstName:v}))}/><Inp label="Last Name" value={m.lastName} onChange={v=>setM(x=>({...x,lastName:v}))}/></Row2>
        <Row2><Inp label="Email" value={m.email} onChange={v=>setM(x=>({...x,email:v}))}/><Inp label="Phone" value={m.phone} onChange={v=>setM(x=>({...x,phone:v}))}/></Row2>
        <Inp label="Street" value={m.street} onChange={v=>setM(x=>({...x,street:v}))}/>
        <Row3><Inp label="City" value={m.city} onChange={v=>setM(x=>({...x,city:v}))}/><Inp label="State" value={m.state} onChange={v=>setM(x=>({...x,state:v}))}/><Inp label="ZIP" value={m.zip} onChange={v=>setM(x=>({...x,zip:v}))}/></Row3>
        <button onClick={()=>{if(m.firstName)onSelect(m);}} disabled={!m.firstName} style={{width:"100%",padding:10,borderRadius:7,border:"none",background:m.firstName?C.accent:C.border,color:m.firstName?C.bg:C.muted,fontWeight:700,fontSize:13,cursor:m.firstName?"pointer":"not-allowed"}}>
          Start Quote for {m.firstName||"Customer"}
        </button>
      </div>
    );
  }
  return(
    <div style={{display:"flex",flexDirection:"column",gap:8,padding:"12px 14px"}}>
      <div style={{color:C.accent,fontWeight:900,fontSize:20,textAlign:"center",marginBottom:4}}>NATIVE GROUNDWORKS</div>
      <div style={{color:C.muted,fontSize:12,textAlign:"center",marginBottom:12}}>Select or add a customer to start a quote</div>
      <div style={{display:"flex",gap:6}}>
        <div style={{flex:1}}><input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==="Enter"&&search()} placeholder="Search by name..." style={{width:"100%",padding:"10px 12px",borderRadius:7,border:"1px solid "+C.border,background:C.surface,color:C.text,fontSize:13,outline:"none",boxSizing:"border-box"}}/></div>
        <button onClick={search} disabled={loading} style={{padding:"0 16px",borderRadius:7,border:"none",background:C.accent,color:C.bg,fontWeight:700,fontSize:13,cursor:"pointer"}}>{loading?"...":"Search"}</button>
      </div>
      {results.map(r=>(
        <button key={r.row} onClick={()=>onSelect(r)} style={{padding:"10px 12px",borderRadius:7,border:"1px solid "+C.border,background:C.surface,color:C.text,cursor:"pointer",textAlign:"left",fontSize:12}}>
          <div style={{fontWeight:700,fontSize:13}}>{r.firstName} {r.lastName}</div>
          <div style={{color:C.muted,fontSize:11,marginTop:2}}>{r.street} {r.city} | {r.phone}</div>
        </button>
      ))}
      <button onClick={()=>setMode("manual")} style={{padding:"10px 12px",borderRadius:7,border:"1px dashed "+C.border,background:"transparent",color:C.muted,fontSize:12,cursor:"pointer",marginTop:4}}>+ New customer (not in system)</button>
    </div>
  );
}
export default function App(){
  const[client,setClient]=useState(null);const[items,setItems]=useState([]);const[scope,setScope]=useState(null);const[view,setView]=useState("client");const[disc,setDisc]=useState("");const[saving,setSaving]=useState(false);const[msg,setMsg]=useState("");const[qm,setQm]=useState("onsite");
  const addItems=(newItems)=>{
    const deliv=newItems.filter(i=>i.isDelivery);const work=newItems.filter(i=>!i.isDelivery);
    setItems(prev=>{const ex=prev.filter(l=>!l.isDelivery);const exD=prev.find(l=>l.isDelivery);const ndp=deliv.reduce((a,d)=>a+d.price,0);
      if(exD&&ndp>0){const mg={...exD,price:exD.price+ndp,description:"Combined delivery and disposal for all project work."};return[...ex,...work.map(i=>({...i,id:Date.now()+Math.random()})),mg];}
      return[...prev,...[...work,...deliv].map(i=>({...i,id:Date.now()+Math.random()}))];
    });setScope(null);
  };
  const del=(id)=>setItems(l=>l.filter(x=>x.id!==id));
  const move=(id,dir)=>{setItems(prev=>{const i=prev.findIndex(x=>x.id===id);if(i<0)return prev;const j=i+dir;if(j<0||j>=prev.length)return prev;const n=[...prev];[n[i],n[j]]=[n[j],n[i]];return n;});};
  const editItem=(id,k,v)=>setItems(l=>l.map(x=>x.id===id?{...x,[k]:k==="price"?Math.round(parseFloat(v)||0):v}:x));
  const[editing,setEditing]=useState(null);
  const reset=()=>{setClient(null);setItems([]);setScope(null);setView("client");setDisc("");setMsg("");};
  const save=async()=>{
    setSaving(true);setMsg("");
    const total=items.reduce((a,l)=>a+l.price,0)-(parseFloat(disc)||0);
    try{const res=await fetch(QUOTE_SHEET_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"saveQuote",id:Date.now().toString(),client,lineItems:items,total,discount:disc,quoteMode:qm,savedAt:Date.now()})});const data=await res.json();setMsg(data.success?"Saved successfully":"Error: "+(data.error||"unknown"));}
    catch{setMsg("Network error");}finally{setSaving(false);}
  };
  const sub=items.reduce((a,l)=>a+l.price,0);
  const tot=sub-(parseFloat(disc)||0);
  if(view==="client")return<div style={{background:C.bg,minHeight:"100vh"}}>
    <div style={{background:C.card,padding:"12px 14px",borderBottom:"1px solid "+C.border,display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{color:C.muted,fontSize:10,textTransform:"uppercase",letterSpacing:"0.12em"}}>Quote Builder</span><button onClick={()=>setQm(m=>m==="onsite"?"takeoff":"onsite")} style={{padding:"3px 8px",borderRadius:4,border:"1px solid "+(qm==="takeoff"?C.accent:C.border),background:qm==="takeoff"?C.accent+"22":"transparent",color:qm==="takeoff"?C.accent:C.muted,fontSize:9,cursor:"pointer"}}>{qm==="onsite"?"ON-SITE":"TAKEOFF"}</button></div>
    <ClientSearch onSelect={c=>{setClient(c);setView("build");}}/>
  </div>;
  return<div style={{background:C.bg,minHeight:"100vh",paddingBottom:120}}>
    <div style={{background:C.card,borderBottom:"1px solid "+C.border,padding:"10px 14px",position:"sticky",top:0,zIndex:100}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
        <div><div style={{color:C.accent,fontWeight:900,fontSize:13}}>NATIVE GROUNDWORKS</div><div style={{color:C.text,fontSize:12,fontWeight:600}}>{client?.firstName} {client?.lastName}</div>{client?.street&&<div style={{color:C.muted,fontSize:10}}>{client.street}, {client.city}</div>}</div>
        <div style={{display:"flex",gap:5,flexDirection:"column",alignItems:"flex-end"}}><button onClick={()=>setQm(m=>m==="onsite"?"takeoff":"onsite")} style={{padding:"3px 8px",borderRadius:4,border:"1px solid "+(qm==="takeoff"?C.accent:C.border),background:qm==="takeoff"?C.accent+"22":"transparent",color:qm==="takeoff"?C.accent:C.muted,fontSize:9,cursor:"pointer"}}>{qm==="onsite"?"ON-SITE":"TAKEOFF"}</button><button onClick={reset} style={{padding:"3px 8px",borderRadius:4,border:"1px solid "+C.border,background:"transparent",color:C.muted,fontSize:9,cursor:"pointer"}}>NEW QUOTE</button></div>
      </div>
      <div style={{display:"flex",gap:4}}>{["build","preview"].map(v=><button key={v} onClick={()=>setView(v)} style={{flex:1,padding:"5px 0",borderRadius:5,border:"1px solid "+(view===v?C.accent:C.border),background:view===v?C.accent+"22":"transparent",color:view===v?C.accent:C.muted,fontSize:11,fontWeight:view===v?700:400,cursor:"pointer"}}>{v==="build"?"Build":(items.length>0?"Preview — "+fmt(tot):"Preview")}</button>)}</div>
    </div>
    {view==="build"&&<>
      {!scope&&<div style={{padding:"10px 14px"}}>
        {items.length>0&&<div style={{marginBottom:12}}>
          <div style={{color:C.muted,fontSize:10,textTransform:"uppercase",letterSpacing:"0.1em",fontWeight:600,marginBottom:6}}>Quote Items</div>
          {items.map((l,i)=>{
            const isEd=editing===l.id;
            return<div key={l.id} style={{background:l.isDelivery?C.faint:C.surface,border:"1px solid "+(isEd?C.accent:C.border),borderRadius:7,padding:"8px 10px",marginBottom:5}}>
              {isEd
                ?<div style={{display:"flex",flexDirection:"column",gap:6}}>
                  <input value={l.name} onChange={e=>editItem(l.id,"name",e.target.value)} style={{width:"100%",padding:"5px 8px",borderRadius:5,border:"1px solid "+C.accent,background:C.bg,color:C.text,fontSize:12,fontWeight:600,boxSizing:"border-box"}}/>
                  <div style={{display:"flex",gap:6,alignItems:"center"}}>
                    <span style={{color:C.muted,fontSize:11}}>$</span>
                    <input type="number" value={l.price} onChange={e=>editItem(l.id,"price",e.target.value)} style={{width:100,padding:"5px 8px",borderRadius:5,border:"1px solid "+C.accent,background:C.bg,color:C.accent,fontSize:14,fontWeight:900,fontFamily:C.mono}}/>
                    <button onClick={()=>setEditing(null)} style={{marginLeft:"auto",padding:"4px 12px",borderRadius:5,border:"none",background:C.accent,color:C.bg,fontWeight:700,fontSize:11,cursor:"pointer"}}>Done</button>
                  </div>
                  <textarea value={l.description} onChange={e=>editItem(l.id,"description",e.target.value)} rows={3} style={{width:"100%",padding:"5px 8px",borderRadius:5,border:"1px solid "+C.border,background:C.bg,color:C.muted,fontSize:10,fontFamily:"inherit",boxSizing:"border-box",resize:"vertical"}}/>
                </div>
                :<div style={{display:"flex",gap:8,alignItems:"flex-start"}}>
                  <div style={{flex:1,cursor:"pointer"}} onClick={()=>setEditing(l.id)}>
                    <div style={{color:l.isDelivery?C.muted:C.text,fontSize:12,fontWeight:600}}>{l.name}</div>
                    {l.description&&<div style={{color:C.muted,fontSize:10,marginTop:1}}>{l.description.split("\n").slice(0,2).join(" | ")}</div>}
                    <div style={{color:C.accent+"88",fontSize:9,marginTop:3}}>tap to edit</div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:13,cursor:"pointer"}} onClick={()=>setEditing(l.id)}>{fmt(l.price)}</div>
                    <div style={{display:"flex",gap:3,marginTop:4,justifyContent:"flex-end"}}>
                      {i>0&&<button onClick={()=>move(l.id,-1)} style={{width:20,height:20,borderRadius:3,border:"1px solid "+C.border,background:"transparent",color:C.muted,fontSize:10,cursor:"pointer"}}>^</button>}
                      {i<items.length-1&&<button onClick={()=>move(l.id,1)} style={{width:20,height:20,borderRadius:3,border:"1px solid "+C.border,background:"transparent",color:C.muted,fontSize:10,cursor:"pointer"}}>v</button>}
                      <button onClick={()=>del(l.id)} style={{width:20,height:20,borderRadius:3,border:"1px solid "+C.danger+"44",background:"transparent",color:C.danger,fontSize:12,cursor:"pointer"}}>x</button>
                    </div>
                  </div>
                </div>}
            </div>;
          })}
          <div style={{background:C.card,borderRadius:7,padding:"8px 10px",display:"flex",justifyContent:"space-between"}}><span style={{color:C.muted,fontSize:12}}>Running Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:15}}>{fmt(sub)}</span></div>
        </div>}
        <div style={{color:C.muted,fontSize:10,textTransform:"uppercase",letterSpacing:"0.1em",fontWeight:600,marginBottom:8}}>Add Scope</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(100px,1fr))",gap:6}}>
          {SCOPE_TYPES.map(s=><button key={s.id} onClick={()=>setScope(s.id)} style={{padding:"8px 6px",borderRadius:7,border:"1px solid "+C.border,background:C.surface,color:C.muted,fontSize:10,cursor:"pointer",textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:3}}><span style={{fontSize:18}}>{s.icon}</span><span style={{fontWeight:500,lineHeight:1.2}}>{s.label}</span></button>)}
        </div>
      </div>}
      {scope&&<div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 14px",background:C.card,borderBottom:"1px solid "+C.faint}}><span style={{color:C.text,fontWeight:700,fontSize:12}}>{(SCOPE_TYPES.find(s=>s.id===scope)||{}).icon} {(SCOPE_TYPES.find(s=>s.id===scope)||{}).label}</span><button onClick={()=>setScope(null)} style={{color:C.muted,background:"none",border:"none",fontSize:11,cursor:"pointer"}}>Back</button></div>
        {scope==="paver"       &&<PaverBuilder       onAdd={addItems}/>}
        {scope==="wall"        &&<WallBuilder        onAdd={addItems}/>}
        {scope==="steps"       &&<StepsBuilder       onAdd={addItems}/>}
        {scope==="drain"       &&<DrainBuilder       onAdd={addItems}/>}
        {scope==="excav_grade" &&<ExcavGradeBuilder  onAdd={addItems}/>}
        {scope==="sod"         &&<SodBuilder         onAdd={addItems}/>}
        {scope==="bed"         &&<BedBuilder         onAdd={addItems}/>}
        {scope==="plants"      &&<PlantsBuilder      onAdd={addItems}/>}
        {scope==="stones"      &&<StonesBuilder      onAdd={addItems}/>}
        {scope==="edging"      &&<EdgeBuilder        onAdd={addItems}/>}
        {scope==="irrigation"  &&<IrrigationBuilder  onAdd={addItems}/>}
        {scope==="lighting"    &&<LightingBuilder    onAdd={addItems}/>}
        {scope==="staging"     &&<StagingBuilder     onAdd={addItems}/>}
        {scope==="presets"     &&<PresetsBuilder     onAdd={addItems}/>}
        {scope==="mob"         &&<MobBuilder         onAdd={addItems}/>}
        {scope==="demo"        &&<DemoBuilder        onAdd={addItems}/>}
        {scope==="custom"      &&<CustomBuilder      onAdd={addItems}/>}
      </div>}
    </>}
    {view==="preview"&&<div style={{padding:"10px 14px"}}>
      {items.map((l,i)=><div key={l.id} style={{background:l.isDelivery?C.faint:C.surface,border:"1px solid "+C.border,borderRadius:7,padding:"10px 12px",marginBottom:6,display:"flex",justifyContent:"space-between",gap:8}}>
        <div style={{flex:1}}><div style={{color:C.text,fontSize:13,fontWeight:700}}>{l.name}</div>{l.description&&<div style={{color:C.muted,fontSize:11,marginTop:4,whiteSpace:"pre-line",lineHeight:1.5}}>{l.description}</div>}</div>
        <div style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:14,flexShrink:0}}>{fmt(l.price)}</div>
      </div>)}
      <div style={{background:C.card,borderRadius:8,padding:"12px 14px",marginTop:8}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{color:C.muted,fontSize:13}}>Subtotal</span><span style={{color:C.text,fontFamily:C.mono,fontWeight:700}}>{fmt(sub)}</span></div>
        {(parseFloat(disc)||0)>0&&<div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{color:C.muted,fontSize:13}}>Discount</span><span style={{color:C.success,fontFamily:C.mono,fontWeight:700}}>-{fmt(parseFloat(disc))}</span></div>}
        <div style={{display:"flex",justifyContent:"space-between",borderTop:"1px solid "+C.border,paddingTop:8,marginTop:8}}><span style={{color:C.text,fontSize:16,fontWeight:900}}>Total</span><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:22}}>{fmt(tot)}</span></div>
      </div>
    </div>}
    <div style={{position:"fixed",bottom:0,left:0,right:0,background:C.card,borderTop:"1px solid "+C.border,padding:"10px 14px",display:"flex",flexDirection:"column",gap:6}}>
      <Row2>
        <Inp label="Discount ($)" value={disc} onChange={setDisc} type="number" suffix="$" mono small/>
        <div style={{display:"flex",alignItems:"flex-end",paddingBottom:2}}><span style={{color:C.accent,fontFamily:C.mono,fontWeight:900,fontSize:18}}>{fmt(tot)}</span></div>
      </Row2>
      <button onClick={save} disabled={saving||items.length===0} style={{width:"100%",padding:11,borderRadius:7,border:"none",background:(saving||!items.length)?C.border:C.accent,color:(saving||!items.length)?C.muted:C.bg,fontWeight:900,fontSize:14,cursor:(saving||!items.length)?"not-allowed":"pointer"}}>{saving?"Saving...":"Save Quote to Sheet"}</button>
      {msg&&<div style={{textAlign:"center",fontSize:11,color:msg.includes("success")?C.success:C.danger}}>{msg}</div>}
      {msg&&msg.includes("success")&&<button onClick={reset} style={{width:"100%",padding:8,borderRadius:6,border:"1px solid "+C.border,background:"transparent",color:C.muted,fontSize:11,cursor:"pointer"}}>Clear and Start New Quote</button>}
    </div>
  </div>;
}