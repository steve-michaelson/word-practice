"""Adds words that the Open Dictionary download lacks, from Wiktextract's English file (https://kaikki.org/dictionary/English/).

  curl -s https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl.gz | gzip -dc \\
    | python3 scripts/extract-kaikki.py <folder with aa.json, ab.json, ...>

Writes kaikki.json into that folder, where import-wiktionary.mjs picks it up.
"""
import glob, json, os, re, sys

folder = sys.argv[1]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data-src', '')
have = set()
for path in glob.glob(os.path.join(folder, '??.json')):
    have |= json.load(open(path)).keys()
want=set(w for w in open(root+'enable.txt').read().split() if 2<=len(w)<=15)
for f in ['two','three-a-f','three-g-m','three-n-z','extra']: want|=set(l.split('|')[0] for l in open(root+f+'.txt'))
want-=have
P={'noun':'Noun','verb':'Verb','adj':'Adjective','adv':'Adverb','intj':'Interjection','pron':'Pronoun','prep':'Preposition','conj':'Conjunction','det':'Determiner','num':'Numeral','particle':'Particle','contraction':'Contraction','article':'Article'}
tail=re.compile(rb'"word": "([a-z]+)"')
W=set(w.encode() for w in want); out={}; n=0
for line in sys.stdin.buffer:
    n+=1
    if not any(m in W for m in tail.findall(line)): continue
    e=json.loads(line); w=e.get('word')
    if w not in want or e.get('lang_code')!='en' or e.get('pos') not in P: continue
    ss=[]
    for s in e.get('senses',[]):
        g=(s.get('raw_glosses') or s.get('glosses') or [])
        if g and 'no-gloss' not in s.get('tags',[]): ss.append({'sense':g[-1],'date':'','examples':[]})
    if ss: out.setdefault(w,{'word':w,'etymologies':[]})['etymologies'].append({'partsOfSpeech':[{'partOfSpeech':P[e['pos']],'senses':ss}]})
json.dump(out,open(os.path.join(folder, 'kaikki.json'),'w'))
print(n,len(want),len(out))
