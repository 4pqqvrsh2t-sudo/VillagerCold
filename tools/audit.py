"""Villager Cold cross-reference audit: run `python3 tools/audit.py` from the repo root.
Checks JSON, textures (16x16 terrain), items/blocks/recipes/trades/loot, entities and their client files,
animations and controllers, manifests, script imports and duplicate top-level names, dialogue data and
disease coverage. Exits 1 on any PROBLEM; WARNINGS are informational. CI runs it on every push."""
import json,os,re,glob,struct,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
B='VillagerCold_BP/';R='VillagerCold_RP/'
P=[];W=[]
def bad(m):P.append(m)
def warn(m):W.append(m)
def lj(f):
    s=open(f,encoding="utf-8-sig").read()
    try:return json.loads(s)
    except Exception:
        s2=re.sub(r'(?m)^\s*//.*$','',s)
        try:return json.loads(s2)
        except Exception as e:bad(f'JSON {f}: {e}');return None
J={f:lj(f) for f in glob.glob('VillagerCold_*/**/*.json',recursive=True)}
def png(f):
    d=open(f,'rb').read(32)
    if d[:8]!=b'\x89PNG\r\n\x1a\n':return None
    return struct.unpack('>II',d[16:24])
# lang
lang={}
for l in open(R+'texts/en_US.lang',encoding='utf-8'):
    l=l.split('\t#')[0].rstrip('\n')
    if '=' in l and not l.startswith('#'):
        k,v=l.split('=',1)
        if k in lang:warn(f'lang duplicate key {k}')
        lang[k]=v
# textures
itex=J[R+'textures/item_texture.json']['texture_data']
ttex=J[R+'textures/terrain_texture.json']['texture_data']
# flipbook (animated block) textures: tall strips of 16x16 frames, each registered in flipbook_textures.json
FLIPFILE=R+'textures/flipbook_textures.json'
FLIPS=J.get(FLIPFILE) or []
flip={e.get('flipbook_texture') for e in FLIPS}
for e in FLIPS:
    ft=e.get('flipbook_texture');at=e.get('atlas_tile')
    f=R+str(ft)+'.png'
    if not os.path.exists(f):bad(f'flipbook {at}: missing {f}');continue
    sz=png(f)
    if not sz or sz[0]!=16 or sz[1]%16:bad(f'flipbook {at}: {f} is {sz}, must be 16 wide and a multiple of 16 tall')
    elif any((not isinstance(i,int)) or i<0 or i>=sz[1]//16 for i in e.get('frames',[])):bad(f'flipbook {at}: a frame index is outside the {sz[1]//16} frames of {f}')
    if at not in ttex:bad(f'flipbook {at}: atlas_tile is not in terrain_texture.json')
    elif ft not in [q['path'] if isinstance(q,dict) else q for q in (lambda t:t if isinstance(t,list) else [t])(ttex[at]['textures'])]:bad(f'flipbook {at}: terrain_texture.json points {at} at another file than {ft}')
    if not isinstance(e.get('ticks_per_frame'),int) or e['ticks_per_frame']<1:bad(f'flipbook {at}: ticks_per_frame must be a whole number >= 1')
def paths(v):
    t=v['textures'];t=t if isinstance(t,list) else [t]
    return [p['path'] if isinstance(p,dict) else p for p in t]
for name,tab in (('item',itex),('terrain',ttex)):
    for k,v in tab.items():
        for p in paths(v):
            f=R+p+'.png'
            if not os.path.exists(f):bad(f'{name} texture {k}: missing {f}');continue
            sz=png(f)
            if not sz:bad(f'not a PNG {f}')
            elif name=='terrain' and sz!=(16,16) and not (p in flip and sz[0]==16 and sz[1]%16==0 and sz[1]>=32):bad(f'terrain texture {f} is {sz}, must be 16x16 (or a 16 x 16N flipbook strip listed in flipbook_textures.json)')
# geometries
geos=set()
for f,d in J.items():
    if d and f.startswith(R+'models'):
        for g in d.get('minecraft:geometry',[]):geos.add(g['description']['identifier'])
        for k in d:
            if k.startswith('geometry.'):geos.add(k.split(':')[0])
# items
items={}
for f in glob.glob(B+'items/*.json'):
    d=J[f]
    if not d:continue
    it=d['minecraft:item'];iid=it['description']['identifier'];c=it.get('components',{})
    if iid in items:bad(f'duplicate item id {iid}')
    items[iid]=c
    ic=c.get('minecraft:icon')
    ic=ic.get('texture') if isinstance(ic,dict) and 'texture' in ic else (ic.get('textures',{}).get('default') if isinstance(ic,dict) else ic)
    if not ic:bad(f'item {iid} has no icon')
    elif ic not in itex:bad(f'item {iid} icon "{ic}" not in item_texture.json')
    dn=c.get('minecraft:display_name',{}).get('value')
    key=dn if dn else f'item.{iid}.name'
    if dn and not dn.startswith('item.') and not dn.startswith('tile.'):pass
    elif key not in lang:bad(f'item {iid}: no lang line {key}')
    pb=c.get('minecraft:block_placer',{}).get('block')
    if pb and not pb.startswith('minecraft:'):items.setdefault('_placers',[]).append(pb)
placers=items.pop('_placers',[])
# blocks
blocks={}
for f in glob.glob(B+'blocks/*.json'):
    d=J[f]
    if not d:continue
    bl=d['minecraft:block'];bid=bl['description']['identifier'];blocks[bid]=bl
    comps=[bl.get('components',{})]+[p.get('components',{}) for p in bl.get('permutations',[])]
    for c in comps:
        g=c.get('minecraft:geometry')
        g=g.get('identifier') if isinstance(g,dict) else g
        if g and not g.startswith('minecraft:') and g not in geos:bad(f'block {bid}: geometry {g} not found in RP models')
        for k,m in c.get('minecraft:material_instances',{}).items():
            t=m.get('texture') if isinstance(m,dict) else None
            if t and t not in ttex and not t.startswith('#') :bad(f'block {bid}: texture {t} not in terrain_texture.json')
    st=bl['description'].get('states',{})
    for p in bl.get('permutations',[]):
        for s in re.findall(r"q(?:uery)?\.block_state\('([^']+)'\)",p.get('condition','')):
            if s not in st and not s.startswith('minecraft:'):bad(f'block {bid}: permutation uses unknown state {s}')
    if f'tile.{bid}.name' not in lang:bad(f'block {bid}: no lang line tile.{bid}.name')
for pb in placers:
    if pb not in blocks:bad(f'an item places unknown block {pb}')
# recipes
known=set(items)|set(blocks)
def ids(o):
    if isinstance(o,dict):
        for k,v in o.items():
            if k=='item' and isinstance(v,str):yield v
            else:yield from ids(v)
    elif isinstance(o,list):
        for v in o:yield from ids(v)
    elif isinstance(o,str) and o.startswith('vc:'):yield o
rids=set()
for f in glob.glob(B+'recipes/*.json'):
    d=J[f]
    if not d:continue
    for k,v in d.items():
        if k=='format_version':continue
        rid=v.get('description',{}).get('identifier')
        if rid in rids:bad(f'duplicate recipe id {rid}')
        rids.add(rid)
        if not v.get('tags'):bad(f'recipe {rid} has no tags (never shows up)')
        if ('pattern' in v or 'ingredients' in v) and not v.get('unlock'):bad(f'recipe {rid} has no "unlock" (list one ingredient as {{"item": ...}})')
        for u in v.get('unlock',[]):
            if not ('item' in u or 'tag' in u):bad(f'recipe {rid}: unlock entry {u} must be an item or tag (context entries make the whole recipe fail to load)')
        if any('count' in i for i in v.get('ingredients',[]) if isinstance(i,dict)):bad(f'recipe {rid}: ingredient "count" is not reliable, list the item repeatedly')
        if 'pattern' in v:
            keys=set(''.join(v['pattern']))-{' '}
            miss=keys-set(v.get('key',{}))
            if miss:bad(f'recipe {rid}: pattern letters {miss} not in key')
        for i in ids({x:y for x,y in v.items() if x not in('description','tags')}):
            if i.startswith('vc:') and i not in known:bad(f'recipe {rid}: unknown item {i}')
# trading / loot
for f in glob.glob(B+'trading/*.json')+glob.glob(B+'loot_tables/**/*.json',recursive=True):
    for i in ids(J[f]):
        if i.startswith('vc:') and i not in known:bad(f'{f}: unknown item {i}')
# entities
ents={}
for f in glob.glob(B+'entities/*.json'):
    d=J[f]['minecraft:entity'];eid=d['description']['identifier'];ents[eid]=d
    for g in ids(d.get('component_groups',{})):pass
    if f'entity.{eid}.name' not in lang:bad(f'entity {eid}: no lang entity.{eid}.name')
    if d['description'].get('is_spawnable') and f'item.spawn_egg.entity.{eid}.name' not in lang:warn(f'entity {eid}: no spawn egg lang line')
    # events add/remove groups that exist
    cg=set(d.get('component_groups',{}))
    def walk(o):
        if isinstance(o,dict):
            for k,v in o.items():
                if k in('add','remove') and isinstance(v,dict):
                    for g in v.get('component_groups',[]):
                        if g not in cg:bad(f'entity {eid}: event uses missing component group {g}')
                walk(v)
        elif isinstance(o,list):
            for v in o:walk(v)
    walk(d.get('events',{}))
    evs=set(d.get('events',{}))
    for m in re.findall(r'"event":\s*"([^"]+)"',json.dumps(d)):
        if not m.startswith('minecraft:') and m not in evs:bad(f'entity {eid}: triggers missing event {m}')
anims={};acs={};rcs={};parts={}
for f,d in J.items():
    if not isinstance(d,dict) or not f.startswith(R):continue
    for k in d.get('animations',{}):anims[k]=f
    for k in d.get('animation_controllers',{}):acs[k]=d['animation_controllers'][k]
    for k in d.get('render_controllers',{}):rcs[k]=f
    if 'particle_effect' in d:parts[d['particle_effect']['description']['identifier']]=f
cents={}
for f in glob.glob(R+'entity/*.json'):
    d=J[f]['minecraft:client_entity']['description'];cid=d['identifier'];cents[cid]=d
    for k,g in d.get('geometry',{}).items():
        if g not in geos:bad(f'client entity {cid}: geometry {g} missing')
    for k,t in d.get('textures',{}).items():
        if not os.path.exists(R+t+'.png'):bad(f'client entity {cid}: texture {t}.png missing')
    for k,a in d.get('animations',{}).items():
        if a.startswith('controller.'):
            if a not in acs:bad(f'client entity {cid}: controller {a} missing')
            else:
                for sn,s in acs[a].get('states',{}).items():
                    for x in s.get('animations',[]):
                        x=list(x)[0] if isinstance(x,dict) else x
                        if x not in d['animations']:bad(f'{cid}: controller {a} state {sn} plays "{x}" not declared on entity')
                    for tr in s.get('transitions',[]):
                        for t in tr:
                            if t not in acs[a]['states']:bad(f'{a}: transition to missing state {t}')
        elif a not in anims:bad(f'client entity {cid}: animation {a} missing')
    for rc in d.get('render_controllers',[]):
        rc=list(rc)[0] if isinstance(rc,dict) else rc
        if rc not in rcs and not rc.startswith('controller.render.default'):bad(f'client entity {cid}: render controller {rc} missing')
    for k,p in d.get('particle_effects',{}).items():
        if p not in parts and not p.startswith('minecraft:'):bad(f'client entity {cid}: particle {p} missing')
    if d.get('spawn_egg',{}).get('texture') and d['spawn_egg']['texture'] not in itex:bad(f'{cid}: spawn egg texture missing')
for e in ents:
    if e not in cents:bad(f'entity {e} has no client entity')
for p,f in parts.items():
    t=J[f]['particle_effect']['description'].get('basic_render_parameters',{}).get('texture')
    if t and not t.startswith('textures/particle/') and not os.path.exists(R+t+'.png'):bad(f'particle {p}: texture {t} missing')
# blocks.json in RP
bj=J.get(R+'blocks.json') or {}
for k,v in bj.items():
    if k=='format_version':continue
    t=v.get('textures') if isinstance(v,dict) else None
    for x in ([t] if isinstance(t,str) else (list(t.values()) if isinstance(t,dict) else [])):
        if x not in ttex:bad(f'RP blocks.json {k}: texture {x} missing')
# features
for f in glob.glob(B+'feature_rules/*.json'):
    fr=J[f]['minecraft:feature_rules'];pf=fr['description']['places_feature']
    if not glob.glob(B+'features/*.json') or not any(J[g] and pf in json.dumps(J[g]) for g in glob.glob(B+'features/*.json')):bad(f'{f}: places missing feature {pf}')
# manifests
mb=J[B+'manifest.json'];mr=J[R+'manifest.json']
vb=mb['header']['version'];vr=mr['header']['version']
if vb!=vr:bad(f'manifest versions differ BP {vb} RP {vr}')
for m in mb['modules']:
    if m.get('type')=='script' and m['version']!=vb:bad(f'script module version {m["version"]} != {vb}')
for dpn in mb.get('dependencies',[]):
    if dpn.get('uuid')==mr['header']['uuid'] and dpn['version']!=vr:bad(f'BP depends on RP {dpn["version"]} but RP is {vr}')
for m in (mb,mr):
    if '.'.join(map(str,vb)) not in m['header']['name']:warn(f'pack name "{m["header"]["name"]}" not at {vb}')
# scripts
S={os.path.basename(f):open(f,encoding="utf-8-sig").read() for f in glob.glob(B+'scripts/*.js')}
exports={}
for n,s in S.items():
    exports[n]=set(re.findall(r'^export\s+(?:const|let|function\*?|class)\s+([A-Za-z_$][\w$]*)',s,re.M))
    tops=re.findall(r'^(?:export\s+)?(?:const|let|var|function\*?|class|async\s+function)\s+([A-Za-z_$][\w$]*)',s,re.M)
    seen=set()
    for t in tops:
        if t in seen:bad(f'{n}: top-level name {t} declared twice')
        seen.add(t)
    for m in re.finditer(r'^import\s*\{([^}]*)\}\s*from\s*"([^"]+)"',s,re.M):
        names=[x.strip().split(' as ')[-1].strip() for x in m.group(1).split(',') if x.strip()]
        for x in names:
            if x in seen:bad(f'{n}: import {x} clashes with a local top-level name')
for n,s in S.items():
    for m in re.finditer(r'^import\s*\{([^}]*)\}\s*from\s*"\./([^"]+)"',s,re.M):
        src=m.group(2)
        for x in m.group(1).split(','):
            x=x.strip().split(' as ')[0].strip()
            if x and x not in exports.get(src,set()):bad(f'{n}: imports {x} from {src}, which does not export it')
# a config.js constant used in a script but never imported is a ReferenceError at run time, which only the real game shows
# (it broke the hush self test on Dec 18 when an import line shifted). Comments and strings are stripped first.
def code_only(t):
    t=re.sub(r'/\*.*?\*/',' ',t,flags=re.S)
    t=re.sub(r'(?m)//.*$',' ',t)
    t=re.sub(r'`(?:\\.|[^`\\])*`','``',t,flags=re.S)
    t=re.sub(r'"(?:\\.|[^"\\\n])*"','""',t)
    t=re.sub(r"'(?:\\.|[^'\\\n])*'","''",t)
    return t
cfg=exports.get('config.js',set())
for n,s in S.items():
    if n=='config.js':continue
    imported=set()
    for m in re.finditer(r'^import\s*\{([^}]*)\}\s*from',s,re.M):
        imported|={x.strip().split(' as ')[-1].strip() for x in m.group(1).split(',') if x.strip()}
    body=code_only(re.sub(r'(?m)^import[^;]*;','',s))
    local=set(re.findall(r'\b(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)',body))
    for x in sorted(cfg-imported-local):
        if re.search(r'(?<![\w$.])'+re.escape(x)+r'(?![\w$])(?!\s*:)',body):bad(f'{n}: uses {x} from config.js without importing it')
# vc ids used in scripts
allsrc='\n'.join(S.values())
props=set()
for e in ents.values():
    props|=set(e['description'].get('properties',{}))
fogs={J[f]['minecraft:fog_settings']['description']['identifier'] for f in J if 'minecraft:fog_settings' in J[f]}
defined=known|set(ents)|props|set(parts)|fogs
for b in blocks.values():defined|=set(b['description'].get('states',{}))
used=set(re.findall(r'["\'`](vc:[a-z0-9_]+)["\'`]',allsrc))
dynprops=set(re.findall(r"""(?:get|set)DynamicProperty\(\s*["'`](vc:[a-z0-9_]+)""",allsrc))|set(re.findall(r"""(?:get|set)Property\(\s*["'`](vc:[a-z0-9_]+)""",allsrc))
prefixes=[u for u in used if u.endswith('_')]
events=set()
for e in ents.values():events|=set(e.get('events',{}))
cmds={'vc:'+c for c in re.findall(r'cmd === "([a-z_]+)"',allsrc)}
for u in sorted(used-defined-dynprops-events-cmds):
    if not u.endswith('_') and u not in prefixes:warn(f'script uses {u}, not defined as an item, block, entity, property, particle or event (dynamic property key?)')
for m in re.findall(r'triggerEvent\(\s*"(vc:[a-z_]+)"',allsrc):
    if m not in events:bad(f'script triggers event {m}, which no entity defines')
for m in re.findall(r'spawnParticle\(\s*"(vc:[a-z_]+)"',allsrc):
    if m not in parts:bad(f'script spawns particle {m}, which does not exist')
# entity properties the scripts set/read on entities must be declared in an entity file
for m in set(re.findall(r'setProp\(\s*\w+\s*,\s*"(vc:[a-z_]+)"',allsrc)):
    if m not in props:bad(f'script sets entity property {m}, which no entity declares')
# disease coverage: every active disease needs symptom wording and a test syringe
cfg=S.get('config.js','');td=S.get('talk_data.js','')
tx=cfg[cfg.find('export const TAXONOMY'):];tx=tx[:tx.find('\n};')]
ret=re.search(r'RETIRED\s*=\s*new Set\(\[([^\]]*)\]',cfg)
retired=set(re.findall(r'"(\w+)"',ret.group(1))) if ret else set()
sy=td[td.find('export const SYMPTOMS'):];sy=sy[:sy.find('\n};')]
symk=set(re.findall(r'^  (\w+):',sy,re.M))
for d in re.findall(r'^  (\w+): \{',tx,re.M):
    if d in retired:continue
    if d not in symk:bad(f'disease {d}: no SYMPTOMS wording in talk_data.js (villagers would just say "a fever")')
    if not any(re.search(r'vc:dx_\w*_'+d+r'"',json.dumps(J[f])) for f in glob.glob(B+'items/dx_*.json')):bad(f'disease {d}: no test syringe item (re-run tools/gen_test_syringes.py)')
# items with lang but nothing using them etc
for iid in items:
    if iid not in allsrc and not any(iid in json.dumps(J[f]) for f in glob.glob(B+'recipes/*.json')+glob.glob(B+'trading/*.json')) and not iid.startswith('vc:dx_'):
        if not any(iid.startswith(p[1:]) for p in ['"vc:rocks_','"vc:bed_sheet_','"vc:plated_','"vc:rx_']):warn(f'item {iid} never referenced by scripts, recipes or trades')
# textures on disk unused
usedtex=set()
for v in list(itex.values())+list(ttex.values()):usedtex|=set(paths(v))
for c in cents.values():usedtex|=set(c.get('textures',{}).values())
for f in glob.glob(R+'textures/**/*.png',recursive=True):
    p=f[len(R):-4]
    if p not in usedtex and p not in json.dumps(J,default=str):warn(f'unused texture file {f}')
# sounds: every file a definition names exists, and every custom sound a script plays has a definition
sdp=R+'sounds/sound_definitions.json'
sdefs=json.load(open(sdp)).get('sound_definitions',{}) if os.path.exists(sdp) else {}
for ev,d in sdefs.items():
    for snd in d.get('sounds',[]):
        nm=snd['name'] if isinstance(snd,dict) else snd
        if not any(os.path.exists(R+nm+ext) for ext in ('.ogg','.wav','.fsb','.mp3')):bad(f'sound {ev}: file {nm} is missing')
for f in glob.glob(B+'scripts/*.js'):
    for m in re.finditer(r'"(vc\.(?:cave_critter|critter)\.[a-z_]+)"',open(f,encoding='utf-8').read()):
        if m.group(1) not in sdefs:bad(f'{f}: uses sound "{m.group(1)}" that sound_definitions.json does not define')
print(f'items {len(items)} blocks {len(blocks)} entities {len(ents)} recipes {len(rids)} lang {len(lang)} anims {len(anims)}')
print('WARNINGS',len(W));[print(' -',x) for x in W[:80]]
print('PROBLEMS',len(P));[print(' -',x) for x in P]
sys.exit(1 if P else 0)
